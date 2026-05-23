package com.example.backend.repository;

import com.example.backend.entity.Listing;
import com.example.backend.enums.ListingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor; 

import java.util.Optional;

public interface ListingRepository extends JpaRepository<Listing, Long>, JpaSpecificationExecutor<Listing> {

    Page<Listing> findByStatus(ListingStatus status, Pageable pageable);

    Optional<Listing> findByIdAndStatus(Long id, ListingStatus status);

    Page<Listing> findBySellerId(Long sellerId, Pageable pageable);

    long countByStatus(ListingStatus status);
}