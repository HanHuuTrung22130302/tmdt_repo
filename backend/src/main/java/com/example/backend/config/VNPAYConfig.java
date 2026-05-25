package com.example.backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import lombok.Getter;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

@Configuration
@Getter
public class VNPAYConfig {

    @Value("${vnpay.tmn-code}")
    private String tmnCode;

    @Value("${vnpay.secret-key}")
    private String secretKey;

    @Value("${vnpay.pay-url}")
    private String payUrl;

    @Value("${vnpay.return-url}")
    private String returnUrl;

    public static String vnp_ApiUrl =
            "https://sandbox.vnpayment.vn/merchant_webapi/api/transaction";

    public String hmacSHA512(
            final String key,
            final String data
    ) {

        try {

            Mac hmac512 =
                    Mac.getInstance("HmacSHA512");

            byte[] hmacKeyBytes =
                    key.getBytes();

            SecretKeySpec secretKeySpec =
                    new SecretKeySpec(
                            hmacKeyBytes,
                            "HmacSHA512"
                    );

            hmac512.init(secretKeySpec);

            byte[] dataBytes =
                    data.getBytes(StandardCharsets.UTF_8);

            byte[] result =
                    hmac512.doFinal(dataBytes);

            StringBuilder sb =
                    new StringBuilder();

            for (byte item : result) {

                sb.append(
                        String.format("%02x", item)
                );
            }

            return sb.toString();

        } catch (Exception ex) {

            return "";
        }
    }

    public String getRandomNumber(int len) {

        Random rnd = new Random();

        String chars = "0123456789";

        StringBuilder sb =
                new StringBuilder();

        for (int i = 0; i < len; i++) {

            sb.append(
                    chars.charAt(
                            rnd.nextInt(chars.length())
                    )
            );
        }

        return sb.toString();
    }

    public String hashAllFields(
            Map<String, String> fields
    ) {

        List<String> fieldNames =
                new ArrayList<>(fields.keySet());

        Collections.sort(fieldNames);

        StringBuilder hashData =
                new StringBuilder();

        Iterator<String> itr =
                fieldNames.iterator();

        while (itr.hasNext()) {

            String fieldName =
                    itr.next();

            String fieldValue =
                    fields.get(fieldName);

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

                if (itr.hasNext()) {

                    hashData.append('&');
                }
            }
        }

        return hmacSHA512(
                secretKey,
                hashData.toString()
        );
    }
}