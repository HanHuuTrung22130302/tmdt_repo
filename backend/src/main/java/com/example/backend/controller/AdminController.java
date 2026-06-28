package com.example.backend.controller;

import com.example.backend.dto.ListingResponse;
import com.example.backend.dto.ReportResponse;
import com.example.backend.entity.User;
import com.example.backend.service.ListingService;
import com.example.backend.service.ReportService;
import com.example.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AdminController {

    private final ListingService listingService;
    private final ReportService reportService;
    private final UserService userService;

    // Lấy chi tiết một tin bất kể trạng thái (Dành cho Admin)
    @GetMapping("/listings/{id}")
    public ResponseEntity<ListingResponse> getListingDetail(@PathVariable Long id) {
        return ResponseEntity.ok(listingService.getListingByIdForAdmin(id));
    }

    // Lấy danh sách tin chờ duyệt
    @GetMapping("/listings/pending")
    public ResponseEntity<Page<ListingResponse>> getPendingListings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(listingService.getPendingListings(PageRequest.of(page, size)));
    }

    // Duyệt tin
    @PutMapping("/listings/{id}/approve")
    public ResponseEntity<ListingResponse> approveListing(
            @PathVariable Long id,
            @RequestParam Long adminId
    ) {
        return ResponseEntity.ok(listingService.approveListing(id, adminId));
    }

    // Từ chối tin
    @PutMapping("/listings/{id}/reject")
    public ResponseEntity<ListingResponse> rejectListing(
            @PathVariable Long id,
            @RequestParam Long adminId,
            @RequestParam String reason
    ) {
        return ResponseEntity.ok(listingService.rejectListing(id, adminId, reason));
    }

    // Lấy danh sách báo cáo chờ xử lý
    @GetMapping("/reports/pending")
    public ResponseEntity<Page<ReportResponse>> getPendingReports(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(reportService.getPendingReports(PageRequest.of(page, size)));
    }

    // Xác nhận báo cáo là đúng -> Gỡ bài
    @PutMapping("/reports/{id}/resolve")
    public ResponseEntity<String> resolveReport(
            @PathVariable Long id,
            @RequestParam Long adminId
    ) {
        reportService.resolveReport(id, adminId);
        return ResponseEntity.ok("Report resolved and listing rejected.");
    }

    // Cảnh cáo người dùng (vi phạm nhẹ) -> Không gỡ bài
    @PutMapping("/reports/{id}/warn")
    public ResponseEntity<String> warnUser(
            @PathVariable Long id,
            @RequestParam Long adminId
    ) {
        reportService.warnUser(id, adminId);
        return ResponseEntity.ok("User warned and report resolved.");
    }

    // Bỏ qua báo cáo (báo cáo sai)
    @PutMapping("/reports/{id}/dismiss")
    public ResponseEntity<String> dismissReport(
            @PathVariable Long id,
            @RequestParam Long adminId
    ) {
        reportService.dismissReport(id, adminId);
        return ResponseEntity.ok("Report dismissed.");
    }

    // --- QUẢN LÝ USER & STATS ---

    @GetMapping("/users")
    public ResponseEntity<Page<User>> getUsers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(userService.getUsers(search, PageRequest.of(page, size)));
    }

    @PutMapping("/users/{id}/ban")
    public ResponseEntity<User> banUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.banUser(id));
    }

    @PutMapping("/users/{id}/unban")
    public ResponseEntity<User> unbanUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.unbanUser(id));
    }

    @GetMapping("/stats")
    public ResponseEntity<java.util.Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(userService.getDashboardStats());
    }
}
