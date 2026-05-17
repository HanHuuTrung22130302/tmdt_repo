package com.example.backend.service;

import com.example.backend.dto.ReportResponse;
import com.example.backend.entity.Listing;
import com.example.backend.entity.ListingReport;
import com.example.backend.entity.User;
import com.example.backend.enums.ListingStatus;
import com.example.backend.enums.ReportStatus;
import com.example.backend.repository.ListingReportRepository;
import com.example.backend.repository.ListingRepository;
import com.example.backend.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final ListingReportRepository reportRepository;
    private final UserRepository userRepository;
    private final ListingRepository listingRepository;

    @Transactional
    public Page<ReportResponse> getPendingReports(Pageable pageable) {
        return reportRepository.findByStatus(ReportStatus.PENDING, pageable)
                .map(ReportResponse::fromEntity);
    }

    @Transactional
    public void resolveReport(Long reportId, Long adminId) {
        ListingReport report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy báo cáo"));

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy admin"));

        report.setStatus(ReportStatus.RESOLVED);
        report.setReviewedBy(admin);
        report.setReviewedAt(LocalDateTime.now());

        // Nếu báo cáo được xác nhận là đúng (RESOLVED), gỡ bỏ tin đăng (chuyển sang REJECTED)
        Listing listing = report.getListing();
        listing.setStatus(ListingStatus.REJECTED);
        listing.setRejectionReason("Tin đăng bị xóa do vi phạm quy định (Dựa trên báo cáo #" + reportId + ")");
        
        listingRepository.save(listing);
        reportRepository.save(report);
    }

    @Transactional
    public void dismissReport(Long reportId, Long adminId) {
        ListingReport report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy báo cáo"));

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy admin"));

        // Nếu báo cáo là sai, bỏ qua báo cáo (REJECTED report)
        report.setStatus(ReportStatus.REJECTED);
        report.setReviewedBy(admin);
        report.setReviewedAt(LocalDateTime.now());

        reportRepository.save(report);
    }
}
