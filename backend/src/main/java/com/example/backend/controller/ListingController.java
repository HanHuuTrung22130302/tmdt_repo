package com.example.backend.controller;

import com.example.backend.dto.ListingCreateRequest;
import com.example.backend.dto.ListingPageResponse;
import com.example.backend.dto.ListingResponse;
import com.example.backend.entity.Listing;
import com.example.backend.service.ListingService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/listings")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ListingController {

    private final ListingService listingService;

    // Đăng tin
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ListingResponse> createListing(@ModelAttribute ListingCreateRequest request) throws Exception {
        return ResponseEntity.ok(listingService.createListing(request));
    }

    // Lấy danh sách tin với filter, sort, và pagination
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
            @RequestParam(required = false) Boolean isBoosted,
            @RequestParam(required = false, defaultValue = "0") int page,
            @RequestParam(required = false, defaultValue = "12") int size
    ) {
        Page<Listing> listings = listingService.getListings(
                search, minPrice, maxPrice, brands, conditions, 
                ram, storage, locations, sortBy, isBoosted, page, size
        );
        
        List<ListingResponse> content = listings.getContent().stream()
                .map(ListingResponse::fromEntity)
                .collect(Collectors.toList());
        
        ListingPageResponse response = new ListingPageResponse(
                content,
                listings.getTotalElements(),
                listings.getTotalPages(),
                listings.getNumber(),
                listings.getSize()
        );
        return ResponseEntity.ok(response);
    }

    // Xem chi tiết tin đã duyệt
    @GetMapping("/{id}")
    public ResponseEntity<ListingResponse> getListingDetail(@PathVariable Long id) {
        return ResponseEntity.ok(listingService.getApprovedListingDetail(id));
    }

    // Xem tin của user
    @GetMapping("/user/{userId}")
    public ResponseEntity<Page<ListingResponse>> getMyListings(
            @PathVariable Long userId,
            Pageable pageable
    ) {
        return ResponseEntity.ok(listingService.getMyListings(userId, pageable));
    }

    // Lấy số trang hiện tại của tin đăng ở trang chủ
    @GetMapping("/{id}/page-number")
    public ResponseEntity<java.util.Map<String, Object>> getListingPageNumber(
            @PathVariable Long id,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(listingService.getListingPageNumber(id, size));
    }

    // Đăng lại tin (khi bị bom hàng)
    @PostMapping("/{id}/republish")
    public ResponseEntity<?> republishListing(
            @PathVariable Long id,
            @RequestParam Long userId
    ) {
        try {
            ListingResponse response = listingService.republishListing(id, userId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi: " + e.getMessage());
        }
    }
}