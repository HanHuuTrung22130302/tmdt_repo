package com.example.backend.controller;

import com.example.backend.dto.ListingResponse;
import com.example.backend.dto.ReportResponse;
import com.example.backend.entity.User;
import com.example.backend.entity.WalletTransaction;
import com.example.backend.repository.WalletTransactionRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.service.ListingService;
import com.example.backend.service.ReportService;
import com.example.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import java.util.List;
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
    private final WalletTransactionRepository walletTransactionRepository;
    private final UserRepository userRepository;

    // Lấy chi tiết một tin bất kể trạng thái (Dành cho Admin)
    @GetMapping("/listings/{id}")
    public ResponseEntity<ListingResponse> getListingDetail(@PathVariable Long id) {
        return ResponseEntity.ok(listingService.getListingByIdForAdmin(id));
    }

    // Lấy toàn bộ danh sách tin đăng (Dành cho Admin)
    @GetMapping("/listings")
    public ResponseEntity<Page<ListingResponse>> getAllListings(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(listingService.getAllListingsForAdmin(search, PageRequest.of(page, size, org.springframework.data.domain.Sort.by("id").descending())));
    }

    // Lấy danh sách tin chờ duyệt
    @GetMapping("/listings/pending")
    public ResponseEntity<Page<ListingResponse>> getPendingListings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(listingService.getPendingListings(PageRequest.of(page, size, org.springframework.data.domain.Sort.by("id").descending())));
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
        return ResponseEntity.ok(reportService.getPendingReports(PageRequest.of(page, size, org.springframework.data.domain.Sort.by("id").descending())));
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
        return ResponseEntity.ok(userService.getUsers(search, PageRequest.of(page, size, org.springframework.data.domain.Sort.by("id").descending())));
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

    // --- QUẢN LÝ VÍ TÀI KHOẢN ---

    @GetMapping("/wallet-transactions/pending")
    public ResponseEntity<List<WalletTransaction>> getPendingWalletTransactions() {
        return ResponseEntity.ok(walletTransactionRepository.findByStatusOrderByCreatedAtDesc("PENDING"));
    }

    @PostMapping("/wallet-transactions/{id}/approve")
    public ResponseEntity<?> approveWalletTransaction(@PathVariable Long id) {
        WalletTransaction transaction = walletTransactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Giao dịch không tồn tại"));

        if (!"PENDING".equals(transaction.getStatus())) {
            return ResponseEntity.badRequest().body("Giao dịch này không ở trạng thái chờ duyệt");
        }

        User user = transaction.getUser();
        // Cộng tiền vào số dư (chỉ cộng tiền vì rút tiền đã tự động APPROVED, nhưng nếu rút tiền sau này thành PENDING thì phải xử lý khác, hiện tại bán hàng type +)
        if ("+".equals(transaction.getType())) {
            user.setBalance(user.getBalance() + transaction.getAmount().doubleValue());
            userRepository.save(user);
        }

        transaction.setStatus("APPROVED");
        walletTransactionRepository.save(transaction);

        return ResponseEntity.ok("Duyệt giao dịch thành công");
    }

    @PostMapping("/wallet-transactions/{id}/reject")
    public ResponseEntity<?> rejectWalletTransaction(@PathVariable Long id) {
        WalletTransaction transaction = walletTransactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Giao dịch không tồn tại"));

        if (!"PENDING".equals(transaction.getStatus())) {
            return ResponseEntity.badRequest().body("Giao dịch này không ở trạng thái chờ duyệt");
        }

        transaction.setStatus("REJECTED");
        walletTransactionRepository.save(transaction);

        return ResponseEntity.ok("Từ chối giao dịch thành công");
    }
}
