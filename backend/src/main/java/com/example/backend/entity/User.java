package com.example.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String fullName;

    @Column(unique = true)
    private String email;

    @JsonIgnore
    private String password;

    private String phone;

    private String address;

    private String avatar;

    private double balance;

    private String bankName;

    private String bankAccountNumber;

    private String bankAccountName;

    private LocalDateTime updatedAt;

    @Builder.Default
    private boolean isActive = true;

    @Builder.Default
    private String role = "USER";

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    // OAuth fields
    private String googleId;
    
    @Builder.Default
    private String loginProvider = "local"; // local, google, facebook, etc.
    
    private LocalDateTime lastLoginAt;

    // Reset password fields
    @Column(name = "reset_otp")
    private String resetOtp;

    @Column(name = "reset_otp_expires_at")
    private LocalDateTime resetOtpExpiresAt;

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}