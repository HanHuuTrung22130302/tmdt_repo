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

import org.springframework.http.ResponseEntity;
import com.example.backend.entity.ListingBoost;
import com.example.backend.entity.BoostPackage;
import com.example.backend.repository.BoostPackageRepository;
import com.example.backend.repository.ListingBoostRepository;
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

    private final BoostPackageRepository boostPackageRepository;

    private final ListingBoostRepository listingBoostRepository;

    private final com.example.backend.repository.VoucherRepository voucherRepository;

    private final com.example.backend.repository.WalletTransactionRepository walletTransactionRepository;

    @PostMapping("/boost/create")
    public ResponseEntity<?> createBoostPayment(
            @RequestParam Long userId,
            @RequestParam Long listingId,
            @RequestParam String packageCode,
            HttpServletRequest request
    ) throws Exception {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng"));

        Listing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy tin đăng"));

        // Phân loại mã gói đẩy tin
        String normalizedCode = packageCode.toUpperCase();
        if ("BASIC".equals(normalizedCode)) {
            normalizedCode = "BASIC";
        } else if ("PREMIUM".equals(normalizedCode) || "STANDARD".equals(normalizedCode)) {
            normalizedCode = "STANDARD";
        } else if ("VIP".equals(normalizedCode)) {
            normalizedCode = "VIP";
        }

        BoostPackage boostPackage = boostPackageRepository.findByCode(normalizedCode)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy gói đẩy tin"));

        // Tạo ListingBoost trạng thái PENDING_PAYMENT
        ListingBoost listingBoost = new ListingBoost();
        listingBoost.setListing(listing);
        listingBoost.setUser(user);
        listingBoost.setBoostPackage(boostPackage);
        listingBoost.setPricePaid(boostPackage.getPrice());
        listingBoost.setStartedAt(LocalDateTime.now());
        listingBoost.setExpiresAt(LocalDateTime.now().plusDays(boostPackage.getDurationDays()));
        listingBoost.setStatus(com.example.backend.enums.BoostStatus.PENDING_PAYMENT);
        
        listingBoostRepository.save(listingBoost);

        String vnp_TxnRef = "BOOST-" + listingBoost.getId();
        String vnp_IpAddr = request.getRemoteAddr();
        if (vnp_IpAddr == null || vnp_IpAddr.isEmpty() || "0:0:0:0:0:0:0:1".equals(vnp_IpAddr)) {
            vnp_IpAddr = "127.0.0.1";
        }
        
        long amount = boostPackage.getPrice().multiply(BigDecimal.valueOf(100)).longValue();

        Map<String, String> vnp_Params = new HashMap<>();
        vnp_Params.put("vnp_Version", "2.1.0");
        vnp_Params.put("vnp_Command", "pay");
        vnp_Params.put("vnp_TmnCode", vnpayConfig.getTmnCode());
        vnp_Params.put("vnp_Amount", String.valueOf(amount));
        vnp_Params.put("vnp_CurrCode", "VND");
        vnp_Params.put("vnp_TxnRef", vnp_TxnRef);
        vnp_Params.put("vnp_OrderInfo", "Thanh toan goi day tin: " + boostPackage.getName());
        vnp_Params.put("vnp_OrderType", "other");
        vnp_Params.put("vnp_Locale", "vn");
        vnp_Params.put("vnp_ReturnUrl", vnpayConfig.getReturnUrl());
        vnp_Params.put("vnp_IpAddr", vnp_IpAddr);

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
        String vnp_CreateDate = formatter.format(LocalDateTime.now());
        vnp_Params.put("vnp_CreateDate", vnp_CreateDate);

        List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
        Collections.sort(fieldNames);

        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();

        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = vnp_Params.get(fieldName);
            if (fieldValue != null && fieldValue.length() > 0) {
                hashData.append(fieldName);
                hashData.append('=');
                hashData.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII));

                query.append(URLEncoder.encode(fieldName, StandardCharsets.US_ASCII));
                query.append('=');
                query.append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII));

                if (itr.hasNext()) {
                    query.append('&');
                    hashData.append('&');
                }
            }
        }

        String secureHash = vnpayConfig.hmacSHA512(vnpayConfig.getSecretKey(), hashData.toString());
        query.append("&vnp_SecureHash=").append(secureHash);

        String paymentUrl = vnpayConfig.getPayUrl() + "?" + query;
        
        return ResponseEntity.ok(Map.of("paymentUrl", paymentUrl));
    }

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

    // KIỂM TRA NẾU LÀ THANH TOÁN GÓI ĐẨY TIN
    if (txnRef != null && txnRef.startsWith("BOOST-")) {
        Long boostId = Long.parseLong(txnRef.replace("BOOST-", ""));
        ListingBoost listingBoost = listingBoostRepository.findById(boostId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin đẩy tin"));

        if ("00".equals(responseCode)) {
            listingBoost.setStatus(com.example.backend.enums.BoostStatus.ACTIVE);
            listingBoost.setStartedAt(LocalDateTime.now());
            listingBoost.setExpiresAt(LocalDateTime.now().plusDays(listingBoost.getBoostPackage().getDurationDays()));
            listingBoostRepository.save(listingBoost);

            // Cập nhật Listing
            Listing listing = listingBoost.getListing();
            listing.setIsBoosted(true);
            listing.setBoostExpiresAt(listingBoost.getExpiresAt());
            listingRepository.save(listing);

            // Lưu Payment log
            Payment payment = Payment.builder()
                    .paymentMethod("VNPAY")
                    .transactionCode(params.get("vnp_TransactionNo"))
                    .status("SUCCESS")
                    .createdAt(LocalDateTime.now())
                    .build();
            paymentRepository.save(payment);

            response.sendRedirect("http://localhost:5173/payment-success");
        } else {
            listingBoost.setStatus(com.example.backend.enums.BoostStatus.CANCELLED);
            listingBoostRepository.save(listingBoost);

            response.sendRedirect("http://localhost:5173/payment-failed");
        }
        return;
    }

    Order order =
            orderRepository
                    .findById(
                            Long.parseLong(txnRef)
                    )
                    .orElseThrow();


    if ("00".equals(responseCode)) {

        order.setStatus(
                OrderStatus.PENDING_HUB_ASSIGNMENT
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

    Listing listing = order.getListing();
    if (listing != null) {
        listing.setStatus(com.example.backend.enums.ListingStatus.APPROVED);
        listingRepository.save(listing);
    }

    // Restore voucher usage count
    com.example.backend.entity.Voucher voucher = order.getVoucher();
    if (voucher != null && voucher.getUsedCount() != null && voucher.getUsedCount() > 0) {
        voucher.setUsedCount(voucher.getUsedCount() - 1);
        voucherRepository.save(voucher);
    }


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

        if (order.getStatus() == OrderStatus.COMPLETED) {
            return "Đơn hàng đã hoàn thành trước đó";
        }

        order.setStatus(
                OrderStatus.COMPLETED
        );

        order.setUpdatedAt(
                LocalDateTime.now()
        );

        orderRepository.save(order);

        Listing listing = order.getListing();
        if (listing != null) {
            listing.setStatus(com.example.backend.enums.ListingStatus.SOLD);
            listingRepository.save(listing);
        }

        // Create pending wallet transaction for seller payout
        com.example.backend.entity.WalletTransaction transaction = com.example.backend.entity.WalletTransaction.builder()
                .user(order.getSeller())
                .amount(order.getAmount())
                .type("+")
                .description("Quyết toán đơn hàng #" + order.getId() + " (Người mua xác nhận đã nhận hàng)")
                .status("PENDING")
                .createdAt(LocalDateTime.now())
                .build();
        walletTransactionRepository.save(transaction);

        return "Yêu cầu thanh toán đã được gửi tới Quản trị viên duyệt";
    }
}