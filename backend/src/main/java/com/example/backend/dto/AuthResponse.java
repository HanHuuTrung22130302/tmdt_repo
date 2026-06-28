package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {
    private Long id;
    private String fullName;
    private String email;
    private String message;
    private boolean success;
    private String phone;
    private String address;
    private String avatar;
    private double balance;
    private String role;
    private String token;
}
