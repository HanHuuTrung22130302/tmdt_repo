package com.example.backend.controller;

import com.example.backend.entity.Voucher;
import com.example.backend.repository.VoucherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vouchers")
@RequiredArgsConstructor
@CrossOrigin("*")
public class VoucherController {

    private final VoucherRepository voucherRepository;

    @GetMapping
    public List<Voucher> getAllVouchers() {
        return voucherRepository.findAll();
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateVoucher(
            @RequestParam String code,
            @RequestParam BigDecimal shippingFee
    ) {
        Voucher voucher = voucherRepository.findByCode(code.toUpperCase().trim())
                .orElse(null);

        if (voucher == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Mã giảm giá không tồn tại."));
        }

        if (!Boolean.TRUE.equals(voucher.getActive())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Mã giảm giá đã ngưng hoạt động."));
        }

        LocalDateTime now = LocalDateTime.now();
        if (voucher.getStartDate() != null && now.isBefore(voucher.getStartDate())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Mã giảm giá chưa đến thời gian sử dụng."));
        }

        if (voucher.getEndDate() != null && now.isAfter(voucher.getEndDate())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Mã giảm giá đã hết hạn sử dụng."));
        }

        if (voucher.getUsageLimit() != null && voucher.getUsedCount() != null 
                && voucher.getUsedCount() >= voucher.getUsageLimit()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Mã giảm giá đã hết lượt sử dụng."));
        }

        if (!"SHIPPING".equals(voucher.getVoucherType())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Mã giảm giá không áp dụng cho vận chuyển."));
        }

        // Calculate discount amount
        BigDecimal discountAmount = BigDecimal.ZERO;
        if ("PERCENTAGE".equals(voucher.getDiscountType())) {
            BigDecimal percentage = voucher.getDiscountValue().divide(BigDecimal.valueOf(100));
            discountAmount = shippingFee.multiply(percentage);
            if (voucher.getMaxDiscountAmount() != null) {
                discountAmount = discountAmount.min(voucher.getMaxDiscountAmount());
            }
        } else if ("FIXED".equals(voucher.getDiscountType())) {
            discountAmount = voucher.getDiscountValue();
        }

        // Discount cannot exceed the shipping fee itself
        discountAmount = discountAmount.min(shippingFee);

        Map<String, Object> response = new HashMap<>();
        response.put("voucher", voucher);
        response.put("discountAmount", discountAmount);

        return ResponseEntity.ok(response);
    }
}
