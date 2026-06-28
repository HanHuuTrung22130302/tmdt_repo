package com.example.backend.config;

import com.example.backend.entity.Voucher;
import com.example.backend.repository.VoucherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class VoucherDataSeeder implements CommandLineRunner {

    private final VoucherRepository voucherRepository;

    @Override
    public void run(String... args) throws Exception {
        if (voucherRepository.count() == 0) {
            // Seeding FREESHIP voucher (100% off shipping)
            voucherRepository.save(Voucher.builder()
                    .code("FREESHIP")
                    .description("Miễn phí vận chuyển 100%")
                    .voucherType("SHIPPING")
                    .discountType("PERCENTAGE")
                    .discountValue(BigDecimal.valueOf(100))
                    .maxDiscountAmount(BigDecimal.valueOf(100000))
                    .minOrderAmount(BigDecimal.ZERO)
                    .startDate(LocalDateTime.now().minusDays(1))
                    .endDate(LocalDateTime.now().plusMonths(6))
                    .usageLimit(1000)
                    .usedCount(0)
                    .active(true)
                    .build());

            // Seeding SHIP20K voucher (20,000 VND off shipping)
            voucherRepository.save(Voucher.builder()
                    .code("SHIP20K")
                    .description("Giảm 20.000đ phí vận chuyển")
                    .voucherType("SHIPPING")
                    .discountType("FIXED")
                    .discountValue(BigDecimal.valueOf(20000))
                    .maxDiscountAmount(BigDecimal.valueOf(20000))
                    .minOrderAmount(BigDecimal.ZERO)
                    .startDate(LocalDateTime.now().minusDays(1))
                    .endDate(LocalDateTime.now().plusMonths(6))
                    .usageLimit(1000)
                    .usedCount(0)
                    .active(true)
                    .build());

            // Seeding FREESHIP50 voucher (50% off shipping, max 15,000 VND)
            voucherRepository.save(Voucher.builder()
                    .code("FREESHIP50")
                    .description("Giảm 50% phí vận chuyển, tối đa 15.000đ")
                    .voucherType("SHIPPING")
                    .discountType("PERCENTAGE")
                    .discountValue(BigDecimal.valueOf(50))
                    .maxDiscountAmount(BigDecimal.valueOf(15000))
                    .minOrderAmount(BigDecimal.ZERO)
                    .startDate(LocalDateTime.now().minusDays(1))
                    .endDate(LocalDateTime.now().plusMonths(6))
                    .usageLimit(1000)
                    .usedCount(0)
                    .active(true)
                    .build());

            System.out.println("Seeded shipping vouchers successfully!");
        }
    }
}
