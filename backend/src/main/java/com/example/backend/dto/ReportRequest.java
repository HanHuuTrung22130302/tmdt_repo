package com.example.backend.dto;

import lombok.Data;

@Data
public class ReportRequest {
    private Long listingId;
    private Long reporterId;
    private String reason;
    private String description;
}
