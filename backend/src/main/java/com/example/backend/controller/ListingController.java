package com.example.backend.controller;

import com.example.backend.dto.ListingCreateRequest;
import com.example.backend.dto.ListingResponse;
import com.example.backend.service.ListingService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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

    // Hiển thị danh sách tin đã duyệt
    @GetMapping
    public ResponseEntity<Page<ListingResponse>> getApprovedListings(Pageable pageable) {
        return ResponseEntity.ok(listingService.getApprovedListings(pageable));
    }

    // Xem chi tiết tin đã duyệt
    @GetMapping("/{id}")
    public ResponseEntity<ListingResponse> getListingDetail(@PathVariable Long id) {
        return ResponseEntity.ok(listingService.getApprovedListingDetail(id));
    }

    // Xem tin của user
    @GetMapping("/my")
    public ResponseEntity<Page<ListingResponse>> getMyListings(
            @RequestParam Long userId,
            Pageable pageable
    ) {
        return ResponseEntity.ok(listingService.getMyListings(userId, pageable));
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