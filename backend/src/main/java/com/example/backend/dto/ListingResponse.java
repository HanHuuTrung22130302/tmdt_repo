package com.example.backend.dto;

import com.example.backend.entity.Listing;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
public class ListingResponse {

    private Long id;
    private String title;
    private BigDecimal price;
    private String description;
    private String location;
    private String contactPhone;

    private String status;

    private String categoryName;
    private String brandName;

    private String thumbnailUrl;
    private List<String> images; 

    private String cpu;
    private String ram;
    private String storage;
    private String condition;
    private String gpu;
    private String screen;
    private String battery;
    private String weight;
    private String color;
    private String warrantyInfo;
    private String model;


    private SellerDto seller;

    private Integer viewsCount;
    private Boolean isBoosted;
    private String boostPackageName;
    private String orderStatus;
    private Long activeOrderId;
    private Boolean isSuspiciousAi;
    private Double aiSuspicionScore;
    private String aiAnalysisReasons;
    private LocalDateTime createdAt;
    private String aiDescription;



    @Getter
    @Builder
    public static class SellerDto {
        private Long id;
        private String fullName;
        private String avatar;
    }

    public static ListingResponse fromEntity(Listing listing) {
        List<String> images = listing.getImages()
                .stream()
                .map(image -> image.getImageUrl())
                .toList();

        String thumbnailUrl = listing.getImages()
                .stream()
                .filter(image -> Boolean.TRUE.equals(image.getIsThumbnail()))
                .map(image -> image.getImageUrl())
                .findFirst()
                .orElse(images.isEmpty() ? null : images.get(0));

        // Lấy thông tin người bán (nếu có)
        SellerDto sellerDto = null;
        if (listing.getSeller() != null) {
            sellerDto = SellerDto.builder()
                    .id(listing.getSeller().getId())
                    .fullName(listing.getSeller().getFullName())
                    .avatar(null) // Tạm thời để null nếu database chưa lưu avatar
                    .build();
        }

        // Lấy tên gói đẩy tin (nếu có)
        String boostPackageName = null;
        if (Boolean.TRUE.equals(listing.getIsBoosted()) && listing.getBoosts() != null && !listing.getBoosts().isEmpty()) {
            LocalDateTime now = LocalDateTime.now();
            boostPackageName = listing.getBoosts().stream()
                    .filter(b -> b.getStatus() == com.example.backend.enums.BoostStatus.ACTIVE && (b.getExpiresAt() == null || b.getExpiresAt().isAfter(now)))
                    .map(b -> b.getBoostPackage() != null ? b.getBoostPackage().getName() : null)
                    .filter(java.util.Objects::nonNull)
                    .findFirst()
                    .orElse(null);

            if (boostPackageName == null) {
                // fallback to the last boost package name
                boostPackageName = listing.getBoosts().stream()
                        .map(b -> b.getBoostPackage() != null ? b.getBoostPackage().getName() : null)
                        .filter(java.util.Objects::nonNull)
                        .reduce((first, second) -> second)
                        .orElse(null);
            }
        }

        // Lấy trạng thái đơn hàng hoạt động mới nhất (nếu có)
        String orderStatus = null;
        Long activeOrderId = null;
        if (listing.getOrders() != null && !listing.getOrders().isEmpty()) {
            com.example.backend.entity.Order latestOrder = listing.getOrders().stream()
                    .max(java.util.Comparator.comparing(com.example.backend.entity.Order::getId))
                    .orElse(null);
            if (latestOrder != null) {
                orderStatus = latestOrder.getStatus().name();
                activeOrderId = latestOrder.getId();
            }
        }

        return ListingResponse.builder()
                .id(listing.getId())
                .title(listing.getTitle())
                .price(listing.getPrice())
                .description(listing.getDescription())
                .location(listing.getLocation())
                .contactPhone(listing.getContactPhone())
                .status(listing.getStatus().name())
                .categoryName(listing.getCategory() != null ? listing.getCategory().getName() : null)
                .brandName(listing.getBrand() != null ? listing.getBrand().getName() : null)
                .thumbnailUrl(thumbnailUrl)
                .images(images) // Truyền mảng images vào đây
                
                // Trích xuất an toàn từ ListingSpec (tránh lỗi NullPointerException)
                .cpu(listing.getSpec() != null ? listing.getSpec().getCpu() : null)
                .ram(listing.getSpec() != null ? listing.getSpec().getRam() : null)
                .storage(listing.getSpec() != null ? listing.getSpec().getStorage() : null)
                .condition(listing.getSpec() != null ? listing.getSpec().getLaptopCondition() : null)
                .gpu(listing.getSpec() != null ? listing.getSpec().getGpu() : null)
                .screen(listing.getSpec() != null ? listing.getSpec().getScreen() : null)
                .battery(listing.getSpec() != null ? listing.getSpec().getBattery() : null)
                .weight(listing.getSpec() != null ? listing.getSpec().getWeight() : null)
                .color(listing.getSpec() != null ? listing.getSpec().getColor() : null)
                .warrantyInfo(listing.getSpec() != null ? listing.getSpec().getWarrantyInfo() : null)
                .model(listing.getSpec() != null ? listing.getSpec().getModel() : null)
                
                .seller(sellerDto)

                .viewsCount(listing.getViewsCount())
                .isBoosted(listing.getIsBoosted())
                .boostPackageName(boostPackageName)
                .orderStatus(orderStatus)
                .activeOrderId(activeOrderId)
                .isSuspiciousAi(listing.getIsSuspiciousAi())
                .aiSuspicionScore(listing.getAiSuspicionScore())
                .aiAnalysisReasons(listing.getAiAnalysisReasons())
                .createdAt(listing.getCreatedAt())
                .aiDescription(listing.getAiDescription())
                .build();


    }

}