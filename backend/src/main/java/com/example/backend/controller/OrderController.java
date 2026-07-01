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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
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

    private final com.example.backend.repository.WalletTransactionRepository walletTransactionRepository;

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

        // Guard: prevent purchasing a listing that is already HIDDEN (in another order), SOLD, or not APPROVED
        if (listing.getStatus() != ListingStatus.APPROVED) {
            throw new RuntimeException("Tin đăng này hiện không khả dụng để mua (trạng thái: " + listing.getStatus() + ")");
        }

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
                .status("COD".equalsIgnoreCase(body.get("paymentMethod")) ? OrderStatus.PENDING_HUB_ASSIGNMENT : OrderStatus.PENDING_PAYMENT)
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
    public Page<Order> getBuyerOrders(
            @PathVariable Long buyerId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<Order> pageResult;
        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            OrderStatus orderStatus = OrderStatus.valueOf(status.toUpperCase().trim());
            pageResult = orderRepository.findByBuyerIdAndStatus(buyerId, orderStatus, pageable);
        } else {
            pageResult = orderRepository.findByBuyerId(buyerId, pageable);
        }
        for (Order o : pageResult.getContent()) {
            syncSingleGhn(o);
        }
        checkAndCompleteTimeoutOrders(pageResult.getContent());
        return pageResult;
    }

    @GetMapping("/seller/{sellerId}")
    public Page<Order> getSellerOrders(
            @PathVariable Long sellerId,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<Order> pageResult;
        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            OrderStatus orderStatus = OrderStatus.valueOf(status.toUpperCase().trim());
            pageResult = orderRepository.findBySellerIdAndStatus(sellerId, orderStatus, pageable);
        } else {
            pageResult = orderRepository.findBySellerId(sellerId, pageable);
        }
        for (Order o : pageResult.getContent()) {
            syncSingleGhn(o);
        }
        checkAndCompleteTimeoutOrders(pageResult.getContent());
        return pageResult;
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
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));

        if (order.getStatus() == OrderStatus.COMPLETED) {
            return "Đơn hàng đã hoàn thành trước đó";
        }

        order.setStatus(OrderStatus.COMPLETED);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        Listing listing = order.getListing();
        if (listing != null) {
            listing.setStatus(ListingStatus.SOLD);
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

    @GetMapping("/{orderId}")
    public org.springframework.http.ResponseEntity<Order> getOrderById(@PathVariable Long orderId) {
        return orderRepository.findById(orderId)
                .map(org.springframework.http.ResponseEntity::ok)
                .orElse(org.springframework.http.ResponseEntity.notFound().build());
    }


    @PostMapping("/cancel/{orderId}")
    public String cancelOrder(@PathVariable Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        
        // Only allow cancellation in early states (before shipping starts)
        if (order.getStatus() != OrderStatus.PENDING_PAYMENT 
                && order.getStatus() != OrderStatus.PENDING_HUB_ASSIGNMENT) {
            throw new RuntimeException("Không thể hủy đơn hàng ở trạng thái hiện tại: " + order.getStatus());
        }

        order.setStatus(OrderStatus.CANCELLED);
        order.setUpdatedAt(LocalDateTime.now());
        orderRepository.save(order);

        restoreListingAndVoucher(order);

        return "Đơn hàng đã được hủy thành công";
    }

    @PostMapping("/repay/{orderId}")
    public Map<String, String> repayOrder(@PathVariable Long orderId) throws Exception {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        if (order.getStatus() != OrderStatus.PENDING_PAYMENT) {
            throw new RuntimeException("Đơn hàng đã được thanh toán hoặc hủy bỏ");
        }
        String paymentUrl = paymentService.createVNPayUrl(order);
        return Map.of("paymentUrl", paymentUrl);
    }

    @GetMapping("/admin/all")
    public Page<Order> getAllOrdersForAdmin(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<Order> pageResult;
        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            OrderStatus orderStatus = OrderStatus.valueOf(status.toUpperCase().trim());
            pageResult = orderRepository.findByStatus(orderStatus, pageable);
        } else {
            pageResult = orderRepository.findAll(pageable);
        }
        for (Order o : pageResult.getContent()) {
            syncSingleGhn(o);
        }
        checkAndCompleteTimeoutOrders(pageResult.getContent());
        return pageResult;
    }

    @GetMapping("/{orderId}/suggest-hub")
    public Map<String, String> suggestHub(@PathVariable Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        
        String loc = "";
        if (order.getListing() != null && order.getListing().getLocation() != null) {
            loc = order.getListing().getLocation().toLowerCase();
        }
        
        String suggestedHub = "NAM"; // default
        
        // Northern keywords
        if (loc.contains("hà nội") || loc.contains("ha noi") || loc.contains("hải phòng") || loc.contains("hai phong")
                || loc.contains("quảng ninh") || loc.contains("quang ninh") || loc.contains("bắc ninh") || loc.contains("bac ninh")
                || loc.contains("thái nguyên") || loc.contains("thai nguyen") || loc.contains("hải dương") || loc.contains("hai duong")
                || loc.contains("nam định") || loc.contains("nam dinh") || loc.contains("ninh bình") || loc.contains("ninh binh")
                || loc.contains("thanh hóa") || loc.contains("thanh hoa")) {
            suggestedHub = "BAC";
        }
        // Central keywords
        else if (loc.contains("đà nẵng") || loc.contains("da nang") || loc.contains("huế") || loc.contains("hue")
                || loc.contains("quảng nam") || loc.contains("quang nam") || loc.contains("quảng ngãi") || loc.contains("quang ngai")
                || loc.contains("bình định") || loc.contains("binh dinh") || loc.contains("phú yên") || loc.contains("phu yen")
                || loc.contains("khánh hòa") || loc.contains("khanh hoa") || loc.contains("nha trang")
                || loc.contains("gia lai") || loc.contains("đắk lắk") || loc.contains("daklak") || loc.contains("lâm đồng") || loc.contains("đà lạt")) {
            suggestedHub = "TRUNG";
        }
        
        return Map.of("suggestedHub", suggestedHub);
    }

    @PostMapping("/{orderId}/assign-hub")
    public Order assignHub(@PathVariable Long orderId, @RequestBody Map<String, String> body) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        
        String hubCodeStr = body.get("hubCode");
        com.example.backend.enums.AppHub hub = com.example.backend.enums.AppHub.valueOf(hubCodeStr.toUpperCase());
        order.setHubCode(hub);
        
        // Calculate Leg 1 Fee (Seller -> Hub)
        try {
            int[] sellerLoc = ghnService.resolveSellerLocation(order.getListing().getId());
            String feeJson = ghnService.calculateFeeRaw(sellerLoc[0], String.valueOf(sellerLoc[1]), hub.getDistrictId(), hub.getWardCode());
            com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(feeJson);
            if (root.has("data") && root.get("data").has("total")) {
                order.setShippingFeeToHub(BigDecimal.valueOf(root.get("data").get("total").asDouble()));
            }
        } catch (Exception e) {
            order.setShippingFeeToHub(BigDecimal.valueOf(25000)); // fallback
        }

        // Calculate Leg 2 Fee (Hub -> Buyer)
        try {
            String feeJson2 = ghnService.calculateFeeRaw(hub.getDistrictId(), hub.getWardCode(), order.getToDistrictId(), order.getToWardCode());
            com.fasterxml.jackson.databind.JsonNode root2 = new com.fasterxml.jackson.databind.ObjectMapper().readTree(feeJson2);
            if (root2.has("data") && root2.get("data").has("total")) {
                order.setShippingFeeToBuyer(BigDecimal.valueOf(root2.get("data").get("total").asDouble()));
            }
        } catch (Exception e) {
            order.setShippingFeeToBuyer(BigDecimal.valueOf(35000)); // fallback
        }

        // Call GHN API to create Leg 1 shipping order (Seller -> Hub)
        try {
            String res = ghnService.createShippingOrderToHub(order, hub);
            com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(res);
            if (root.has("data") && root.get("data").has("order_code")) {
                order.setShippingCodeToHub(root.get("data").get("order_code").asText());
            } else {
                order.setShippingCodeToHub("GHNHUBMOCK" + orderId);
            }
        } catch (Exception e) {
            order.setShippingCodeToHub("GHNHUBMOCK" + orderId);
        }

        order.setStatus(OrderStatus.SHIPPING_TO_HUB);
        order.setUpdatedAt(LocalDateTime.now());
        return orderRepository.save(order);
    }

    @PostMapping("/{orderId}/receive-hub")
    public Order receiveHub(@PathVariable Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        order.setStatus(OrderStatus.RECEIVED_AT_HUB);
        order.setUpdatedAt(LocalDateTime.now());
        return orderRepository.save(order);
    }

    @PostMapping("/{orderId}/verify")
    public Order verifyLaptop(@PathVariable Long orderId, @RequestBody Map<String, String> body) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        
        order.setVerificationReport(body.get("verificationReport"));
        order.setVerifiedAt(LocalDateTime.now());
        
        com.example.backend.enums.AppHub hub = order.getHubCode();
        if (hub == null) {
            hub = com.example.backend.enums.AppHub.NAM; // fallback
            order.setHubCode(hub);
        }

        // Call GHN API to create Leg 2 shipping order (Hub -> Buyer)
        try {
            String res = ghnService.createShippingOrderToBuyer(order, hub);
            com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(res);
            if (root.has("data") && root.get("data").has("order_code")) {
                order.setShippingCodeToBuyer(root.get("data").get("order_code").asText());
            } else {
                order.setShippingCodeToBuyer("GHNBUYMOCK" + orderId);
            }
        } catch (Exception e) {
            order.setShippingCodeToBuyer("GHNBUYMOCK" + orderId);
        }

        order.setStatus(OrderStatus.SHIPPING);
        order.setUpdatedAt(LocalDateTime.now());
        return orderRepository.save(order);
    }

    @PostMapping("/{orderId}/reject")
    public Order rejectLaptop(@PathVariable Long orderId, @RequestBody Map<String, String> body) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        
        order.setVerificationReport(body.get("verificationReport"));
        order.setVerifiedAt(LocalDateTime.now());
        order.setStatus(OrderStatus.REJECTED_AT_HUB);
        order.setUpdatedAt(LocalDateTime.now());
        
        restoreListingAndVoucher(order);
        
        return orderRepository.save(order);
    }

    @PostMapping("/{orderId}/return-receive")
    public Order receiveReturnedAtHub(@PathVariable Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        order.setStatus(OrderStatus.RETURNED_TO_HUB);
        order.setUpdatedAt(LocalDateTime.now());
        return orderRepository.save(order);
    }

    @PostMapping("/{orderId}/return-verify")
    public Order verifyAndReturnToSeller(@PathVariable Long orderId, @RequestBody Map<String, String> body) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        
        order.setReturnVerificationReport(body.get("returnVerificationReport"));
        order.setReturnedAt(LocalDateTime.now());
        
        com.example.backend.enums.AppHub hub = order.getHubCode();
        if (hub == null) {
            hub = com.example.backend.enums.AppHub.NAM; // fallback
            order.setHubCode(hub);
        }

        // Calculate Return shipping fee (Hub -> Seller)
        try {
            int[] sellerLoc = ghnService.resolveSellerLocation(order.getListing().getId());
            String feeJson = ghnService.calculateFeeRaw(hub.getDistrictId(), hub.getWardCode(), sellerLoc[0], String.valueOf(sellerLoc[1]));
            com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(feeJson);
            if (root.has("data") && root.get("data").has("total")) {
                order.setShippingFeeReturnToSeller(BigDecimal.valueOf(root.get("data").get("total").asDouble()));
            }
        } catch (Exception e) {
            order.setShippingFeeReturnToSeller(BigDecimal.valueOf(25000)); // fallback
        }

        // Call GHN API to create Return shipping order (Hub -> Seller)
        try {
            String res = ghnService.createReturnShippingOrderToSeller(order, hub);
            com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(res);
            if (root.has("data") && root.get("data").has("order_code")) {
                order.setShippingCodeReturnToSeller(root.get("data").get("order_code").asText());
            } else {
                order.setShippingCodeReturnToSeller("GHNRET" + orderId + "99");
            }
        } catch (Exception e) {
            order.setShippingCodeReturnToSeller("GHNRET" + orderId + "99");
        }

        order.setStatus(OrderStatus.RETURNING_TO_SELLER);
        order.setUpdatedAt(LocalDateTime.now());
        return orderRepository.save(order);
    }

    @PostMapping("/{orderId}/sync-ghn")
    public Order syncGhnStatus(@PathVariable Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng"));
        
        // 1. If shipping to Hub (Leg 1)
        if (order.getStatus() == OrderStatus.SHIPPING_TO_HUB && order.getShippingCodeToHub() != null) {
            try {
                String detailJson = ghnService.getOrderDetails(order.getShippingCodeToHub());
                com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(detailJson);
                if (root.has("data") && root.get("data").has("status")) {
                    String ghnStatus = root.get("data").get("status").asText();
                    if ("delivered".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.RECEIVED_AT_HUB);
                        order.setUpdatedAt(LocalDateTime.now());
                    } else if ("cancel".equalsIgnoreCase(ghnStatus) || "returned".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.CANCELLED);
                        order.setUpdatedAt(LocalDateTime.now());
                        restoreListingAndVoucher(order);
                    }
                }
            } catch (Exception e) {
                // ignore
            }
        }
        
        // 2. If shipping to Buyer (Leg 2 / SHIPPING)
        if (order.getStatus() == OrderStatus.SHIPPING && order.getShippingCodeToBuyer() != null) {
            try {
                String detailJson = ghnService.getOrderDetails(order.getShippingCodeToBuyer());
                com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(detailJson);
                if (root.has("data") && root.get("data").has("status")) {
                    String ghnStatus = root.get("data").get("status").asText();
                    if ("delivered".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.DELIVERED_TO_BUYER);
                        order.setDeliveredAtBuyerAt(LocalDateTime.now());
                        order.setUpdatedAt(LocalDateTime.now());
                        Listing listing = order.getListing();
                        if (listing != null) {
                            listing.setStatus(ListingStatus.SOLD);
                            listingRepository.save(listing);
                        }
                    } else if ("cancel".equalsIgnoreCase(ghnStatus) || "returned".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.RETURNING_TO_HUB);
                        order.setUpdatedAt(LocalDateTime.now());
                    }
                }
            } catch (Exception e) {
                // ignore
            }
        }

        // 3. If returning to Seller (Leg 3)
        if (order.getStatus() == OrderStatus.RETURNING_TO_SELLER && order.getShippingCodeReturnToSeller() != null) {
            try {
                String detailJson = ghnService.getOrderDetails(order.getShippingCodeReturnToSeller());
                com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(detailJson);
                if (root.has("data") && root.get("data").has("status")) {
                    String ghnStatus = root.get("data").get("status").asText();
                    if ("delivered".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.RETURNED_TO_SELLER);
                        order.setUpdatedAt(LocalDateTime.now());
                        Listing listing = order.getListing();
                        if (listing != null) {
                            listing.setStatus(ListingStatus.APPROVED);
                            listingRepository.save(listing);
                        }
                    }
                }
            } catch (Exception e) {
                // ignore
            }
        }
        
        return orderRepository.save(order);
    }

    @PostMapping("/ghn-webhook")
    public void ghnWebhook(@RequestBody Map<String, Object> payload) {
        try {
            String orderCode = (String) payload.get("OrderCode");
            String ghnStatus = (String) payload.get("Status");
            if (orderCode == null || ghnStatus == null) return;
            
            Order order = orderRepository.findByShippingCodeToHub(orderCode).orElse(null);
            if (order != null && order.getStatus() == OrderStatus.SHIPPING_TO_HUB) {
                if ("delivered".equalsIgnoreCase(ghnStatus)) {
                    order.setStatus(OrderStatus.RECEIVED_AT_HUB);
                    order.setUpdatedAt(LocalDateTime.now());
                    orderRepository.save(order);
                } else if ("cancel".equalsIgnoreCase(ghnStatus) || "returned".equalsIgnoreCase(ghnStatus)) {
                    order.setStatus(OrderStatus.CANCELLED);
                    order.setUpdatedAt(LocalDateTime.now());
                    restoreListingAndVoucher(order);
                    orderRepository.save(order);
                }
                return;
            }
            
            order = orderRepository.findByShippingCodeToBuyer(orderCode).orElse(null);
            if (order != null && order.getStatus() == OrderStatus.SHIPPING) {
                if ("delivered".equalsIgnoreCase(ghnStatus)) {
                    order.setStatus(OrderStatus.DELIVERED_TO_BUYER);
                    order.setDeliveredAtBuyerAt(LocalDateTime.now());
                    order.setUpdatedAt(LocalDateTime.now());
                    orderRepository.save(order);
                    Listing listing = order.getListing();
                    if (listing != null) {
                        listing.setStatus(ListingStatus.SOLD);
                        listingRepository.save(listing);
                    }
                } else if ("cancel".equalsIgnoreCase(ghnStatus) || "returned".equalsIgnoreCase(ghnStatus)) {
                    order.setStatus(OrderStatus.RETURNING_TO_HUB);
                    order.setUpdatedAt(LocalDateTime.now());
                    orderRepository.save(order);
                }
            }

            order = orderRepository.findByShippingCodeReturnToSeller(orderCode).orElse(null);
            if (order != null && order.getStatus() == OrderStatus.RETURNING_TO_SELLER) {
                if ("delivered".equalsIgnoreCase(ghnStatus)) {
                    order.setStatus(OrderStatus.RETURNED_TO_SELLER);
                    order.setUpdatedAt(LocalDateTime.now());
                    restoreListingAndVoucher(order);
                    orderRepository.save(order);
                }
            }
        } catch (Exception e) {
            // ignore
        }
    }

    private void syncSingleGhn(Order order) {
        boolean updated = false;
        
        // 1. Leg 1: Seller -> Hub
        if (order.getStatus() == OrderStatus.SHIPPING_TO_HUB && order.getShippingCodeToHub() != null) {
            try {
                String detailJson = ghnService.getOrderDetails(order.getShippingCodeToHub());
                com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(detailJson);
                if (root.has("data") && root.get("data").has("status")) {
                    String ghnStatus = root.get("data").get("status").asText();
                    if ("delivered".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.RECEIVED_AT_HUB);
                        order.setUpdatedAt(LocalDateTime.now());
                        updated = true;
                    } else if ("cancel".equalsIgnoreCase(ghnStatus) || "returned".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.CANCELLED);
                        order.setUpdatedAt(LocalDateTime.now());
                        updated = true;
                        restoreListingAndVoucher(order);
                    }
                }
            } catch (Exception e) {
                // ignore
            }
        }
        
        // 2. Leg 2: Hub -> Buyer
        if (order.getStatus() == OrderStatus.SHIPPING && order.getShippingCodeToBuyer() != null) {
            try {
                String detailJson = ghnService.getOrderDetails(order.getShippingCodeToBuyer());
                com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(detailJson);
                if (root.has("data") && root.get("data").has("status")) {
                    String ghnStatus = root.get("data").get("status").asText();
                    if ("delivered".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.DELIVERED_TO_BUYER);
                        order.setDeliveredAtBuyerAt(LocalDateTime.now());
                        order.setUpdatedAt(LocalDateTime.now());
                        updated = true;
                        Listing listing = order.getListing();
                        if (listing != null) {
                            listing.setStatus(ListingStatus.SOLD);
                            listingRepository.save(listing);
                        }
                    } else if ("cancel".equalsIgnoreCase(ghnStatus) || "returned".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.RETURNING_TO_HUB);
                        order.setUpdatedAt(LocalDateTime.now());
                        updated = true;
                    }
                }
            } catch (Exception e) {
                // ignore
            }
        }
        
        // 3. Leg 3: Return to Seller
        if (order.getStatus() == OrderStatus.RETURNING_TO_SELLER && order.getShippingCodeReturnToSeller() != null) {
            try {
                String detailJson = ghnService.getOrderDetails(order.getShippingCodeReturnToSeller());
                com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(detailJson);
                if (root.has("data") && root.get("data").has("status")) {
                    String ghnStatus = root.get("data").get("status").asText();
                    if ("delivered".equalsIgnoreCase(ghnStatus)) {
                        order.setStatus(OrderStatus.RETURNED_TO_SELLER);
                        order.setUpdatedAt(LocalDateTime.now());
                        updated = true;
                        restoreListingAndVoucher(order);
                    }
                }
            } catch (Exception e) {
                // ignore
            }
        }
        
        if (updated) {
            orderRepository.save(order);
        }
    }

    /**
     * Centralized helper: restore listing status to APPROVED and decrement voucher usedCount
     * when an order is cancelled, rejected, or returned to seller.
     */
    private void restoreListingAndVoucher(Order order) {
        // Restore listing visibility
        Listing listing = order.getListing();
        if (listing != null && listing.getStatus() != ListingStatus.APPROVED) {
            listing.setStatus(ListingStatus.APPROVED);
            listingRepository.save(listing);
        }

        // Restore voucher usage count
        Voucher voucher = order.getVoucher();
        if (voucher != null && voucher.getUsedCount() != null && voucher.getUsedCount() > 0) {
            voucher.setUsedCount(voucher.getUsedCount() - 1);
            voucherRepository.save(voucher);
        }
    }

    /**
     * Helper to automatically transition orders from DELIVERED_TO_BUYER to COMPLETED after 3 days,
     * and queue a pending payout transaction for the admin.
     */
    private void checkAndCompleteTimeoutOrders(List<Order> orders) {
        LocalDateTime threshold = LocalDateTime.now().minusDays(3);
        for (Order order : orders) {
            if (order.getStatus() == OrderStatus.DELIVERED_TO_BUYER && order.getDeliveredAtBuyerAt() != null) {
                if (order.getDeliveredAtBuyerAt().isBefore(threshold)) {
                    order.setStatus(OrderStatus.COMPLETED);
                    order.setUpdatedAt(LocalDateTime.now());
                    orderRepository.save(order);

                    // Create pending wallet transaction for seller
                    com.example.backend.entity.WalletTransaction transaction = com.example.backend.entity.WalletTransaction.builder()
                            .user(order.getSeller())
                            .amount(order.getAmount())
                            .type("+")
                            .description("Hệ thống tự động quyết toán đơn hàng #" + order.getId() + " (quá 3 ngày không phản hồi)")
                            .status("PENDING")
                            .createdAt(LocalDateTime.now())
                            .build();
                    walletTransactionRepository.save(transaction);
                }
            }
        }
    }
}



