package com.example.backend.dto;

import lombok.Getter;
import lombok.Setter;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
public class ListingCreateRequest {

    private Long userId;

    private Long categoryId;
    private Long brandId;

    private String title;
    private BigDecimal price;
    private String description;
    private String location;
    private String contactPhone;

    // Thông số laptop
    private String model;
    private String cpu;
    private String ram;
    private String storage;
    private String gpu;
    private String screen;
    private String battery;
    private String weight;
    private String color;
    private String laptopCondition;
    private String warrantyInfo;

    private List<MultipartFile> images;
}