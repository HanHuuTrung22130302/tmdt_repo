package com.example.backend.controller;

import com.example.backend.dto.ListingCreateRequest;
import com.example.backend.dto.ListingPageResponse;
import com.example.backend.entity.Listing;
import com.example.backend.service.ListingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/listings")
@CrossOrigin(origins = "*") // Nhớ cấu hình CORS cho React gọi
public class ListingController {

    @Autowired
    private ListingService listingService;

    @PostMapping(value = "/create", consumes = {MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<?> createListing(@ModelAttribute ListingCreateRequest request) {
        try {
            // Lấy userId được gửi từ Frontend thay vì để 2L như cũ
            Long currentUserId = request.getUserId();

            if (currentUserId == null) {
                return ResponseEntity.badRequest().body("Thiếu ID người dùng!");
            }

            Listing savedListing = listingService.createListing(request, currentUserId);
            return ResponseEntity.ok(savedListing);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Lỗi khi đăng tin: " + e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<ListingPageResponse> getListings(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) List<String> brands,
            @RequestParam(required = false) List<String> conditions,
            @RequestParam(required = false) List<String> ram,
            @RequestParam(required = false) List<String> storage,
            @RequestParam(required = false) List<String> locations,
            @RequestParam(required = false, defaultValue = "newest") String sortBy,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "12") int size
    ) {
        Page<Listing> listings = listingService.getListings(search, minPrice, maxPrice, brands, conditions, ram, storage, locations, sortBy, page, size);
        ListingPageResponse response = new ListingPageResponse(
                listings.getContent(),
                listings.getTotalElements(),
                listings.getTotalPages(),
                listings.getNumber(),
                listings.getSize()
        );
        return ResponseEntity.ok(response);
    }
}