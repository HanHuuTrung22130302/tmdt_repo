package com.example.backend.controller;

import com.example.backend.dto.ListingCreateRequest;
import com.example.backend.entity.Listing;
import com.example.backend.service.ListingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
}