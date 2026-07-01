package com.example.backend.repository;

import com.example.backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository
        extends JpaRepository<Order, Long> {

    List<Order> findByBuyerId(Long buyerId);

    List<Order> findBySellerId(Long sellerId);

    java.util.Optional<Order> findByShippingCodeToHub(String shippingCodeToHub);

    java.util.Optional<Order> findByShippingCodeToBuyer(String shippingCodeToBuyer);

    java.util.Optional<Order> findByShippingCodeReturnToSeller(String shippingCodeReturnToSeller);
}