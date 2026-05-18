package com.example.backend.service;

import com.example.backend.dto.LoginRequest;
import com.example.backend.dto.RegisterRequest;
import com.example.backend.dto.AuthResponse;
import com.example.backend.entity.User;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public ResponseEntity<?> registerUser(RegisterRequest request) {
        System.out.println("=== REGISTER REQUEST ===");
        System.out.println("Email: " + request.getEmail());
        System.out.println("FullName: " + request.getFullName());

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            System.out.println("Email already exists!");
            return ResponseEntity.badRequest().body(new AuthResponse(
                    null,
                    null,
                    request.getEmail(),
                    "Email already exists",
                    false
            ));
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
                    true
            ));
        } catch (Exception e) {
            System.err.println("Register error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new AuthResponse(null, null, null, "Register failed: " + e.getMessage(), false));
        }
    }

    public ResponseEntity<?> loginUser(LoginRequest request) {
        System.out.println("=== LOGIN REQUEST ===");
        System.out.println("Email: " + request.getEmail());
        System.out.println("Password: " + request.getPassword());

        var userOpt = userRepository.findByEmail(request.getEmail());

        if (userOpt.isEmpty()) {
            System.out.println("User not found with email: " + request.getEmail());
            return ResponseEntity.badRequest().body(new AuthResponse(
                    null,
                    null,
                    request.getEmail(),
                    "User not found",
                    false
            ));
        }

        User user = userOpt.get();
        System.out.println("User found! ID: " + user.getId() + ", Email: " + user.getEmail());
        System.out.println("Stored password hash: " + user.getPassword());

        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPassword());
        System.out.println("Password matches: " + passwordMatches);

        if (!passwordMatches) {
            System.out.println("Wrong password for user: " + user.getEmail());
            return ResponseEntity.badRequest().body(new AuthResponse(
                    null,
                    null,
                    request.getEmail(),
                    "Wrong password",
                    false
            ));
        }

        System.out.println("Login successful for user: " + user.getEmail());

        return ResponseEntity.ok(new AuthResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                "Login success",
                true
        ));
    }

    // Keep old methods for backwards compatibility if needed
    public String register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return "Email already exists";
        }

        User user = User.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .address(request.getAddress())
                .avatar("https://api.dicebear.com/7.x/avataaars/svg?seed=" + request.getEmail())
                .role("user")
                .build();

        userRepository.save(user);
        return "Register success";
    }

    public String login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElse(null);

        if (user == null) {
            return "User not found";
        }

        boolean matches = passwordEncoder.matches(
                request.getPassword(),
                user.getPassword()
        );

        if (!matches) {
            return "Wrong password";
        }

        return user.getId().toString();
    }

   public ResponseEntity<?> getUserById(Long id) {
        var userOpt = userRepository.findById(id);

        if (userOpt.isEmpty()) {
            // Nếu không tìm thấy user, trả về thông báo lỗi dạng String hoặc Object tùy bạn
            return ResponseEntity.badRequest().body("User not found");
        }

        User user = userOpt.get();
        System.out.println("User found! Email: " + user.getEmail() + ", Phone: " + user.getPhone());

        return ResponseEntity.ok(user);
    }

    public ResponseEntity<?> updateUser(Long id, com.example.backend.dto.UserUpdateRequest updateRequest) {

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