package com.example.backend.service;

import com.example.backend.config.VNPAYConfig;
import com.example.backend.entity.Order;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final VNPAYConfig vnpayConfig;

    public String createVNPayUrl(
            Order order
    ) throws Exception {

        String vnp_TxnRef =
                String.valueOf(order.getId());

        long amount =
                order.getAmount()
                        .multiply(java.math.BigDecimal.valueOf(100))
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

        vnp_Params.put(
                "vnp_CurrCode",
                "VND"
        );

        vnp_Params.put(
                "vnp_TxnRef",
                vnp_TxnRef
        );

        vnp_Params.put(
                "vnp_OrderInfo",
                "Thanh toan don hang"
        );

        vnp_Params.put(
                "vnp_OrderType",
                "other"
        );

        vnp_Params.put(
                "vnp_Locale",
                "vn"
        );

        vnp_Params.put(
                "vnp_ReturnUrl",
                vnpayConfig.getReturnUrl()
        );

        vnp_Params.put(
                "vnp_IpAddr",
                "127.0.0.1"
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
}