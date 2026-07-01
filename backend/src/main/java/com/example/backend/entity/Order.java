package com.example.backend.entity;

import com.example.backend.enums.OrderStatus;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "buyer_id")
    @JsonIgnoreProperties({
            "password",
            "updatedAt",
            "createdAt"
    })
    private User buyer;

    @ManyToOne
    @JoinColumn(name = "seller_id")
    @JsonIgnoreProperties({
            "password",
            "updatedAt",
            "createdAt"
    })
    private User seller;

    @ManyToOne
    @JoinColumn(name = "listing_id")
    @JsonIgnoreProperties({
            "seller",
            "images",
            "boosts",
            "reports",
            "spec",
            "orders"
    })
    private Listing listing;


    private BigDecimal amount;

    private String paymentMethod;

    private String receiverName;

    private String receiverPhone;

    private String shippingAddress;

    private Integer toDistrictId;

    private String toWardCode;

    private String note;

    private String shippingCarrier;

    private String shippingCode;

    private BigDecimal shippingFee;

    @Enumerated(EnumType.STRING)
    @Column(name = "hub_code")
    private com.example.backend.enums.AppHub hubCode;

    @Column(name = "shipping_code_to_hub", length = 50)
    private String shippingCodeToHub;

    @Column(name = "shipping_code_to_buyer", length = 50)
    private String shippingCodeToBuyer;

    @Column(name = "shipping_fee_to_hub", precision = 15, scale = 2)
    private BigDecimal shippingFeeToHub;

    @Column(name = "shipping_fee_to_buyer", precision = 15, scale = 2)
    private BigDecimal shippingFeeToBuyer;

    @Column(name = "verification_report", columnDefinition = "TEXT")
    private String verificationReport;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "shipping_code_return_to_seller", length = 50)
    private String shippingCodeReturnToSeller;

    @Column(name = "shipping_fee_return_to_seller", precision = 15, scale = 2)
    private BigDecimal shippingFeeReturnToSeller;

    @Column(name = "return_verification_report", columnDefinition = "TEXT")
    private String returnVerificationReport;

    @Column(name = "returned_at")
    private LocalDateTime returnedAt;

    @Column(name = "delivered_at_buyer_at")
    private LocalDateTime deliveredAtBuyerAt;

    @ManyToOne

    @JoinColumn(name = "voucher_id")
    private Voucher voucher;

    private BigDecimal discountAmount;

    @Enumerated(EnumType.STRING)
    private OrderStatus status;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}