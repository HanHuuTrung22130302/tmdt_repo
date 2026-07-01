package com.example.backend.enums;

public enum OrderStatus {

    PENDING_PAYMENT,

    PAID_HOLDING,

    PENDING_HUB_ASSIGNMENT,

    SHIPPING_TO_HUB,

    RECEIVED_AT_HUB,

    REJECTED_AT_HUB,

    SHIPPING,

    COMPLETED,

    CANCELLED

}