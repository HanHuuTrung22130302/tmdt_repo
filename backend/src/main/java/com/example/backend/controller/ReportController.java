package com.example.backend.controller;

import com.example.backend.dto.ReportRequest;
import com.example.backend.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @PostMapping
    public ResponseEntity<String> createReport(@RequestBody ReportRequest request) {
        reportService.createReport(request);
        return ResponseEntity.ok("Báo cáo của bạn đã được gửi thành công");
    }
}
