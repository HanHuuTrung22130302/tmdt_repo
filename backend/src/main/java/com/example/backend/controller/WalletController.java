package com.example.backend.controller;

import com.example.backend.entity.User;
import com.example.backend.entity.WalletTransaction;
import com.example.backend.repository.UserRepository;
import com.example.backend.repository.WalletTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wallet")
@RequiredArgsConstructor
@CrossOrigin("*")
public class WalletController {

    private final UserRepository userRepository;
    private final WalletTransactionRepository walletTransactionRepository;

    @GetMapping("/{userId}")
    public ResponseEntity<?> getWalletInfo(@PathVariable Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        List<WalletTransaction> transactions = walletTransactionRepository.findByUserIdOrderByCreatedAtDesc(userId);

        Map<String, Object> response = new HashMap<>();
        response.put("balance", user.getBalance());
        response.put("bankName", user.getBankName());
        response.put("bankAccountNumber", user.getBankAccountNumber());
        response.put("bankAccountName", user.getBankAccountName());
        response.put("transactions", transactions);

        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}/bank")
    public ResponseEntity<?> updateBankInfo(
            @PathVariable Long userId,
            @RequestBody Map<String, String> body
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        user.setBankName(body.get("bankName"));
        user.setBankAccountNumber(body.get("bankAccountNumber"));
        user.setBankAccountName(body.get("bankAccountName"));

        userRepository.save(user);

        return ResponseEntity.ok("Cập nhật thông tin ngân hàng thành công");
    }

    @PostMapping("/{userId}/withdraw")
    public ResponseEntity<?> withdraw(
            @PathVariable Long userId,
            @RequestBody Map<String, String> body
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        double amount = Double.parseDouble(body.get("amount"));
        if (user.getBalance() < amount) {
            return ResponseEntity.badRequest().body("Số dư không đủ");
        }

        user.setBalance(user.getBalance() - amount);
        userRepository.save(user);

        WalletTransaction transaction = WalletTransaction.builder()
                .user(user)
                .amount(java.math.BigDecimal.valueOf(amount))
                .type("-")
                .description("Rút tiền về ngân hàng")
                .status("APPROVED")
                .createdAt(java.time.LocalDateTime.now())
                .build();
        
        walletTransactionRepository.save(transaction);

        return ResponseEntity.ok("Rút tiền thành công");
    }
}
