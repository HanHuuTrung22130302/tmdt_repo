package com.example.backend.repository;

import com.example.backend.entity.BoostPackage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BoostPackageRepository extends JpaRepository<BoostPackage, Long> {
    List<BoostPackage> findByIsActiveTrue();
}
