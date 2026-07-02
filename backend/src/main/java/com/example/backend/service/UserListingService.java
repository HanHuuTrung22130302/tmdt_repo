package com.example.backend.service;

import com.example.backend.dto.ListingResponse;
import com.example.backend.dto.ListingUpdateRequest;
import com.example.backend.dto.UserListingDetailResponse;
import com.example.backend.entity.Listing;
import com.example.backend.entity.ListingImage;
import com.example.backend.entity.ListingSpec;
import com.example.backend.repository.BrandRepository;
import com.example.backend.repository.CategoryRepository;
import com.example.backend.repository.UserListingRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class UserListingService {

    @Autowired
    private UserListingRepository userListingRepository;

    @Autowired
    private com.example.backend.repository.ListingRepository listingRepository;

    public Page<ListingResponse> getMyListings(Long userId, int page, int size) {
        // Tạo cấu hình phân trang
        Pageable pageable = PageRequest.of(page, size);

        // Lấy dữ liệu từ Repo
        Page<Listing> listingsPage = userListingRepository.findBySellerIdOrderByCreatedAtDesc(userId, pageable);

        // Tận dụng hàm fromEntity có sẵn để map toàn bộ Page<Listing> sang Page<ListingResponse>
        return listingsPage.map(ListingResponse::fromEntity);
    }

    @Autowired
    private CloudinaryService cloudinaryService;

    @Autowired
    private CategoryRepository categoryRepository; // Cần để lấy Category khi sửa

    @Autowired
    private BrandRepository brandRepository; // Cần để lấy Brand khi sửa

    @Autowired
    private OllamaService ollamaService;

    @Autowired
    private AiService aiService;


    // ==========================================
    // CHỨC NĂNG SỬA TIN
    // ==========================================
    @Transactional
    public ListingResponse updateListing(Long listingId, ListingUpdateRequest request) throws Exception {
        Listing listing = userListingRepository.findById(listingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        // Xác thực quyền sở hữu
        if (!listing.getSeller().getId().equals(request.getUserId())) {
            throw new RuntimeException("Bạn không có quyền sửa tin đăng này");
        }

        // Guard: prevent editing if sold or in escrow transaction
        if (listing.getStatus() == com.example.backend.enums.ListingStatus.SOLD 
                || listing.getStatus() == com.example.backend.enums.ListingStatus.HIDDEN) {
            throw new RuntimeException("Không thể sửa tin đăng khi sản phẩm đã bán hoặc đang trong giao dịch");
        }

        // 1. Cập nhật thông tin cơ bản
        listing.setTitle(request.getTitle());
        listing.setPrice(request.getPrice());
        listing.setDescription(request.getDescription());
        listing.setLocation(request.getLocation());
        listing.setContactPhone(request.getContactPhone());

        // Cập nhật Danh mục và Hãng (nếu có thay đổi)
        if (request.getCategoryId() != null) {
            listing.setCategory(categoryRepository.findById(request.getCategoryId()).orElse(listing.getCategory()));
        }
        if (request.getBrandId() != null) {
            listing.setBrand(brandRepository.findById(request.getBrandId()).orElse(listing.getBrand()));
        }

        // 2. Cập nhật thông số kỹ thuật (ListingSpec)
        ListingSpec spec = listing.getSpec();
        if (spec != null) {
            spec.setModel(request.getModel());
            spec.setCpu(request.getCpu());
            spec.setRam(request.getRam());
            spec.setStorage(request.getStorage());
            spec.setGpu(request.getGpu());
            spec.setScreen(request.getScreen());
            spec.setLaptopCondition(request.getLaptopCondition());
            spec.setBattery(request.getBattery());
            spec.setWeight(request.getWeight());
            spec.setColor(request.getColor());
            spec.setWarrantyInfo(request.getWarrantyInfo());
        }


        // 3. Xử lý Hình ảnh
        // Xóa những ảnh cũ KHÔNG nằm trong danh sách retainedImages
        if (request.getRetainedImages() != null) {
            listing.getImages().removeIf(img -> !request.getRetainedImages().contains(img.getImageUrl()));
        } else {
            listing.getImages().clear(); // Nếu mảng null, nghĩa là user đã xóa sạch ảnh cũ
        }

        // Upload và thêm ảnh mới (nếu có)
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            for (var file : request.getImages()) {
                String url = cloudinaryService.uploadImage(file);
                ListingImage newImage = new ListingImage();
                newImage.setListing(listing);
                newImage.setImageUrl(url);
                newImage.setIsThumbnail(listing.getImages().isEmpty()); // Ảnh đầu tiên làm thumbnail
                listing.getImages().add(newImage);
            }
        }

        // Reset status to PENDING_APPROVAL and clear rejection reason so it goes back to admin approval queue
        listing.setStatus(com.example.backend.enums.ListingStatus.PENDING_APPROVAL);
        listing.setRejectionReason(null);

        Listing updatedListing = userListingRepository.save(listing);

        // Regenerate AI Review on update asynchronously in background
        final Long targetListingId = updatedListing.getId();
        java.util.concurrent.CompletableFuture.runAsync(() -> {
            try {
                // Sleep for 1 second to ensure the main transaction commits the listing first
                Thread.sleep(1000);
                listingRepository.findByIdWithDetails(targetListingId).ifPresent(lst -> {
                    try {
                        String aiReview = ollamaService.generateReview(lst);
                        lst.setAiDescription(aiReview);

                        listingRepository.save(lst);
                    } catch (Exception e) {
                        System.err.println("Lỗi gọi Ollama trong background khi sửa tin: " + e.getMessage());
                    }
                    try {
                        aiService.verifyListing(lst);
                    } catch (Exception e) {
                        System.err.println("Lỗi gọi verifyListing trong background khi sửa tin: " + e.getMessage());
                    }
                });
            } catch (Exception e) {
                System.err.println("Lỗi khi tái sinh đánh giá AI chạy ngầm: " + e.getMessage());
            }
        });

        return ListingResponse.fromEntity(updatedListing);
    }



    // ==========================================
    // CHỨC NĂNG XÓA TIN
    // ==========================================
    @Transactional
    public void deleteListing(Long listingId, Long userId) {
        Listing listing = userListingRepository.findById(listingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        if (!listing.getSeller().getId().equals(userId)) {
            throw new RuntimeException("Bạn không có quyền xóa tin đăng này");
        }

        // Xóa tin (Do bạn đã set cascade = CascadeType.ALL, orphanRemoval = true ở Entity
        // nên nó sẽ tự động xóa sạch dữ liệu trong bảng listing_images và listing_specs)
        userListingRepository.delete(listing);
    }

    // Thêm hàm lấy chi tiết 1 tin đăng để phục vụ chức năng Edit
    public UserListingDetailResponse getListingDetailForEdit(Long listingId) {
        Listing listing = userListingRepository.findById(listingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        return UserListingDetailResponse.fromEntity(listing);
    }
}