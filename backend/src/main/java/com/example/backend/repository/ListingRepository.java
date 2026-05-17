package com.example.backend.repository;

import com.example.backend.entity.Listing;
import com.example.backend.enums.ListingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ListingRepository extends JpaRepository<Listing, Long> {

    Page<Listing> findByStatus(ListingStatus status, Pageable pageable);

    Optional<Listing> findByIdAndStatus(Long id, ListingStatus status);

    Page<Listing> findBySellerId(Long sellerId, Pageable pageable);
}
