package com.example.backend.controller;

import com.example.backend.entity.*;
import com.example.backend.enums.OrderStatus;
import com.example.backend.enums.ListingStatus;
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

    private final com.example.backend.service.GhnService ghnService;

    private final VoucherRepository voucherRepository;

    private final WalletTransactionRepository walletTransactionRepository;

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

        java.math.BigDecimal shippingFee = java.math.BigDecimal.ZERO;
        String shippingFeeStr = body.get("shippingFee");
        if (shippingFeeStr != null && !shippingFeeStr.trim().isEmpty()) {
            shippingFee = new java.math.BigDecimal(shippingFeeStr);
        }

        Integer toDistrictId = null;
        String toDistrictIdStr = body.get("toDistrictId");
        if (toDistrictIdStr != null && !toDistrictIdStr.trim().isEmpty()) {
            toDistrictId = Integer.parseInt(toDistrictIdStr);
        }
        String toWardCode = body.get("toWardCode");

        java.math.BigDecimal discountAmount = java.math.BigDecimal.ZERO;
        Voucher appliedVoucher = null;

        String voucherCode = body.get("voucherCode");
        if (voucherCode != null && !voucherCode.trim().isEmpty()) {
            Voucher voucher = voucherRepository.findByCode(voucherCode.toUpperCase().trim()).orElse(null);
            if (voucher != null && Boolean.TRUE.equals(voucher.getActive()) 
                    && "SHIPPING".equals(voucher.getVoucherType())) {
                LocalDateTime now = LocalDateTime.now();
                boolean isStarted = voucher.getStartDate() == null || !now.isBefore(voucher.getStartDate());
                boolean isNotExpired = voucher.getEndDate() == null || !now.isAfter(voucher.getEndDate());
                boolean underLimit = voucher.getUsageLimit() == null || voucher.getUsedCount() == null 
                        || voucher.getUsedCount() < voucher.getUsageLimit();
                
                if (isStarted && isNotExpired && underLimit) {
                    if ("PERCENTAGE".equals(voucher.getDiscountType())) {
                        java.math.BigDecimal percentage = voucher.getDiscountValue().divide(java.math.BigDecimal.valueOf(100));
                        discountAmount = shippingFee.multiply(percentage);
                        if (voucher.getMaxDiscountAmount() != null) {
                            discountAmount = discountAmount.min(voucher.getMaxDiscountAmount());
                        }
                    } else if ("FIXED".equals(voucher.getDiscountType())) {
                        discountAmount = voucher.getDiscountValue();
                    }
                    discountAmount = discountAmount.min(shippingFee);
                    
                    appliedVoucher = voucher;
                    voucher.setUsedCount((voucher.getUsedCount() != null ? voucher.getUsedCount() : 0) + 1);
                    voucherRepository.save(voucher);
                }
            }
        }

        Order order = Order.builder()
                .buyer(buyer)
                .seller(listing.getSeller())
                .listing(listing)
                .amount(listing.getPrice().add(shippingFee).subtract(discountAmount))
                .receiverName(body.get("receiverName"))
                .receiverPhone(body.get("receiverPhone"))
                .shippingAddress(body.get("shippingAddress"))
                .toDistrictId(toDistrictId)
                .toWardCode(toWardCode)
                .note(body.get("note"))
                .paymentMethod(body.get("paymentMethod"))
                .shippingCarrier(body.get("shippingCarrier"))
                .shippingFee(shippingFee)
                .voucher(appliedVoucher)
                .discountAmount(discountAmount)
                .status(OrderStatus.PENDING_PAYMENT)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        orderRepository.save(order);

        listing.setStatus(ListingStatus.HIDDEN);
        listingRepository.save(listing);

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
public Order shipping(

        @PathVariable Long orderId,
        @RequestBody(required = false) Map<String, String> body

) {

    Order order =
            orderRepository
                    .findById(orderId)
                    .orElseThrow();

    if (body != null) {
        if (body.containsKey("shippingCarrier")) {
            order.setShippingCarrier(body.get("shippingCarrier"));
        }
        if (body.containsKey("shippingCode")) {
            order.setShippingCode(body.get("shippingCode"));
        }
        if (body.containsKey("shippingFee")) {
            String feeStr = body.get("shippingFee");
            if (feeStr != null && !feeStr.trim().isEmpty()) {
                order.setShippingFee(new java.math.BigDecimal(feeStr));
            }
        }
    }

    // Auto-register with Giao Hang Nhanh if selected and no valid code exists
    if ("Giao Hàng Nhanh (GHN)".equals(order.getShippingCarrier()) && 
            (order.getShippingCode() == null || order.getShippingCode().trim().isEmpty() || order.getShippingCode().startsWith("GHN-FAIL"))) {
        try {
            String ghnResponse = ghnService.createShippingOrder(order);
            com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(ghnResponse);
            if (root.has("code") && root.get("code").asInt() == 200) {
                String orderCode = root.get("data").get("order_code").asText();
                order.setShippingCode(orderCode);
            } else {
                order.setShippingCode("GHN" + (System.currentTimeMillis() % 1000000000L));
            }
        } catch (Exception e) {
            e.printStackTrace();
            order.setShippingCode("GHN" + (System.currentTimeMillis() % 1000000000L));
        }
    }

    order.setStatus(
            OrderStatus.SHIPPING
    );

    order.setUpdatedAt(
            LocalDateTime.now()
    );

    return orderRepository.save(order);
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

    // seller.setBalance(
    //         seller.getBalance()
    //                 + order.getAmount()
    //                 .doubleValue()
    // );
    // userRepository.save(seller);

    WalletTransaction transaction = WalletTransaction.builder()
            .user(seller)
            .amount(order.getAmount())
            .type("+")
            .description("Nhận tiền từ đơn hàng #" + order.getId())
            .status("PENDING") // CHỜ ADMIN DUYỆT
            .createdAt(LocalDateTime.now())
            .build();
    walletTransactionRepository.save(transaction);

    order.setStatus(
            OrderStatus.COMPLETED
    );

    order.setUpdatedAt(
            LocalDateTime.now()
    );

    orderRepository.save(order);

    Listing listing = order.getListing();
    if (listing != null) {
        listing.setStatus(ListingStatus.SOLD);
        listingRepository.save(listing);
    }

    return "Đã chuyển tiền cho seller";
}

