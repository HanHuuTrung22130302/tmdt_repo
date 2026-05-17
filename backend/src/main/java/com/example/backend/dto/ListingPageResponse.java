package com.example.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ListingPageResponse {
    private List<ListingResponse> content;
    private long totalElements;
    private int totalPages;
    private int page;
    private int size;
}
