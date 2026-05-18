package com.example.backend.dto;

import lombok.Data;

@Data
public class CreateRoomRequest {

    private Long buyerId;

    private Long sellerId;

    private Long listingId;
}