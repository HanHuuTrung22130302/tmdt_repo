package com.example.backend.controller;

import com.example.backend.entity.BoostPackage;
import com.example.backend.repository.BoostPackageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/boost-packages")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class BoostPackageController {

    private final BoostPackageRepository boostPackageRepository;

    @GetMapping
    public ResponseEntity<List<BoostPackage>> getAllActivePackages() {
        return ResponseEntity.ok(boostPackageRepository.findByIsActiveTrue());
    }
}
