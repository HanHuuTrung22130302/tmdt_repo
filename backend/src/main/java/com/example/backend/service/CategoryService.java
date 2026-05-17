package com.example.backend.service;

import com.example.backend.dto.OptionResponse;
import com.example.backend.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public List<OptionResponse> getActiveCategories() {
        return categoryRepository.findByIsActiveTrueOrderByNameAsc()
                .stream()
                .map(category -> new OptionResponse(
                        category.getId(),
                        category.getName()
                ))
                .toList();
    }
}