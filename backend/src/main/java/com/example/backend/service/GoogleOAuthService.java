package com.example.backend.service;

import com.example.backend.config.JwtTokenProvider;
import com.example.backend.dto.GoogleLoginRequest;
import com.example.backend.dto.GoogleLoginResponse;
import com.example.backend.dto.GoogleTokenInfo;
import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class GoogleOAuthService {

    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${google.client.id:}")
    private String googleClientId;

    public ResponseEntity<?> googleLogin(GoogleLoginRequest request) {
        return processGoogleAuthentication(request, false);
    }

    public ResponseEntity<?> googleRegister(GoogleLoginRequest request) {
        return processGoogleAuthentication(request, true);
    }

    private ResponseEntity<?> processGoogleAuthentication(GoogleLoginRequest request, boolean isRegister) {
        try {
            log.info("Processing Google authentication for mode: {}", isRegister ? "register" : "login");

            GoogleTokenInfo googleUser = verifyGoogleToken(request.getToken());

            if (googleUser == null) {
                log.warn("Failed to verify Google token");
                return ResponseEntity.badRequest().body(GoogleLoginResponse.builder()
                        .message("Invalid Google token or unauthorized client")
                        .success(false)
                        .build());
            }

            log.info("Google token verified for email: {}", googleUser.getEmail());

            var existingUser = userRepository.findByEmail(googleUser.getEmail());

            if (isRegister && existingUser.isPresent()) {
                return ResponseEntity.badRequest().body(GoogleLoginResponse.builder()
                        .message("Google account already exists. Please log in instead.")
                        .success(false)
                        .build());
            }

            if (!isRegister && existingUser.isEmpty()) {
                return ResponseEntity.badRequest().body(GoogleLoginResponse.builder()
                        .message("Google account not found. Please register first.")
                        .success(false)
                        .build());
            }

            User user;
            boolean isNewUser = false;

            if (existingUser.isPresent()) {
                user = existingUser.get();
                user.setGoogleId(googleUser.getSub());
                user.setLoginProvider("google");
                user.setLastLoginAt(LocalDateTime.now());
                log.info("Updating existing user: {}", user.getEmail());
            } else {
                user = User.builder()
                        .fullName(googleUser.getName())
                        .email(googleUser.getEmail())
                        .googleId(googleUser.getSub())
                        .avatar(googleUser.getPicture())
                        .loginProvider("google")
                        .role("USER")
                        .isActive(true)
                        .lastLoginAt(LocalDateTime.now())
                        .password(null)
                        .build();
                isNewUser = true;
                log.info("Creating new user from Google: {}", user.getEmail());
            }

            User savedUser = userRepository.save(user);
            String jwtToken = jwtTokenProvider.generateToken(savedUser.getId(), savedUser.getEmail());

            return ResponseEntity.ok(GoogleLoginResponse.builder()
                    .id(savedUser.getId())
                    .fullName(savedUser.getFullName())
                    .email(savedUser.getEmail())
                    .avatar(savedUser.getAvatar())
                    .jwtToken(jwtToken)
                    .message(isRegister ? "Google registration successful" : "Google login successful")
                    .success(true)
                    .isNewUser(isNewUser)
                    .build());

        } catch (Exception e) {
            log.error("Error during Google authentication", e);
            return ResponseEntity.badRequest().body(GoogleLoginResponse.builder()
                    .message("Google authentication failed: " + e.getMessage())
                    .success(false)
                    .build());
        }
    }

    private GoogleTokenInfo verifyGoogleToken(String token) {
        try {
            String url = "https://oauth2.googleapis.com/tokeninfo?id_token=" + token;

            HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
            connection.setRequestMethod("GET");
            connection.setConnectTimeout(5000);
            connection.setReadTimeout(5000);

            int responseCode = connection.getResponseCode();

            if (responseCode == 200) {
                BufferedReader reader = new BufferedReader(new InputStreamReader(connection.getInputStream()));
                StringBuilder response = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    response.append(line);
                }
                reader.close();

                GoogleTokenInfo tokenInfo = objectMapper.readValue(response.toString(), GoogleTokenInfo.class);

                if (googleClientId != null && !googleClientId.trim().isEmpty() && !googleClientId.equals(tokenInfo.getAud())) {
                    log.error("Security Alert: Token client ID mismatch! Expected: {}, Got: {}", googleClientId, tokenInfo.getAud());
                    return null;
                }

                log.info("Token verified successfully for user: {}", tokenInfo.getEmail());
                return tokenInfo;
            }

            log.warn("Failed to verify Google token. Response code: {}", responseCode);
            return null;
        } catch (Exception e) {
            log.error("Error verifying Google token", e);
            return null;
        }
    }
}