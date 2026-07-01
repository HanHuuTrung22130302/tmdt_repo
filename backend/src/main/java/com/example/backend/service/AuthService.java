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
import com.example.backend.dto.ForgotPasswordRequest;
import com.example.backend.dto.ResetPasswordRequest;
import com.example.backend.dto.VerifyOtpRequest;
import com.example.backend.dto.ChangePasswordRequest;
import com.example.backend.config.JwtTokenProvider;
import org.springframework.stereotype.Service;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import jakarta.mail.internet.MimeMessage;
import java.util.Random;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final JavaMailSender mailSender;

    public ResponseEntity<?> registerUser(RegisterRequest request) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            System.out.println("Email already exists!");
            return ResponseEntity.badRequest().body(
                    AuthResponse.builder()
                            .email(request.getEmail())
                            .message("Email already exists")
                            .success(false)
                            .build());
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
                    null));
        } catch (Exception e) {
            System.err.println("Register error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new AuthResponse(null, null, null, "Register failed: " + e.getMessage(), false, null, null,
                            null, 0.0, null, null));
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
                            .build());
        }

        User user = userOpt.get();
        boolean passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPassword());

        if (!passwordMatches) {
            return ResponseEntity.ok(
                    AuthResponse.builder()
                            .email(request.getEmail())
                            .message("Wrong password")
                            .success(false)
                            .build());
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
                        .build());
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

    public ResponseEntity<?> forgotPassword(ForgotPasswordRequest request) {
        var userOpt = userRepository.findByEmail(request.getEmail());

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(java.util.Map.of(
                    "success", false,
                    "message", "Không tìm thấy tài khoản với email này"));
        }

        User user = userOpt.get();

        // Sinh OTP ngẫu nhiên 6 chữ số
        String otp = String.format("%06d", new Random().nextInt(1000000));
        user.setResetOtp(otp);
        user.setResetOtpExpiresAt(LocalDateTime.now().plusMinutes(5));
        userRepository.save(user);

        boolean emailSent = false;
        String errorMessage = "";

        // Gửi email HTML chuyên nghiệp
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "utf-8");

            helper.setTo(user.getEmail());
            helper.setSubject("Mã OTP Khôi Phục Mật Khẩu");

            String htmlContent = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e1e1; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05);\">"
                    + "<div style=\"background: linear-gradient(135deg, #2563eb, #7c3aed); padding: 25px; border-radius: 12px 12px 0 0; text-align: center; color: white;\">"
                    + "  <h2 style=\"margin: 0; font-size: 24px; letter-spacing: 1px;\">LAPTOP MARKETPLACE</h2>"
                    + "</div>"
                    + "<div style=\"padding: 30px; background-color: #ffffff;\">"
                    + "  <p style=\"font-size: 16px; color: #333333; margin-bottom: 20px;\">Xin chào <strong>"
                    + user.getFullName() + "</strong>,</p>"
                    + "  <p style=\"font-size: 15px; color: #555555; line-height: 1.6; margin-bottom: 25px;\">Chúng tôi nhận được yêu cầu thiết lập lại mật khẩu cho tài khoản của bạn. Vui lòng sử dụng mã OTP bên dưới để tiếp tục:</p>"
                    + "  <div style=\"text-align: center; margin: 30px 0;\">"
                    + "    <span style=\"display: inline-block; font-family: 'Courier New', monospace; font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #2563eb; background-color: #f3f4f6; padding: 18px 35px; border-radius: 16px; border: 2px dashed #2563eb; box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);\">"
                    + otp + "</span>"
                    + "  </div>"
                    + "  <p style=\"font-size: 14px; color: #ef4444; font-weight: bold; margin-bottom: 10px;\">* Mã OTP này chỉ có hiệu lực trong vòng 5 phút.</p>"
                    + "  <p style=\"font-size: 14px; color: #777777; line-height: 1.6;\">Nếu bạn không gửi yêu cầu này, vui lòng bỏ qua email để bảo mật tài khoản.</p>"
                    + "</div>"
                    + "<div style=\"text-align: center; padding: 20px; font-size: 12px; color: #999999; border-top: 1px solid #f3f4f6;\">"
                    + "  Đây là email gửi tự động. Vui lòng không trả lời thư này."
                    + "</div>"
                    + "</div>";

            helper.setText(htmlContent, true);
            mailSender.send(mimeMessage);
            emailSent = true;
        } catch (Exception e) {
            System.err.println("Lỗi gửi email OTP: " + e.getMessage());
            errorMessage = e.getMessage();
        }

        if (emailSent) {
            return ResponseEntity.ok(java.util.Map.of(
                    "success", true,
                    "otpSimulate", otp,
                    "message", "Mã OTP khôi phục mật khẩu đã được gửi đến email của bạn. Vui lòng kiểm tra hộp thư!"));
        } else {
            return ResponseEntity.ok(java.util.Map.of(
                    "success", true,
                    "otpSimulate", otp,
                    "message", "Không thể gửi mail thực tế (Chi tiết: " + errorMessage
                            + ")"));
        }
    }

    public ResponseEntity<?> verifyOtp(VerifyOtpRequest request) {
        var userOpt = userRepository.findByEmail(request.getEmail());

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(java.util.Map.of(
                    "success", false,
                    "message", "Không tìm thấy tài khoản với email này"));
        }

        User user = userOpt.get();

        if (user.getResetOtp() == null || !user.getResetOtp().equals(request.getOtp())) {
            return ResponseEntity.badRequest().body(java.util.Map.of(
                    "success", false,
                    "message", "Mã OTP không chính xác!"));
        }

        if (user.getResetOtpExpiresAt() == null || user.getResetOtpExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body(java.util.Map.of(
                    "success", false,
                    "message", "Mã OTP đã hết hiệu lực!"));
        }

        return ResponseEntity.ok(java.util.Map.of(
                "success", true,
                "message", "Xác thực OTP thành công!"));
    }

    public ResponseEntity<?> resetPassword(ResetPasswordRequest request) {
        var userOpt = userRepository.findByEmail(request.getEmail());

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(java.util.Map.of(
                    "success", false,
                    "message", "Không tìm thấy tài khoản với email này"));
        }

        User user = userOpt.get();

        if (user.getResetOtp() == null || !user.getResetOtp().equals(request.getOtp())) {
            return ResponseEntity.badRequest().body(java.util.Map.of(
                    "success", false,
                    "message", "Mã OTP không chính xác!"));
        }

        if (user.getResetOtpExpiresAt() == null || user.getResetOtpExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body(java.util.Map.of(
                    "success", false,
                    "message", "Mã OTP đã hết hiệu lực!"));
        }

        try {
            // Cập nhật mật khẩu mới
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            // Xóa thông tin OTP
            user.setResetOtp(null);
            user.setResetOtpExpiresAt(null);
            userRepository.save(user);

            return ResponseEntity.ok(java.util.Map.of(
                    "success", true,
                    "message", "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(java.util.Map.of(
                    "success", false,
                    "message", "Lỗi trong quá trình đổi mật khẩu: " + e.getMessage()));
        }
    }

    public ResponseEntity<?> changePassword(Long id, ChangePasswordRequest request) {
        var userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(java.util.Map.of(
                    "success", false,
                    "message", "Không tìm thấy người dùng!"));
        }

        User user = userOpt.get();
        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            return ResponseEntity.badRequest().body(java.util.Map.of(
                    "success", false,
                    "message", "Mật khẩu cũ không chính xác!"));
        }

        try {
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
            userRepository.save(user);
            return ResponseEntity.ok(java.util.Map.of(
                    "success", true,
                    "message", "Đổi mật khẩu thành công!"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(java.util.Map.of(
                    "success", false,
                    "message", "Lỗi khi đổi mật khẩu: " + e.getMessage()));
        }
    }
}