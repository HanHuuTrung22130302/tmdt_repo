package com.example.backend.service;

import com.example.backend.entity.User;
import com.example.backend.repository.ListingReportRepository;
import com.example.backend.repository.ListingRepository;
import com.example.backend.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ListingRepository listingRepository;
    private final ListingReportRepository reportRepository;

    public Page<User> getUsers(String search, Pageable pageable) {
        if (search != null && !search.trim().isEmpty()) {
            return userRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search, pageable);
        }
        return userRepository.findAll(pageable);
    }

    @Transactional
    public User banUser(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setActive(false);
        return userRepository.save(user);
    }

    @Transactional
    public User unbanUser(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        user.setActive(true);
        return userRepository.save(user);
    }

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("pendingListings", listingRepository.countByStatus(com.example.backend.enums.ListingStatus.PENDING_APPROVAL));
        stats.put("activeListings", listingRepository.countByStatus(com.example.backend.enums.ListingStatus.APPROVED));
        stats.put("pendingReports", reportRepository.countByStatus(com.example.backend.enums.ReportStatus.PENDING));
        return stats;
    }
}
