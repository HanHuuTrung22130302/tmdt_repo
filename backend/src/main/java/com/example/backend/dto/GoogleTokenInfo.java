package com.example.backend.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class GoogleTokenInfo {
    @JsonProperty("sub")
    private String sub; // Google User ID
    
    private String email;
    
    @JsonProperty("email_verified")
    private Boolean emailVerified;
    
    private String name;
    
    @JsonProperty("picture")
    private String picture;
    
    @JsonProperty("given_name")
    private String givenName;
    
    @JsonProperty("family_name")
    private String familyName;
    
    private Long iat; // Issued at
    
    private Long exp; // Expiration time
    
    private String aud; // Audience (Client ID)
}
