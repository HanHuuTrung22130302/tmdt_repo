package com.example.backend.service;

import com.example.backend.dto.OptionResponse;
import com.example.backend.repository.BrandRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BrandService {

    private final BrandRepository brandRepository;

    public List<OptionResponse> getActiveBrands() {
        return brandRepository.findByIsActiveTrueOrderByNameAsc()
                .stream()
                .map(brand -> new OptionResponse(
                        brand.getId(),
                        brand.getName()
                ))
                .toList();
    }
}