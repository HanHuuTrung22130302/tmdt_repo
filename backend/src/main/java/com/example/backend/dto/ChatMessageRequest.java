package com.example.backend.dto;

import lombok.Data;

@Data
public class ChatMessageRequest {

    private Long roomId;

    private Long senderId;

    private String content;
}