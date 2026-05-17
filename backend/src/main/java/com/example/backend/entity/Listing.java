package com.example.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.util.Date;
import java.util.List;

@Entity
@Table(name = "listings")
@Data
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Listing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Giả sử bạn đã có entity User. Ở đây dùng ManyToOne để map với người đăng.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    private String brand;
    private String model;
    private String cpu;
    private String ram;
    private String storage;
    private String gpu;
    private String screen;

    @Column(name = "item_condition") // Đổi tên để tránh từ khóa condition trong SQL
    private String condition;

    @Column(nullable = false)
    private Double price;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String location;
    private String contactPhone;

    // Lưu danh sách URL ảnh (List of Strings) vào một bảng phụ tự động
    @ElementCollection
    @CollectionTable(name = "listing_images", joinColumns = @JoinColumn(name = "listing_id"))
    @Column(name = "image_url")
    private List<String> images;

    // Trạng thái: pending, approved, rejected
    private String status = "pending";

    private Integer viewsCount = 0;
    private Boolean isBoosted = false;
    private Date boostExpiresAt;

    @CreationTimestamp
    @Column(updatable = false)
    private Date createdAt;

    @UpdateTimestamp
    private Date updatedAt;

    // TODO: Bổ sung Constructors, Getters và Setters (Hoặc dùng @Data của Lombok)
}