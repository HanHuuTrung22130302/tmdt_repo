package com.example.backend.config;

import com.example.backend.entity.BoostPackage;
import com.example.backend.repository.BoostPackageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final BoostPackageRepository boostPackageRepository;

    @Override
    public void run(String... args) throws Exception {
        if (boostPackageRepository.count() == 0) {
            System.out.println("Seeding BoostPackages in database...");
            
            BoostPackage basic = new BoostPackage();
            basic.setName("Gói Cơ Bản");
            basic.setDescription("Hiển thị nổi bật 3 ngày, đánh dấu 'Tin ưu tiên', tăng 2x lượt xem");
            basic.setDurationDays(3);
            basic.setPrice(BigDecimal.valueOf(50000));
            basic.setIsActive(true);
            boostPackageRepository.save(basic);

            BoostPackage premium = new BoostPackage();
            premium.setName("Gói Premium");
            premium.setDescription("Hiển thị nổi bật 7 ngày, đánh dấu 'Premium', xuất hiện đầu tiên, tăng 5x lượt xem");
            premium.setDurationDays(7);
            premium.setPrice(BigDecimal.valueOf(100000));
            premium.setIsActive(true);
            boostPackageRepository.save(premium);

            BoostPackage vip = new BoostPackage();
            vip.setName("Gói VIP");
            vip.setDescription("Hiển thị nổi bật 15 ngày, đánh dấu 'VIP', luôn ở đầu trang, tăng 10x lượt xem, frame vàng đặc biệt");
            vip.setDurationDays(15);
            vip.setPrice(BigDecimal.valueOf(200000));
            vip.setIsActive(true);
            boostPackageRepository.save(vip);

            System.out.println("BoostPackages seeded successfully!");
        }
    }
}
