package com.example.backend.repository;

import com.example.backend.entity.ChatRoom;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChatRoomRepository
        extends JpaRepository<ChatRoom, Long> {

    Optional<ChatRoom> findByBuyerIdAndSellerIdAndListingId(
            Long buyerId,
            Long sellerId,
            Long listingId
    );
    List<ChatRoom> findByBuyerIdOrSellerId(
        Long buyerId,
        Long sellerId
);
}