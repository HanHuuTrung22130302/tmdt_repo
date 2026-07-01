package com.example.backend.repository;

import com.example.backend.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {

    List<ChatMessage> findByRoomIdOrderByCreatedAtAsc(Long roomId);

    List<ChatMessage> findByRoomIdAndSenderIdNotAndIsRead(Long roomId, Long senderId, Boolean isRead);

    long countByRoomIdAndSenderIdNotAndIsRead(Long roomId, Long senderId, Boolean isRead);
}