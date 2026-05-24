package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GoogleLoginResponse {
    private Long id;
    private String fullName;
    private String email;
    private String avatar;
    private String jwtToken;
    private String message;
    private boolean success;
    private boolean isNewUser; // Indicate if this is a new account created via Google
}
