package com.example.backend.dto;

import com.example.backend.entity.Listing;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ListingPageResponse {
    private List<Listing> content;
    private long totalElements;
    private int totalPages;
    private int page;
    private int size;
}
