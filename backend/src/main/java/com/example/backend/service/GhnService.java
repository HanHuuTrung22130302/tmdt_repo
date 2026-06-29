package com.example.backend.service;

import com.example.backend.entity.Order;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;

@Service
public class GhnService {

    @Value("${ghn.token}")
    private String token;

    @Value("${ghn.shop-id}")
    private String shopId;

    @Value("${ghn.api-url}")
    private String apiUrl;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    private boolean isConfigured() {
        return token != null 
                && !token.trim().isEmpty() 
                && !token.equals("YOUR_GHN_API_TOKEN") 
                && shopId != null 
                && !shopId.trim().isEmpty() 
                && !shopId.equals("YOUR_GHN_SHOP_ID");
    }

    public String getProvinces() {
        if (!isConfigured()) {
            return "{\"code\":200,\"message\":\"Success\",\"data\":[" +
                    "{\"ProvinceID\":201,\"ProvinceName\":\"Hà Nội\"}," +
                    "{\"ProvinceID\":202,\"ProvinceName\":\"TP Hồ Chí Minh\"}," +
                    "{\"ProvinceID\":203,\"ProvinceName\":\"Đà Nẵng\"}," +
                    "{\"ProvinceID\":204,\"ProvinceName\":\"Bình Dương\"}," +
                    "{\"ProvinceID\":205,\"ProvinceName\":\"Đồng Nai\"}" +
                    "]}";
        }
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + "/master-data/province"))
                    .header("Token", token)
                    .header("Content-Type", "application/json")
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            return response.body();
        } catch (Exception e) {
            return "{\"code\":500,\"message\":\"" + e.getMessage() + "\"}";
        }
    }

    public String getDistricts(int provinceId) {
        if (!isConfigured()) {
            // Mock districts based on provinceId
            if (provinceId == 201) {
                return "{\"code\":200,\"message\":\"Success\",\"data\":[" +
                        "{\"DistrictID\":1001,\"DistrictName\":\"Quận Ba Đình\"}," +
                        "{\"DistrictID\":1002,\"DistrictName\":\"Quận Hoàn Kiếm\"}," +
                        "{\"DistrictID\":1003,\"DistrictName\":\"Quận Cầu Giấy\"}" +
                        "]}";
            } else if (provinceId == 202) {
                return "{\"code\":200,\"message\":\"Success\",\"data\":[" +
                        "{\"DistrictID\":2001,\"DistrictName\":\"Quận 1\"}," +
                        "{\"DistrictID\":2002,\"DistrictName\":\"Quận 3\"}," +
                        "{\"DistrictID\":2003,\"DistrictName\":\"Quận Bình Thạnh\"}" +
                        "]}";
            } else {
                return "{\"code\":200,\"message\":\"Success\",\"data\":[" +
                        "{\"DistrictID\":3001,\"DistrictName\":\"Quận Hải Châu\"}," +
                        "{\"DistrictID\":3002,\"DistrictName\":\"Quận Thanh Khê\"}" +
                        "]}";
            }
        }
        try {
            String jsonBody = "{\"province_id\":" + provinceId + "}";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + "/master-data/district"))
                    .header("Token", token)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            return response.body();
        } catch (Exception e) {
            return "{\"code\":500,\"message\":\"" + e.getMessage() + "\"}";
        }
    }

    public String getWards(int districtId) {
        if (!isConfigured()) {
            return "{\"code\":200,\"message\":\"Success\",\"data\":[" +
                    "{\"WardCode\":\"W01\",\"WardName\":\"Phường 1\"}," +
                    "{\"WardCode\":\"W02\",\"WardName\":\"Phường 2\"}," +
                    "{\"WardCode\":\"W03\",\"WardName\":\"Phường 3\"}" +
                    "]}";
        }
        try {
            String jsonBody = "{\"district_id\":" + districtId + "}";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + "/master-data/ward?district_id=" + districtId))
                    .header("Token", token)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            return response.body();
        } catch (Exception e) {
            return "{\"code\":500,\"message\":\"" + e.getMessage() + "\"}";
        }
    }

    public String calculateFee(int toDistrictId, String toWardCode) {
        if (!isConfigured()) {
            // Mock static fee based on district code
            int fee = (toDistrictId > 2000) ? 35000 : 25000;
            return "{\"code\":200,\"message\":\"Success\",\"data\":{\"total\":" + fee + "}}";
        }
        try {
            // standard Shop location is District 1454, Ward 20101
            String jsonBody = "{" +
                    "\"from_district_id\":1454," +
                    "\"from_ward_code\":\"20101\"," +
                    "\"to_district_id\":" + toDistrictId + "," +
                    "\"to_ward_code\":\"" + toWardCode + "\"," +
                    "\"weight\":1500," +
                    "\"length\":35," +
                    "\"width\":25," +
                    "\"height\":10," +
                    "\"service_type_id\":2" +
                    "}";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + "/v2/shipping-order/fee"))
                    .header("Token", token)
                    .header("ShopId", shopId)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            return response.body();
        } catch (Exception e) {
            return "{\"code\":500,\"message\":\"" + e.getMessage() + "\"}";
        }
    }

    public String createShippingOrder(Order order) {
        if (!isConfigured()) {
            return "{\"code\":200,\"message\":\"Success\",\"data\":{\"order_code\":\"GHNMOCK" + order.getId() + "99\"}}";
        }
        try {
            String toName = order.getReceiverName() != null ? order.getReceiverName() : "Receiver";
            String toPhone = order.getReceiverPhone() != null ? order.getReceiverPhone() : "0987654321";
            String toAddress = order.getShippingAddress() != null ? order.getShippingAddress() : "Address";
            int toDistrictId = order.getToDistrictId() != null ? order.getToDistrictId() : 1444;
            String toWardCode = order.getToWardCode() != null ? order.getToWardCode() : "20308";
            int codAmount = order.getPaymentMethod().equals("COD") ? order.getAmount().intValue() : 0;

            String jsonBody = "{" +
                    "\"payment_type_id\":2," +
                    "\"note\":\"Giao hang dien tu laptop\"," +
                    "\"required_note\":\"KHONGCHOXEMHANG\"," +
                    "\"to_name\":\"" + toName.replace("\"", "\\\"") + "\"," +
                    "\"to_phone\":\"" + toPhone + "\"," +
                    "\"to_address\":\"" + toAddress.replace("\"", "\\\"") + "\"," +
                    "\"to_district_id\":" + toDistrictId + "," +
                    "\"to_ward_code\":\"" + toWardCode + "\"," +
                    "\"cod_amount\":" + codAmount + "," +
                    "\"weight\":1500," +
                    "\"length\":35," +
                    "\"width\":25," +
                    "\"height\":10," +
                    "\"service_type_id\":2," +
                    "\"items\":[" +
                    "{" +
                    "\"name\":\"" + order.getListing().getTitle().replace("\"", "\\\"") + "\"," +
                    "\"code\":\"LAPTOP" + order.getListing().getId() + "\"," +
                    "\"quantity\":1," +
                    "\"price\":" + order.getListing().getPrice().intValue() +
                    "}" +
                    "]" +
                    "}";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + "/v2/shipping-order/create"))
                    .header("Token", token)
                    .header("ShopId", shopId)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            return response.body();
        } catch (Exception e) {
            return "{\"code\":500,\"message\":\"" + e.getMessage() + "\"}";
        }
    }
}
