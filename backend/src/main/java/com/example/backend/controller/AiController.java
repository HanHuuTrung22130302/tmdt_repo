package com.example.backend.controller;

import com.example.backend.dto.ListingResponse;
import com.example.backend.service.AiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    @GetMapping("/listings/{id}/similar")
    public ResponseEntity<List<ListingResponse>> getSimilarListings(@PathVariable Long id) {
        return ResponseEntity.ok(aiService.getSimilarListings(id));
    }

    @PostMapping("/chat")
    public ResponseEntity<AiService.ChatResponse> chatWithBot(@RequestBody Map<String, String> payload) {
        String message = payload.get("message");
        if (message == null || message.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(aiService.chatWithBot(message));
    }

    /**
     * POST /api/ai/price-suggest
     * Nhận thông tin sản phẩm + % độ mới, trả về giá gợi ý từ AI.
     * Body: { brand, category, cpu, ram, storage, conditionPercent }
     */
    @PostMapping("/price-suggest")
    public ResponseEntity<AiService.PriceSuggestResponse> suggestPrice(
            @RequestBody AiService.PriceSuggestRequest request) {
        if (request == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(aiService.suggestPrice(request));
    }
}

