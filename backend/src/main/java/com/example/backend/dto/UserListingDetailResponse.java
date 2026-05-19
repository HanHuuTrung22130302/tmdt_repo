package com.example.backend.dto;

import com.example.backend.entity.Listing;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class UserListingDetailResponse {

    private Long id;
    private String title;
    private BigDecimal price;
    private String description;
    private String location;
    private String contactPhone;

    // Lấy ID để set mặc định cho các thẻ <select> trên Frontend
    private Long categoryId;
    private Long brandId;

    // Danh sách ảnh
    private List<String> images;

    // Các thông số cấu hình chi tiết
    private String model;
    private String cpu;
    private String ram;
    private String storage;
    private String gpu;
    private String screen;
    private String condition;

    public static UserListingDetailResponse fromEntity(Listing listing) {
        List<String> images = listing.getImages()
                .stream()
                .map(image -> image.getImageUrl())
                .toList();

        return UserListingDetailResponse.builder()
                .id(listing.getId())
                .title(listing.getTitle())
                .price(listing.getPrice())
                .description(listing.getDescription())
                .location(listing.getLocation())
                .contactPhone(listing.getContactPhone())

                // Trích xuất ID thay vì Tên
                .categoryId(listing.getCategory() != null ? listing.getCategory().getId() : null)
                .brandId(listing.getBrand() != null ? listing.getBrand().getId() : null)

                .images(images)

                // Trích xuất an toàn từ ListingSpec
                .model(listing.getSpec() != null ? listing.getSpec().getModel() : null)
                .cpu(listing.getSpec() != null ? listing.getSpec().getCpu() : null)
                .ram(listing.getSpec() != null ? listing.getSpec().getRam() : null)
                .storage(listing.getSpec() != null ? listing.getSpec().getStorage() : null)
                .gpu(listing.getSpec() != null ? listing.getSpec().getGpu() : null)
                .screen(listing.getSpec() != null ? listing.getSpec().getScreen() : null)
                .condition(listing.getSpec() != null ? listing.getSpec().getLaptopCondition() : null)
                .build();
    }
}