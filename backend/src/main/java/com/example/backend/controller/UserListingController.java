package com.example.backend.controller;

import com.example.backend.dto.ListingResponse;
import com.example.backend.dto.ListingUpdateRequest;
import com.example.backend.dto.UserListingDetailResponse;
import com.example.backend.service.UserListingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user-listings")
@CrossOrigin(origins = "*")
public class UserListingController {

    @Autowired
    private UserListingService userListingService;

    @GetMapping("/{userId}")
    public ResponseEntity<?> getMyListings(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) { // Cấu hình 1 lần hiện 10 sản phẩm
        try {
            Page<ListingResponse> myLists = userListingService.getMyListings(userId, page, size);
            return ResponseEntity.ok(myLists);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body("Lỗi khi lấy danh sách tin đăng của người dùng: " + e.getMessage());
        }
    }

    // API Sửa tin
    @PutMapping(value = "/{listingId}", consumes = {org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE})
    public ResponseEntity<?> updateListing(
            @PathVariable Long listingId,
            @ModelAttribute ListingUpdateRequest request) {
        try {
            if (request.getUserId() == null) {
                return ResponseEntity.badRequest().body("Thiếu thông tin người dùng!");
            }
            ListingResponse response = userListingService.updateListing(listingId, request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi sửa tin: " + e.getMessage());
        }
    }

    // API Xóa tin
    @DeleteMapping("/{listingId}")
    public ResponseEntity<?> deleteListing(
            @PathVariable Long listingId,
            @RequestParam Long userId) { // Nhận userId qua query param để kiểm tra quyền
        try {
            userListingService.deleteListing(listingId, userId);
            return ResponseEntity.ok("Xóa tin thành công!");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi xóa tin: " + e.getMessage());
        }
    }
    // API Lấy chi tiết 1 tin đăng để đưa lên Form sửa
    @GetMapping("/detail/{listingId}")
    public ResponseEntity<?> getListingDetail(@PathVariable Long listingId) {
        try {
            UserListingDetailResponse response = userListingService.getListingDetailForEdit(listingId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Lỗi khi lấy chi tiết tin đăng: " + e.getMessage());
        }
    }
}