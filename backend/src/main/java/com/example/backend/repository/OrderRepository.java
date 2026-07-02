package com.example.backend.repository;

import com.example.backend.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.example.backend.enums.OrderStatus;
import java.util.List;

public interface OrderRepository
        extends JpaRepository<Order, Long> {

    Page<Order> findByBuyerId(Long buyerId, Pageable pageable);

    Page<Order> findByBuyerIdAndStatus(Long buyerId, OrderStatus status, Pageable pageable);

    Page<Order> findBySellerId(Long sellerId, Pageable pageable);

    Page<Order> findBySellerIdAndStatus(Long sellerId, OrderStatus status, Pageable pageable);

    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    java.util.Optional<Order> findByShippingCodeToHub(String shippingCodeToHub);

    java.util.Optional<Order> findByShippingCodeToBuyer(String shippingCodeToBuyer);

    java.util.Optional<Order> findByShippingCodeReturnToSeller(String shippingCodeReturnToSeller);
}