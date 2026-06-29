package com.example.backend.repository;

import com.example.backend.entity.BoostPackage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BoostPackageRepository extends JpaRepository<BoostPackage, Long> {
    Optional<BoostPackage> findByCode(String code);
}
