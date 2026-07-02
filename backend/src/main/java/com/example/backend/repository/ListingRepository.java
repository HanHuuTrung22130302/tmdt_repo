package com.example.backend.repository;

import com.example.backend.entity.Listing;
import com.example.backend.enums.ListingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor; 

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface ListingRepository extends JpaRepository<Listing, Long>, JpaSpecificationExecutor<Listing> {

    Page<Listing> findByStatus(ListingStatus status, Pageable pageable);

    Page<Listing> findByTitleContainingIgnoreCase(String title, Pageable pageable);

    Optional<Listing> findByIdAndStatus(Long id, ListingStatus status);

    Page<Listing> findBySellerId(Long sellerId, Pageable pageable);

    @Query("SELECT DISTINCT l FROM Listing l LEFT JOIN FETCH l.brand LEFT JOIN FETCH l.category LEFT JOIN FETCH l.spec LEFT JOIN FETCH l.images WHERE l.id = :id")
    Optional<Listing> findByIdWithDetails(@Param("id") Long id);

    long countByStatus(ListingStatus status);

    @Query("SELECT COUNT(l) FROM Listing l WHERE l.status = :status AND l.isBoosted = :isBoosted AND l.createdAt > :createdAt")
    long countByStatusAndIsBoostedAndCreatedAtAfter(
            @Param("status") ListingStatus status,
            @Param("isBoosted") Boolean isBoosted,
            @Param("createdAt") java.time.LocalDateTime createdAt
    );
}
