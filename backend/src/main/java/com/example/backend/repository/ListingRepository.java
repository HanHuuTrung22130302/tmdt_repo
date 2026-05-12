package com.example.backend.repository;

import com.example.backend.entity.Listing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ListingRepository extends JpaRepository<Listing, Long> {
    // Có thể thêm các hàm tìm kiếm sau, ví dụ: tìm theo brand, khoảng giá...
}