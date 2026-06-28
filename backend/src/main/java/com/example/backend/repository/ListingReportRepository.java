package com.example.backend.repository;

import com.example.backend.entity.ListingReport;
import com.example.backend.enums.ReportStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ListingReportRepository extends JpaRepository<ListingReport, Long> {
    Page<ListingReport> findByStatus(ReportStatus status, Pageable pageable);

    long countByStatus(ReportStatus status);

    boolean existsByListingIdAndReporterId(Long listingId, Long reporterId);
}
