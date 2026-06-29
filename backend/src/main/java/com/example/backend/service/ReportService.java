package com.example.backend.service;

import com.example.backend.dto.ReportRequest;
import com.example.backend.dto.ReportResponse;
import com.example.backend.entity.Listing;
import com.example.backend.entity.ListingReport;
import com.example.backend.entity.User;
import com.example.backend.enums.ListingStatus;
import com.example.backend.enums.ReportStatus;
import com.example.backend.repository.ListingReportRepository;
import com.example.backend.repository.ListingRepository;
import com.example.backend.repository.NotificationRepository;
import com.example.backend.repository.UserRepository;
import com.example.backend.entity.Notification;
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
    private final NotificationRepository notificationRepository;

    @Transactional
    public void createReport(ReportRequest request) {
        Listing listing = listingRepository.findById(request.getListingId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        User reporter = userRepository.findById(request.getReporterId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        if (reportRepository.existsByListingIdAndReporterId(listing.getId(), reporter.getId())) {
            throw new RuntimeException("Bạn đã báo cáo bài viết này rồi");
        }

        ListingReport report = new ListingReport();
        report.setListing(listing);
        report.setReporter(reporter);
        report.setReason(request.getReason());
        report.setDescription(request.getDescription());
        report.setStatus(ReportStatus.PENDING);

        reportRepository.save(report);
    }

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
        
        Notification notification = Notification.builder()
                .user(listing.getSeller())
                .message("Tin đăng '" + listing.getTitle() + "' của bạn đã bị gỡ bỏ do vi phạm quy định (dựa trên báo cáo từ người dùng).")
                .type("DANGER")
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        
        notificationRepository.save(notification);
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

    @Transactional
    public void warnUser(Long reportId, Long adminId) {
        ListingReport report = reportRepository.findById(reportId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy báo cáo"));

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy admin"));

        report.setStatus(ReportStatus.RESOLVED);
        report.setReviewedBy(admin);
        report.setReviewedAt(LocalDateTime.now());

        Listing listing = report.getListing();

        Notification notification = Notification.builder()
                .user(listing.getSeller())
                .message("CẢNH CÁO: Bài viết '" + listing.getTitle() + "' của bạn đã bị báo cáo vì lý do: " + report.getReason() + ". Vui lòng chỉnh sửa nội dung cho phù hợp với quy định.")
                .type("WARNING")
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();
        
        notificationRepository.save(notification);
        reportRepository.save(report);
    }
}
