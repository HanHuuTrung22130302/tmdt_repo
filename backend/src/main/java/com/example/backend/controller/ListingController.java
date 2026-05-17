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
}