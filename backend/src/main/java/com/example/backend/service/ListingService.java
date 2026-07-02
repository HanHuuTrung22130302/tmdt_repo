package com.example.backend.service;

import com.example.backend.dto.ListingCreateRequest;
import com.example.backend.dto.ListingResponse;
import com.example.backend.entity.*;
import com.example.backend.enums.ListingStatus;
import com.example.backend.repository.BrandRepository;
import com.example.backend.repository.CategoryRepository;
import com.example.backend.repository.ListingRepository;
import com.example.backend.repository.NotificationRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.specification.ListingSpecification;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest; 
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort; 
import org.springframework.data.jpa.domain.Specification; 
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List; 
import java.util.Locale; 

@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final CloudinaryService cloudinaryService;
    private final NotificationRepository notificationRepository;
    private final OllamaService ollamaService;
    private final AiService aiService;

    @Transactional
    public ListingResponse createListing(ListingCreateRequest request) throws IOException {

        User seller = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy danh mục"));

        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thương hiệu"));

        Listing listing = new Listing();
        listing.setSeller(seller);
        listing.setCategory(category);
        listing.setBrand(brand);

        listing.setTitle(request.getTitle());
        listing.setPrice(request.getPrice());
        listing.setDescription(request.getDescription());
        listing.setLocation(request.getLocation());
        listing.setContactPhone(request.getContactPhone());

        listing.setStatus(ListingStatus.PENDING_APPROVAL);
        listing.setViewsCount(0);
        listing.setIsBoosted(false);

        // Spec
        ListingSpec spec = new ListingSpec();
        spec.setListing(listing);
        spec.setModel(request.getModel());
        spec.setCpu(request.getCpu());
        spec.setRam(request.getRam());
        spec.setStorage(request.getStorage());
        spec.setGpu(request.getGpu());
        spec.setScreen(request.getScreen());
        spec.setBattery(request.getBattery());
        spec.setWeight(request.getWeight());
        spec.setColor(request.getColor());
        spec.setLaptopCondition(request.getLaptopCondition());
        spec.setWarrantyInfo(request.getWarrantyInfo());

        listing.setSpec(spec);

        // Images
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            int index = 0;

            for (MultipartFile file : request.getImages()) {
                if (file.isEmpty()) {
                    continue;
                }

                String imageUrl = cloudinaryService.uploadImage(file);

                ListingImage image = new ListingImage();
                image.setListing(listing);
                image.setImageUrl(imageUrl);
                image.setDisplayOrder(index);
                image.setIsThumbnail(index == 0);

                listing.getImages().add(image);
                index++;
            }
        }

        Listing savedListing = listingRepository.save(listing);
      
        // Generate AI Review asynchronously in background
        final Long listingId = savedListing.getId();
        java.util.concurrent.CompletableFuture.runAsync(() -> {
            try {
                // Sleep for 1 second to ensure the main transaction commits the listing first
                Thread.sleep(1000);
                listingRepository.findByIdWithDetails(listingId).ifPresent(lst -> {
                    try {
                        String aiReview = ollamaService.generateReview(lst);
                        lst.setAiDescription(aiReview);
                        listingRepository.save(lst);
                    } catch (Exception e) {
                        System.err.println("Lỗi gọi Ollama trong background: " + e.getMessage());
                    }
                    try {
                        aiService.verifyListing(lst);
                    } catch (Exception e) {
                        System.err.println("Lỗi gọi verifyListing trong background: " + e.getMessage());
                    }
                });
            } catch (Exception e) {
                System.err.println("Lỗi khi sinh đánh giá AI chạy ngầm: " + e.getMessage());
            }
        });

        return ListingResponse.fromEntity(savedListing);
    }



    @Transactional
    public Page<ListingResponse> getPendingListings(Pageable pageable) {
        return listingRepository.findByStatus(ListingStatus.PENDING_APPROVAL, pageable)
                .map(ListingResponse::fromEntity);
    }

    @Transactional
    public Page<ListingResponse> getAllListingsForAdmin(String search, Pageable pageable) {
        if (search != null && !search.trim().isEmpty()) {
            return listingRepository.findByTitleContainingIgnoreCase(search, pageable)
                    .map(ListingResponse::fromEntity);
        }
        return listingRepository.findAll(pageable)
                .map(ListingResponse::fromEntity);
    }

    @Transactional
    public ListingResponse getListingByIdForAdmin(Long id) {

        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));
        return ListingResponse.fromEntity(listing);
    }

    @Transactional
    public Page<ListingResponse> getApprovedListings(Pageable pageable) {
        return listingRepository.findByStatus(ListingStatus.APPROVED, pageable)
                .map(ListingResponse::fromEntity);
    }

    @Transactional
    public ListingResponse getApprovedListingDetail(Long id) {
        Listing listing = listingRepository.findByIdAndStatus(id, ListingStatus.APPROVED)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        listing.setViewsCount(listing.getViewsCount() + 1);

        return ListingResponse.fromEntity(listing);
    }

    @Transactional
    public Page<ListingResponse> getMyListings(Long userId, Pageable pageable) {
        org.springframework.data.domain.Pageable sortedPageable = org.springframework.data.domain.PageRequest.of(
                pageable.getPageNumber(),
                pageable.getPageSize(),
                org.springframework.data.domain.Sort.by("id").descending()
        );
        return listingRepository.findBySellerId(userId, sortedPageable)
                .map(ListingResponse::fromEntity);
    }

    @Transactional
    public ListingResponse approveListing(Long listingId, Long adminId) {
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy admin"));

        listing.setStatus(ListingStatus.APPROVED);
        listing.setApprovedBy(admin);
        listing.setApprovedAt(LocalDateTime.now());
        listing.setRejectionReason(null);

        Notification notification = Notification.builder()
                .user(listing.getSeller())
                .message("Bài đăng đã được duyệt")
                .type("SUCCESS")
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);

        return ListingResponse.fromEntity(listing);
    }

    @Transactional
    public ListingResponse rejectListing(Long listingId, Long adminId, String reason) {
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy admin"));

        listing.setStatus(ListingStatus.REJECTED);
        listing.setApprovedBy(admin);
        listing.setApprovedAt(LocalDateTime.now());
        listing.setRejectionReason(reason);

        Notification notification = Notification.builder()
                .user(listing.getSeller())
                .message("Bài đăng không được duyệt vì " + reason)
                .type("DANGER")
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        notificationRepository.save(notification);

        return ListingResponse.fromEntity(listing);
    }

    public Page<Listing> getListings(
            String search,
            Double minPrice,
            Double maxPrice,
            List<String> brands,
            List<String> conditions,
            List<String> ram,
            List<String> storage,
            List<String> locations,
            String sortBy,
            Boolean isBoosted,
            int page,
            int size
    ) {
        Specification<Listing> spec = Specification.where(ListingSpecification.approved())
                .and(ListingSpecification.search(search))
                .and(ListingSpecification.minPrice(minPrice))
                .and(ListingSpecification.maxPrice(maxPrice))
                .and(ListingSpecification.valuesIn("brand", brands))
                .and(ListingSpecification.valuesIn("condition", conditions))
                .and(ListingSpecification.fieldContainsAny("ram", ram))
                .and(ListingSpecification.fieldContainsAny("storage", storage))
                .and(ListingSpecification.valuesIn("location", locations))
                .and(ListingSpecification.isBoosted(isBoosted));

        Sort sort = mapSort(sortBy);
        return listingRepository.findAll(spec, PageRequest.of(page, size, sort));
    }

    private Sort mapSort(String sortBy) {
        if (sortBy == null) {
            sortBy = "newest";
        }

        switch (sortBy.toLowerCase(Locale.ROOT)) {
            case "price_low":
                return Sort.by(Sort.Direction.ASC, "price");
            case "price_high":
                return Sort.by(Sort.Direction.DESC, "price");
            case "popular":
                return Sort.by(Sort.Direction.DESC, "viewsCount");
            case "newest":
            default:
                return Sort.by(Sort.Direction.DESC, "createdAt");
        }
    }

    @Transactional
    public ListingResponse republishListing(Long listingId, Long userId) {
        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        if (!listing.getSeller().getId().equals(userId)) {
            throw new RuntimeException("Bạn không có quyền đăng lại tin này");
        }

        listing.setStatus(ListingStatus.APPROVED);
        listing.setUpdatedAt(LocalDateTime.now());
        Listing savedListing = listingRepository.save(listing);
        return ListingResponse.fromEntity(savedListing);
    }

    @Transactional
    public java.util.Map<String, Object> getListingPageNumber(Long id, int size) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        if (listing.getStatus() != ListingStatus.APPROVED) {
            return java.util.Map.of("page", -1, "message", "Tin đăng chưa được duyệt hoặc đã ẩn");
        }

        // Mặc định tính theo danh sách tin thường (isBoosted = false), sắp xếp newest (createdAt DESC)
        long count = listingRepository.countByStatusAndIsBoostedAndCreatedAtAfter(
                ListingStatus.APPROVED,
                false,
                listing.getCreatedAt()
        );

        long page = count / size; // 0-based page index
        return java.util.Map.of(
                "page", page,
                "position", count,
                "displayPage", page + 1
        );
    }
}

