package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "listing_specs")
@Getter
@Setter
public class ListingSpec {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Mỗi tin đăng chỉ có một bộ thông số
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "listing_id", nullable = false, unique = true)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Listing listing;

    @Column(length = 150)
    private String model;

    @Column(length = 150)
    private String cpu;

    @Column(length = 100)
    private String ram;

    @Column(length = 100)
    private String storage;

    @Column(length = 150)
    private String gpu;

    @Column(length = 100)
    private String screen;

    @Column(length = 100)
    private String battery;

    @Column(length = 100)
    private String weight;

    @Column(length = 100)
    private String color;

    @Column(name = "laptop_condition", length = 100)
    private String laptopCondition;

    @Column(name = "warranty_info", length = 255)
    private String warrantyInfo;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}