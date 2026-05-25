package com.example.backend.controller;

import com.example.backend.entity.*;
import com.example.backend.enums.OrderStatus;
import com.example.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import com.example.backend.service.PaymentService;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin("*")
public class OrderController {

    private final OrderRepository orderRepository;

    private final UserRepository userRepository;

    private final ListingRepository listingRepository;

    private final PaymentService paymentService;

    @PostMapping("/create")
    public Object createOrder(
            @RequestBody Map<String, String> body
    ) throws Exception {

        Long buyerId =
                Long.parseLong(body.get("buyerId"));

        Long listingId =
                Long.parseLong(body.get("listingId"));

        User buyer =
                userRepository.findById(buyerId)
                        .orElseThrow();

        Listing listing =
                listingRepository.findById(listingId)
                        .orElseThrow();

        Order order = Order.builder()
                .buyer(buyer)
                .seller(listing.getSeller())
                .listing(listing)
                .amount(listing.getPrice())
                .receiverName(body.get("receiverName"))
                .receiverPhone(body.get("receiverPhone"))
                .shippingAddress(body.get("shippingAddress"))
                .note(body.get("note"))
                .paymentMethod(body.get("paymentMethod"))
                .status(OrderStatus.PENDING_PAYMENT)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        orderRepository.save(order);

        if (
                "VNPAY".equals(
                        body.get("paymentMethod")
                )
        ) {

            String paymentUrl =
                    paymentService.createVNPayUrl(order);

            return Map.of(
                    "paymentUrl",
                    paymentUrl
            );
        }

        return order;
    }
    @GetMapping("/buyer/{buyerId}")
public List<Order> getBuyerOrders(

        @PathVariable Long buyerId

) {

    return orderRepository
            .findByBuyerId(buyerId);
}

@GetMapping("/seller/{sellerId}")
public List<Order> getSellerOrders(

        @PathVariable Long sellerId

) {

    return orderRepository
            .findBySellerId(sellerId);
}
@PostMapping("/shipping/{orderId}")
public String shipping(

        @PathVariable Long orderId

) {

    Order order =
            orderRepository
                    .findById(orderId)
                    .orElseThrow();

    order.setStatus(
            OrderStatus.SHIPPING
    );

    order.setUpdatedAt(
            LocalDateTime.now()
    );

    orderRepository.save(order);

    return "Đang giao hàng";
}
@PostMapping("/confirm/{orderId}")
public String confirmReceived(

        @PathVariable Long orderId

) {

    Order order =
            orderRepository
                    .findById(orderId)
                    .orElseThrow();

    User seller =
            order.getSeller();

    seller.setBalance(

            seller.getBalance()
                    + order.getAmount()
                    .doubleValue()
    );

    userRepository.save(seller);

    order.setStatus(
            OrderStatus.COMPLETED
    );

    order.setUpdatedAt(
            LocalDateTime.now()
    );

    orderRepository.save(order);

    return "Đã chuyển tiền cho seller";
}
}