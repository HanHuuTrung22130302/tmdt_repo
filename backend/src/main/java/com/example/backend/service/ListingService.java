package com.example.backend.service;

import com.example.backend.dto.ListingCreateRequest;
import com.example.backend.entity.Listing;
import com.example.backend.entity.User;
import com.example.backend.repository.ListingRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.specification.ListingSpecification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class ListingService {

    @Autowired
    private ListingRepository listingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CloudinaryService cloudinaryService;

    public Listing createListing(ListingCreateRequest request, Long userId) throws IOException {
        // 1. Tìm User đang đăng tin (giả sử lấy từ Token bảo mật, ở đây truyền ID tạm)
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Upload tất cả hình ảnh lên Cloudinary và gom các URL lại
        List<String> imageUrls = new ArrayList<>();
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            for (MultipartFile file : request.getImages()) {
                String url = cloudinaryService.uploadImage(file);
                imageUrls.add(url);
            }
        }

        // 3. Map dữ liệu từ DTO sang Entity
        Listing listing = new Listing();
        listing.setUser(user);
        listing.setTitle(request.getTitle());
        listing.setBrand(request.getBrand());
        listing.setModel(request.getModel());
        listing.setCpu(request.getCpu());
        listing.setRam(request.getRam());
        listing.setStorage(request.getStorage());
        listing.setGpu(request.getGpu());
        listing.setScreen(request.getScreen());
        listing.setCondition(request.getCondition());
        listing.setPrice(request.getPrice());
        listing.setDescription(request.getDescription());
        listing.setLocation(request.getLocation());
        listing.setContactPhone(request.getContactPhone());
        listing.setImages(imageUrls);

        // Mặc định khi mới đăng, status là "pending" (chờ duyệt)
        listing.setStatus("pending");

        // 4. Lưu vào Database
        return listingRepository.save(listing);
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
            int page,
            int size
    ) {
        Specification<Listing> spec = Specification.where(ListingSpecification.approved())
                .and(ListingSpecification.search(search))
                .and(ListingSpecification.minPrice(minPrice))
                .and(ListingSpecification.maxPrice(maxPrice))
                .and(ListingSpecification.valuesIn("brand", brands))
                .and(ListingSpecification.valuesIn("condition", conditions))
                .and(ListingSpecification.valuesIn("ram", ram))
                .and(ListingSpecification.valuesIn("storage", storage))
                .and(ListingSpecification.valuesIn("location", locations));

        // Use fieldContainsAny for RAM and storage since they contain type info (e.g., "8GB DDR4")
        Specification<Listing> ramSpec = (ram == null || ram.isEmpty()) ? null : getFieldContainsAny("ram", ram);
        Specification<Listing> storageSpec = (storage == null || storage.isEmpty()) ? null : getFieldContainsAny("storage", storage);

        if (ramSpec != null) {
            spec = spec.and(ramSpec);
        }
        if (storageSpec != null) {
            spec = spec.and(storageSpec);
        }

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
}