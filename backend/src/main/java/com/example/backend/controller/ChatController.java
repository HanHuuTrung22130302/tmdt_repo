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
    public List<java.util.Map<String, Object>> getUserRooms(
            @PathVariable Long userId
    ) {
        List<ChatRoom> rooms = chatRoomRepository.findByBuyerIdOrSellerId(userId, userId);
        List<java.util.Map<String, Object>> result = new java.util.ArrayList<>();
        
        for (ChatRoom room : rooms) {
            java.util.Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", room.getId());
            map.put("buyer", room.getBuyer());
            map.put("seller", room.getSeller());
            map.put("listing", room.getListing());
            map.put("createdAt", room.getCreatedAt());
            
            // Calculate unread messages in this room for this user
            long unread = chatMessageRepository.countByRoomIdAndSenderIdNotAndIsRead(room.getId(), userId, false);
            map.put("unreadCount", unread);
            
            // Get last message in this room
            List<ChatMessage> msgs = chatMessageRepository.findByRoomIdOrderByCreatedAtAsc(room.getId());
            if (!msgs.isEmpty()) {
                ChatMessage last = msgs.get(msgs.size() - 1);
                map.put("lastMessage", last.getContent());
                map.put("lastMessageTime", last.getCreatedAt());
            } else {
                map.put("lastMessage", "Chưa có tin nhắn");
                map.put("lastMessageTime", room.getCreatedAt());
            }
            
            result.add(map);
        }
        return result;
    }

    @PostMapping("/{roomId}/read")
    public void markRoomAsRead(
            @PathVariable Long roomId,
            @RequestParam Long userId
    ) {
        List<ChatMessage> unreadMessages = chatMessageRepository.findByRoomIdAndSenderIdNotAndIsRead(roomId, userId, false);
        for (ChatMessage msg : unreadMessages) {
            msg.setIsRead(true);
        }
        chatMessageRepository.saveAll(unreadMessages);
    }

    @GetMapping("/unread-count/{userId}")
    public long getUnreadCount(
            @PathVariable Long userId
    ) {
        List<ChatRoom> rooms = chatRoomRepository.findByBuyerIdOrSellerId(userId, userId);
        long count = 0;
        for (ChatRoom room : rooms) {
            count += chatMessageRepository.countByRoomIdAndSenderIdNotAndIsRead(room.getId(), userId, false);
        }
        return count;
    }
}