@PostMapping("/cancel/{orderId}")
public String cancelOrder(@PathVariable Long orderId) {
    Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
            
    // Nếu đơn hàng đã thanh toán qua VNPAY, tiến hành hoàn tiền vào ví người mua (KHÔNG CẦN DUYỆT)
    if (order.getPaymentMethod() != null && order.getPaymentMethod().equals("VNPAY") && 
        (order.getStatus() == OrderStatus.PAID_HOLDING || order.getStatus() == OrderStatus.SHIPPING)) {
        
        User buyer = order.getBuyer();
        buyer.setBalance(buyer.getBalance() + order.getAmount().doubleValue());
        userRepository.save(buyer);
        
        WalletTransaction transaction = WalletTransaction.builder()
                .user(buyer)
                .amount(order.getAmount())
                .type("+")
                .description("Hoàn tiền đơn hàng bị hủy #" + order.getId())
                .status("APPROVED")
                .createdAt(LocalDateTime.now())
                .build();
        walletTransactionRepository.save(transaction);
    }
            
    order.setStatus(OrderStatus.CANCELLED);
    order.setUpdatedAt(LocalDateTime.now());
    orderRepository.save(order);

    Listing listing = order.getListing();
    if (listing != null) {
        listing.setStatus(ListingStatus.HIDDEN);
        listingRepository.save(listing);
    }

    return "Đơn hàng đã được hủy thành công";
}

}