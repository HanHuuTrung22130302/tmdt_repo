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

    @org.springframework.beans.factory.annotation.Autowired
    private com.example.backend.repository.ListingRepository listingRepository;

    public int[] resolveSellerLocation(Long listingId) {
        // Default values: District 1454, Ward 20101 (District 12, HCMC)
        int[] locationIds = new int[]{1454, 20101}; 
        if (listingId == null) {
            return locationIds;
        }
        
        try {
            com.example.backend.entity.Listing listing = listingRepository.findById(listingId).orElse(null);
            if (listing == null || listing.getLocation() == null || listing.getLocation().trim().isEmpty()) {
                return locationIds;
            }
            
            String loc = listing.getLocation().toLowerCase();
            
            // 1. Resolve Province ID
            int provinceId = 0;
            String provincesJson = getProvinces();
            com.fasterxml.jackson.databind.JsonNode root = new com.fasterxml.jackson.databind.ObjectMapper().readTree(provincesJson);
            if (root.has("data") && root.get("data").isArray()) {
                for (com.fasterxml.jackson.databind.JsonNode pNode : root.get("data")) {
                    String pName = pNode.get("ProvinceName").asText().toLowerCase();
                    if (loc.contains(pName) || pName.contains(loc)) {
                        provinceId = pNode.get("ProvinceID").asInt();
                        break;
                    }
                }
            }
            
            if (provinceId == 0) {
                // Fallback detection for common names
                if (loc.contains("hà nội") || loc.contains("ha noi")) {
                    provinceId = 201; // Hà Nội
                } else if (loc.contains("hồ chí minh") || loc.contains("tphcm") || loc.contains("hcm")) {
                    provinceId = 202; // TP HCM
                } else if (loc.contains("đà nẵng") || loc.contains("da nang")) {
                    provinceId = 203; // Đà Nẵng
                }
            }
            
            if (provinceId == 0) {
                return locationIds; // Cannot resolve province
            }
            
            // 2. Resolve District ID
            int districtId = 0;
            String districtsJson = getDistricts(provinceId);
            com.fasterxml.jackson.databind.JsonNode dRoot = new com.fasterxml.jackson.databind.ObjectMapper().readTree(districtsJson);
            if (dRoot.has("data") && dRoot.get("data").isArray()) {
                for (com.fasterxml.jackson.databind.JsonNode dNode : dRoot.get("data")) {
                    String dName = dNode.get("DistrictName").asText().toLowerCase();
                    String cleanDName = dName.replace("quận", "").replace("huyện", "").replace("thị xã", "").replace("thành phố", "").trim();
                    if (loc.contains(dName) || (!cleanDName.isEmpty() && loc.contains(cleanDName))) {
                        districtId = dNode.get("DistrictID").asInt();
                        break;
                    }
                }
            }
            
            if (districtId == 0) {
                return locationIds; // Cannot resolve district
            }
            locationIds[0] = districtId;
            
            // 3. Resolve Ward Code
            String wardCode = "";
            String wardsJson = getWards(districtId);
            com.fasterxml.jackson.databind.JsonNode wRoot = new com.fasterxml.jackson.databind.ObjectMapper().readTree(wardsJson);
            if (wRoot.has("data") && wRoot.get("data").isArray()) {
                for (com.fasterxml.jackson.databind.JsonNode wNode : wRoot.get("data")) {
                    String wName = wNode.get("WardName").asText().toLowerCase();
                    String cleanWName = wName.replace("phường", "").replace("xã", "").replace("thị trấn", "").trim();
                    if (loc.contains(wName) || (!cleanWName.isEmpty() && loc.contains(cleanWName))) {
                        wardCode = wNode.get("WardCode").asText();
                        break;
                    }
                }
            }
            
            if (!wardCode.isEmpty()) {
                locationIds[1] = Integer.parseInt(wardCode);
            }
            
        } catch (Exception e) {
            System.err.println("Error resolving GHN location for listing: " + e.getMessage());
        }
        
        return locationIds;
    }

    public String calculateFee(Long listingId, int toDistrictId, String toWardCode) {
        if (!isConfigured()) {
            // Mock static fee based on district code
            int fee = (toDistrictId > 2000) ? 35000 : 25000;
            return "{\"code\":200,\"message\":\"Success\",\"data\":{\"total\":" + fee + "}}";
        }
        
        // Resolve seller location dynamically from listing address
        int fromDistrictId = 1454;
        String fromWardCode = "20101";
        if (listingId != null) {
            int[] sellerLoc = resolveSellerLocation(listingId);
            fromDistrictId = sellerLoc[0];
            fromWardCode = String.valueOf(sellerLoc[1]);
        }
        
        try {
            String jsonBody = "{" +
                    "\"from_district_id\":" + fromDistrictId + "," +
                    "\"from_ward_code\":\"" + fromWardCode + "\"," +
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

    public String calculateFeeRaw(int fromDistrictId, String fromWardCode, int toDistrictId, String toWardCode) {
        if (!isConfigured()) {
            int fee = (toDistrictId > 2000) ? 35000 : 25000;
            return "{\"code\":200,\"message\":\"Success\",\"data\":{\"total\":" + fee + "}}";
        }
        try {
            String jsonBody = "{" +
                    "\"from_district_id\":" + fromDistrictId + "," +
                    "\"from_ward_code\":\"" + fromWardCode + "\"," +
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

    public String createShippingOrderToHub(Order order, com.example.backend.enums.AppHub hub) {
        if (!isConfigured()) {
            return "{\"code\":200,\"message\":\"Success\",\"data\":{\"order_code\":\"GHNHUB" + order.getId() + "99\"}}";
        }
        try {
            int fromDistrictId = 1454;
            String fromWardCode = "20101";
            if (order.getListing() != null) {
                int[] sellerLoc = resolveSellerLocation(order.getListing().getId());
                fromDistrictId = sellerLoc[0];
                fromWardCode = String.valueOf(sellerLoc[1]);
            }

            String toName = hub.getLocationName();
            String toPhone = "0901234567"; // Placeholder hub admin phone
            String toAddress = hub.getAddress();
            int toDistrictId = hub.getDistrictId();
            String toWardCode = hub.getWardCode();

            String jsonBody = "{" +
                    "\"payment_type_id\":2," +
                    "\"note\":\"Giao hang ve Hub quan ly - Leg 1\"," +
                    "\"required_note\":\"KHONGCHOXEMHANG\"," +
                    "\"from_district_id\":" + fromDistrictId + "," +
                    "\"from_ward_code\":\"" + fromWardCode + "\"," +
                    "\"to_name\":\"" + toName.replace("\"", "\\\"") + "\"," +
                    "\"to_phone\":\"" + toPhone + "\"," +
                    "\"to_address\":\"" + toAddress.replace("\"", "\\\"") + "\"," +
                    "\"to_district_id\":" + toDistrictId + "," +
                    "\"to_ward_code\":\"" + toWardCode + "\"," +
                    "\"cod_amount\":0," +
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

    public String createShippingOrderToBuyer(Order order, com.example.backend.enums.AppHub hub) {
        if (!isConfigured()) {
            return "{\"code\":200,\"message\":\"Success\",\"data\":{\"order_code\":\"GHNBUY" + order.getId() + "99\"}}";
        }
        try {
            int fromDistrictId = hub.getDistrictId();
            String fromWardCode = hub.getWardCode();

            String toName = order.getReceiverName() != null ? order.getReceiverName() : "Receiver";
            String toPhone = order.getReceiverPhone() != null ? order.getReceiverPhone() : "0987654321";
            String toAddress = order.getShippingAddress() != null ? order.getShippingAddress() : "Address";
            int toDistrictId = order.getToDistrictId() != null ? order.getToDistrictId() : 1444;
            String toWardCode = order.getToWardCode() != null ? order.getToWardCode() : "20308";
            int codAmount = order.getPaymentMethod().equals("COD") ? order.getAmount().intValue() : 0;

            String jsonBody = "{" +
                    "\"payment_type_id\":2," +
                    "\"note\":\"Giao hang tu Hub den Nguoi mua - Leg 2\"," +
                    "\"required_note\":\"KHONGCHOXEMHANG\"," +
                    "\"from_district_id\":" + fromDistrictId + "," +
                    "\"from_ward_code\":\"" + fromWardCode + "\"," +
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

    public String getOrderDetails(String orderCode) {
        if (!isConfigured() || orderCode == null || orderCode.startsWith("GHNMOCK")) {
            return "{\"code\":200,\"message\":\"Success\",\"data\":{\"status\":\"delivered\"}}";
        }
        try {
            String jsonBody = "{\"order_code\":\"" + orderCode + "\"}";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(apiUrl + "/v2/shipping-order/detail"))
                    .header("Token", token)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
            return response.body();
        } catch (Exception e) {
            return "{\"code\":500,\"message\":\"" + e.getMessage() + "\"}";
    }

    public String createReturnShippingOrderToSeller(Order order, com.example.backend.enums.AppHub hub) {
        if (!isConfigured()) {
            return "{\"code\":200,\"message\":\"Success\",\"data\":{\"order_code\":\"GHNRET" + order.getId() + "99\"}}";
        }
        try {
            int fromDistrictId = hub.getDistrictId();
            String fromWardCode = hub.getWardCode();

            com.example.backend.entity.User seller = order.getSeller();
            String toName = (seller != null && seller.getFullName() != null) ? seller.getFullName() : "Seller";
            String toPhone = (seller != null && seller.getPhoneNumber() != null) ? seller.getPhoneNumber() : "0901234567";
            String toAddress = (order.getListing() != null && order.getListing().getLocation() != null) ? order.getListing().getLocation() : "Seller Address";

            int toDistrictId = 1454;
            String toWardCode = "20101";
            if (order.getListing() != null) {
                int[] sellerLoc = resolveSellerLocation(order.getListing().getId());
                toDistrictId = sellerLoc[0];
                toWardCode = String.valueOf(sellerLoc[1]);
            }

            String jsonBody = "{" +
                    "\"payment_type_id\":2," +
                    "\"note\":\"Hoan tra hang ve cho Nguoi ban - Leg 3\"," +
                    "\"required_note\":\"KHONGCHOXEMHANG\"," +
                    "\"from_district_id\":" + fromDistrictId + "," +
                    "\"from_ward_code\":\"" + fromWardCode + "\"," +
                    "\"to_name\":\"" + toName.replace("\"", "\\\"") + "\"," +
                    "\"to_phone\":\"" + toPhone + "\"," +
                    "\"to_address\":\"" + toAddress.replace("\"", "\\\"") + "\"," +
                    "\"to_district_id\":" + toDistrictId + "," +
                    "\"to_ward_code\":\"" + toWardCode + "\"," +
                    "\"cod_amount\":0," +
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


