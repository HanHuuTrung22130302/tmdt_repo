package com.example.backend.controller;

import com.example.backend.service.GhnService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ghn")
@RequiredArgsConstructor
@CrossOrigin("*")
public class GhnController {

    private final GhnService ghnService;

    @GetMapping(value = "/provinces", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getProvinces() {
        return ResponseEntity.ok(ghnService.getProvinces());
    }

    @GetMapping(value = "/districts", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getDistricts(@RequestParam int provinceId) {
        return ResponseEntity.ok(ghnService.getDistricts(provinceId));
    }

    @GetMapping(value = "/wards", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> getWards(@RequestParam int districtId) {
        return ResponseEntity.ok(ghnService.getWards(districtId));
    }

    @GetMapping(value = "/fee", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<String> calculateFee(
            @RequestParam(required = false) Long listingId,
            @RequestParam int toDistrictId,
            @RequestParam String toWardCode
    ) {
        return ResponseEntity.ok(ghnService.calculateFee(listingId, toDistrictId, toWardCode));
    }
}

