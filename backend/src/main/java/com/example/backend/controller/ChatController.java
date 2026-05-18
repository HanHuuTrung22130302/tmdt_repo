package com.example.backend.controller;

import com.example.backend.dto.ChatMessageRequest;
import com.example.backend.entity.ChatMessage;
import com.example.backend.entity.ChatRoom;
import com.example.backend.entity.User;
import com.example.backend.repository.ChatMessageRepository;
import com.example.backend.repository.ChatRoomRepository;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import com.example.backend.dto.CreateRoomRequest;
import com.example.backend.entity.Listing;
import com.example.backend.repository.ListingRepository;

import java.util.Optional;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/chat")
@CrossOrigin("*")
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final ListingRepository listingRepository;

    private final ChatMessageRepository chatMessageRepository;
    private final ChatRoomRepository chatRoomRepository;
    private final UserRepository userRepository;

    @MessageMapping("/send")
    public void sendMessage(ChatMessageRequest request) {

        ChatRoom room =
                chatRoomRepository.findById(request.getRoomId()).orElseThrow();

        User sender =
                userRepository.findById(request.getSenderId()).orElseThrow();

        ChatMessage message = ChatMessage.builder()
                .room(room)
                .sender(sender)
                .content(request.getContent())
                .createdAt(LocalDateTime.now())
                .build();

        chatMessageRepository.save(message);

        messagingTemplate.convertAndSend(
                "/topic/chat/" + room.getId(),
                message
        );
    }

    @GetMapping("/{roomId}")
    public List<ChatMessage> getMessages(@PathVariable Long roomId) {

        return chatMessageRepository
                .findByRoomIdOrderByCreatedAtAsc(roomId);
    }
    @PostMapping("/room")
public ChatRoom createOrGetRoom(
        @RequestBody CreateRoomRequest request
) {

    Optional<ChatRoom> existingRoom =
            chatRoomRepository
                    .findByBuyerIdAndSellerIdAndListingId(
                            request.getBuyerId(),
                            request.getSellerId(),
                            request.getListingId()
                    );

    if (existingRoom.isPresent()) {

        return existingRoom.get();
    }

    User buyer =
            userRepository
                    .findById(request.getBuyerId())
                    .orElseThrow();

    User seller =
            userRepository
                    .findById(request.getSellerId())
                    .orElseThrow();

    Listing listing =
            listingRepository
                    .findById(request.getListingId())
                    .orElseThrow();

    ChatRoom room = ChatRoom.builder()
            .buyer(buyer)
            .seller(seller)
            .listing(listing)
            .build();

    return chatRoomRepository.save(room);
}
@GetMapping("/rooms/{userId}")
public List<ChatRoom> getUserRooms(
        @PathVariable Long userId
) {

    return chatRoomRepository
            .findByBuyerIdOrSellerId(
                    userId,
                    userId
            );
}
}