package com.example.backend.service;

import com.example.backend.dto.LoginRequest;
import com.example.backend.dto.RegisterRequest;
import com.example.backend.dto.AuthResponse;
import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;
import com.example.backend.dto.UserUpdateRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import com.example.backend.config.JwtTokenProvider;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public ResponseEntity<?> registerUser(RegisterRequest request) {

       if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            System.out.println("Email already exists!");
            return ResponseEntity.badRequest().body(
                AuthResponse.builder()
                .email(request.getEmail())
                .message("Email already exists")
                .success(false)
                .build()
            );
        }

        try {
            String encodedPassword = passwordEncoder.encode(request.getPassword());
            System.out.println("Original password: " + request.getPassword());
            System.out.println("Encoded password: " + encodedPassword);

            User user = User.builder()
                    .fullName(request.getFullName())
                    .email(request.getEmail())
                    .password(encodedPassword)
                    .phone(request.getPhone())
                    .address(request.getAddress())
                    .avatar("https://api.dicebear.com/7.x/avataaars/svg?seed=" + request.getEmail())
                    .role("user")
                    .build();

            User savedUser = userRepository.save(user);
            System.out.println("User registered successfully! ID: " + savedUser.getId());

            return ResponseEntity.ok(new AuthResponse(
                    savedUser.getId(),
                    savedUser.getFullName(),
                    savedUser.getEmail(),
                    "Register success",
                    true,
                    savedUser.getPhone(),
                    savedUser.getAddress(),
                    savedUser.getAvatar(),
                    0.0,
                    savedUser.getRole(), 
                    null
            ));
        } catch (Exception e) {
            System.err.println("Register error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new AuthResponse(null, null, null, "Register failed: " + e.getMessage(), false, null, null, null, 0.0, null, null));
        }
    }

    public ResponseEntity<?> loginUser(LoginRequest request) {
        var userOpt = userRepository.findByEmail(request.getEmail());

        if (userOpt.isEmpty()) {
            return ResponseEntity.ok(
                AuthResponse.builder()
                    .email(request.getEmail())
                    .message("User not found")
                    .success(false)
                    .build()
            );
        }

        User user = userOpt.get();
        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPassword());

        if (!passwordMatches) {
            return ResponseEntity.ok(
                AuthResponse.builder()
                    .email(request.getEmail())
                    .message("Wrong password")
                    .success(false)
                    .build()
            );
        }

        String token = jwtTokenProvider.generateToken(user.getId(), user.getEmail());

        System.out.println("Login successful for user: " + user.getEmail());

        return ResponseEntity.ok(
            AuthResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .message("Login success")
                .success(true)
                .phone(user.getPhone())
                .address(user.getAddress())
                .avatar(user.getAvatar())
                .balance(user.getBalance())
                .role(user.getRole())
                .token(token) 
                .build()
        );
    }

   public ResponseEntity<?> getUserById(Long id) {
        var userOpt = userRepository.findById(id);

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("User not found");
        }

        User user = userOpt.get();
        System.out.println("User found! Email: " + user.getEmail() + ", Phone: " + user.getPhone());

        return ResponseEntity.ok(user);
    }

    public ResponseEntity<?> updateUser(Long id, UserUpdateRequest updateRequest) {

        var userOpt = userRepository.findById(id);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }

        try {
            User existingUser = userOpt.get();
            
            if (updateRequest.getFullName() != null && !updateRequest.getFullName().isBlank()) {
                existingUser.setFullName(updateRequest.getFullName());
            }
            if (updateRequest.getPhone() != null && !updateRequest.getPhone().isBlank()) {
                String phone = updateRequest.getPhone().trim();
                
                if (!phone.matches("^(0[3|5|7|8|9])+([0-9]{8})$")) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("Số điện thoại không hợp lệ! Vui lòng nhập số điện thoại Việt Nam 10 số (Bắt đầu bằng 03, 05, 07, 08, 09).");
                }
                existingUser.setPhone(phone);
            }
            if (updateRequest.getAddress() != null && !updateRequest.getAddress().isBlank()) {
                existingUser.setAddress(updateRequest.getAddress());
            }
            if (updateRequest.getAvatar() != null && !updateRequest.getAvatar().isBlank()) {
                existingUser.setAvatar(updateRequest.getAvatar());
            }
            
            existingUser.setUpdatedAt(java.time.LocalDateTime.now());

            User savedUser = userRepository.save(existingUser);

            return ResponseEntity.ok(savedUser);
            
        } catch (Exception e) {
            System.err.println("Update error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to update profile: " + e.getMessage());
        }
    }
}