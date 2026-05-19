package com.example.backend.repository;

import com.example.backend.entity.Listing;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserListingRepository extends JpaRepository<Listing, Long> {

    // Lấy danh sách tin đăng của 1 user cụ thể kèm phân trang, tin mới nhất lên đầu
    Page<Listing> findBySellerIdOrderByCreatedAtDesc(Long sellerId, Pageable pageable);
}