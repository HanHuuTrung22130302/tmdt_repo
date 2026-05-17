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
    private List<String> imageUrls;

    private Integer viewsCount;
    private Boolean isBoosted;

    private LocalDateTime createdAt;

    public static ListingResponse fromEntity(Listing listing) {
        List<String> imageUrls = listing.getImages()
                .stream()
                .map(image -> image.getImageUrl())
                .toList();

        String thumbnailUrl = listing.getImages()
                .stream()
                .filter(image -> Boolean.TRUE.equals(image.getIsThumbnail()))
                .map(image -> image.getImageUrl())
                .findFirst()
                .orElse(imageUrls.isEmpty() ? null : imageUrls.get(0));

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
                .imageUrls(imageUrls)
                .viewsCount(listing.getViewsCount())
                .isBoosted(listing.getIsBoosted())
                .createdAt(listing.getCreatedAt())
                .build();
    }
}