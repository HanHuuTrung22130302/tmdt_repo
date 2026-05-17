package com.example.backend.repository;

import com.example.backend.entity.ListingSpec;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ListingSpecRepository extends JpaRepository<ListingSpec, Long> {
}