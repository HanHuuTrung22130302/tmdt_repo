package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "chat_rooms")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({
    "hibernateLazyInitializer",
    "handler"
})
public class ChatRoom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // người mua
    @ManyToOne
    @JoinColumn(name = "buyer_id")
    private User buyer;

    // người bán
    @ManyToOne
    @JoinColumn(name = "seller_id")
    private User seller;

    @ManyToOne
@JoinColumn(name = "listing_id")
@JsonIgnoreProperties({
        "seller",
        "images",
        "spec",
        "boosts",
        "reports"
})
private Listing listing;

    private LocalDateTime createdAt = LocalDateTime.now();
}