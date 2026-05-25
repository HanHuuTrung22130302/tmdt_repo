package com.example.backend.controller;

import com.example.backend.config.VNPAYConfig;
import com.example.backend.entity.Listing;
import com.example.backend.entity.Order;
import com.example.backend.entity.Payment;
import com.example.backend.entity.User;
import com.example.backend.enums.OrderStatus;
import com.example.backend.repository.ListingRepository;
import com.example.backend.repository.OrderRepository;
import com.example.backend.repository.PaymentRepository;
import com.example.backend.repository.UserRepository;

import jakarta.servlet.http.HttpServletRequest;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
@CrossOrigin("*")
public class PaymentController {

    private final OrderRepository orderRepository;

    private final ListingRepository listingRepository;

    private final UserRepository userRepository;

    private final PaymentRepository paymentRepository;

    private final VNPAYConfig vnpayConfig;

    @PostMapping("/create")
    public String createPayment(

            @RequestParam Long buyerId,

            @RequestParam Long listingId,

            HttpServletRequest request

    ) throws Exception {

        User buyer =
                userRepository
                        .findById(buyerId)
                        .orElseThrow();

        Listing listing =
                listingRepository
                        .findById(listingId)
                        .orElseThrow();

        User seller =
                listing.getSeller();

        Order order = Order.builder()
                .buyer(buyer)
                .seller(seller)
                .listing(listing)
                .amount(listing.getPrice())
                .status(OrderStatus.PENDING_PAYMENT)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        orderRepository.save(order);

        String vnp_TxnRef =
                String.valueOf(order.getId());

        String vnp_IpAddr =
                request.getRemoteAddr();

        long amount =
                listing.getPrice()
                        .multiply(BigDecimal.valueOf(100))
                        .longValue();

        Map<String, String> vnp_Params =
                new HashMap<>();

        vnp_Params.put("vnp_Version", "2.1.0");

        vnp_Params.put("vnp_Command", "pay");

        vnp_Params.put(
                "vnp_TmnCode",
                vnpayConfig.getTmnCode()
        );

        vnp_Params.put(
                "vnp_Amount",
                String.valueOf(amount)
        );

        vnp_Params.put("vnp_CurrCode", "VND");

        vnp_Params.put("vnp_TxnRef", vnp_TxnRef);

        vnp_Params.put(
                "vnp_OrderInfo",
                "Thanh toan don hang"
        );

        vnp_Params.put("vnp_OrderType", "other");

        vnp_Params.put("vnp_Locale", "vn");

        vnp_Params.put(
                "vnp_ReturnUrl",
                vnpayConfig.getReturnUrl()
        );

        vnp_Params.put(
                "vnp_IpAddr",
                vnp_IpAddr
        );

        DateTimeFormatter formatter =
                DateTimeFormatter.ofPattern(
                        "yyyyMMddHHmmss"
                );

        String vnp_CreateDate =
                formatter.format(
                        LocalDateTime.now()
                );

        vnp_Params.put(
                "vnp_CreateDate",
                vnp_CreateDate
        );

        List<String> fieldNames =
                new ArrayList<>(vnp_Params.keySet());

        Collections.sort(fieldNames);

        StringBuilder hashData =
                new StringBuilder();

        StringBuilder query =
                new StringBuilder();

        Iterator<String> itr =
                fieldNames.iterator();

        while (itr.hasNext()) {

            String fieldName =
                    itr.next();

            String fieldValue =
                    vnp_Params.get(fieldName);

            if (
                    fieldValue != null &&
                    fieldValue.length() > 0
            ) {

                hashData.append(fieldName);

                hashData.append('=');

                hashData.append(
                        URLEncoder.encode(
                                fieldValue,
                                StandardCharsets.US_ASCII
                        )
                );

                query.append(
                        URLEncoder.encode(
                                fieldName,
                                StandardCharsets.US_ASCII
                        )
                );

                query.append('=');

                query.append(
                        URLEncoder.encode(
                                fieldValue,
                                StandardCharsets.US_ASCII
                        )
                );

                if (itr.hasNext()) {

                    query.append('&');

                    hashData.append('&');
                }
            }
        }

        String secureHash =
                vnpayConfig.hmacSHA512(
                        vnpayConfig.getSecretKey(),
                        hashData.toString()
                );

        query.append("&vnp_SecureHash=")
                .append(secureHash);

        return vnpayConfig.getPayUrl()
                + "?"
                + query;
    }

    @GetMapping("/vnpay-return")
public void paymentReturn(

        @RequestParam Map<String, String> params,

        jakarta.servlet.http.HttpServletResponse response

) throws Exception {

    String responseCode =
            params.get("vnp_ResponseCode");

    String txnRef =
            params.get("vnp_TxnRef");

    Order order =
            orderRepository
                    .findById(
                            Long.parseLong(txnRef)
                    )
                    .orElseThrow();

    if ("00".equals(responseCode)) {

        order.setStatus(
                OrderStatus.PAID_HOLDING
        );

        order.setUpdatedAt(
                LocalDateTime.now()
        );

        orderRepository.save(order);

        Payment payment =
                Payment.builder()
                        .order(order)
                        .paymentMethod("VNPAY")
                        .transactionCode(
                                params.get("vnp_TransactionNo")
                        )
                        .status("SUCCESS")
                        .createdAt(LocalDateTime.now())
                        .build();

        paymentRepository.save(payment);

        response.sendRedirect(
                "http://localhost:5173/payment-success"
        );

        return;
    }

    order.setStatus(
            OrderStatus.CANCELLED
    );

    orderRepository.save(order);

    response.sendRedirect(
            "http://localhost:5173/payment-failed"
    );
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