package com.example.backend.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;


@Entity
@Table(name = "chat_messages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
@JoinColumn(name = "room_id")
@JsonIgnoreProperties({
        "buyer",
        "seller",
        "listing"
})
private ChatRoom room;

@ManyToOne
@JoinColumn(name = "sender_id")
@JsonIgnoreProperties({
        "password",
        "createdAt",
        "updatedAt",
        "balance"
})
private User sender;

    @Column(columnDefinition = "TEXT")
    private String content;

    private Boolean isRead = false;

    private LocalDateTime createdAt = LocalDateTime.now();
}