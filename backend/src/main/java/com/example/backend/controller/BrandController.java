package com.example.backend.controller;

import com.example.backend.dto.OptionResponse;
import com.example.backend.service.BrandService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/brands")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class BrandController {

    private final BrandService brandService;

    @GetMapping
    public List<OptionResponse> getBrands() {
        return brandService.getActiveBrands();
    }
}