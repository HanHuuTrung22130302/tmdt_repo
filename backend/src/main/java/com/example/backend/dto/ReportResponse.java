package com.example.backend.dto;

import com.example.backend.entity.ListingReport;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ReportResponse {
    private Long id;
    private Long listingId;
    private String listingTitle;
    private String reason;
    private String description;
    private String status;
    private LocalDateTime createdAt;

    public static ReportResponse fromEntity(ListingReport report) {
        return ReportResponse.builder()
                .id(report.getId())
                .listingId(report.getListing().getId())
                .listingTitle(report.getListing().getTitle())
                .reason(report.getReason())
                .description(report.getDescription())
                .status(report.getStatus().name())
                .createdAt(report.getCreatedAt())
                .build();
    }
}
