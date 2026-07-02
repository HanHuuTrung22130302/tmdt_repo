package com.example.backend.service;

import com.example.backend.dto.ListingResponse;
import com.example.backend.entity.Listing;
import com.example.backend.enums.ListingStatus;
import com.example.backend.repository.ListingRepository;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AiService {

    private final ListingRepository listingRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ai.service.url:http://localhost:8000}")
    private String aiServiceUrl;

    public List<ListingResponse> getSimilarListings(Long listingId) {
        // Fetch all approved listings
        List<Listing> allListings = listingRepository.findAll(); // Optimization: should fetch only active
        
        List<ProductData> products = allListings.stream().map(l -> {
            String textContent = l.getTitle() + " " + 
                               (l.getDescription() != null ? l.getDescription() : "") + " " +
                               (l.getCategory() != null ? l.getCategory().getName() : "") + " " +
                               (l.getBrand() != null ? l.getBrand().getName() : "");
            return new ProductData(l.getId(), textContent);
        }).collect(Collectors.toList());

        RecommendRequest request = new RecommendRequest(listingId, products, 5);

        try {
            RecommendResponse response = restTemplate.postForObject(
                    aiServiceUrl + "/api/recommend",
                    request,
                    RecommendResponse.class
            );

            if (response != null && response.getSimilar_product_ids() != null) {
                return listingRepository.findAllById(response.getSimilar_product_ids())
                        .stream()
                        .map(ListingResponse::fromEntity)
                        .collect(Collectors.toList());
            }
        } catch (Exception e) {
            System.err.println("Error calling AI service for recommendation: " + e.getMessage());
        }
        
        return List.of();
    }

    public ChatResponse chatWithBot(String message) {
        ChatRequest request = new ChatRequest(message);
        try {
            ChatResponse response = restTemplate.postForObject(
                    aiServiceUrl + "/api/chat",
                    request,
                    ChatResponse.class
            );

            if (response != null && "search_product".equals(response.getIntent()) && response.getEntities() != null) {
                Map<String, Object> entities = response.getEntities();
                String brand = (String) entities.get("brand");
                String category = (String) entities.get("category");
                Number maxPriceNum = (Number) entities.get("max_price");
                Double maxPrice = maxPriceNum != null ? maxPriceNum.doubleValue() : null;

                List<Listing> matchedListings = listingRepository.findAll().stream()
                        .filter(l -> l.getStatus() == ListingStatus.APPROVED)
                        .filter(l -> brand == null || (l.getBrand() != null && brand.equalsIgnoreCase(l.getBrand().getName())))
                        .filter(l -> {
                            if (category == null) return true;
                            if (l.getCategory() == null) return false;
                            String dbCat = l.getCategory().getName().toLowerCase();
                            String sCat = category.toLowerCase();
                            if (dbCat.equals(sCat)) return true;
                            if (sCat.equals("phone") && (dbCat.contains("điện thoại") || dbCat.contains("phone"))) return true;
                            if (sCat.equals("laptop") && (dbCat.contains("laptop") || dbCat.contains("máy tính"))) return true;
                            return dbCat.contains(sCat) || sCat.contains(dbCat);
                        })
                        .filter(l -> maxPrice == null || (l.getPrice() != null && l.getPrice().doubleValue() <= maxPrice))
                        .limit(3)
                        .collect(Collectors.toList());

                if (!matchedListings.isEmpty()) {
                    List<ListingResponse> listingResponses = matchedListings.stream()
                            .map(ListingResponse::fromEntity)
                            .collect(Collectors.toList());
                    response.setProducts(listingResponses);
                    response.setReply(response.getReply() + "\n\nTôi tìm thấy một số sản phẩm phù hợp trong cửa hàng dưới đây:");
                } else {
                    response.setReply(response.getReply() + "\n\nTiếc quá, hiện tại cửa hàng chưa có sản phẩm nào khớp hoàn toàn với yêu cầu này của bạn.");
                }
            }

            return response;
        } catch (Exception e) {
            System.err.println("Error calling AI service for chat: " + e.getMessage());
            ChatResponse fallback = new ChatResponse();
            fallback.setIntent("UNKNOWN");
            fallback.setReply("Hệ thống AI đang bảo trì, vui lòng thử lại sau.");
            return fallback;
        }
    }

    /**
     * Gợi ý giá sản phẩm dựa trên thông tin sản phẩm và % độ mới.
     * Flow: Lấy sản phẩm tương tự từ DB → gửi giá sang Python → nhận giá gợi ý.
     */
    public PriceSuggestResponse suggestPrice(PriceSuggestRequest req) {
        // Lấy sản phẩm tương tự: cùng brand hoặc cùng category, đã được duyệt
        List<Listing> comparables = listingRepository.findAll().stream()
                .filter(l -> l.getStatus() == ListingStatus.APPROVED)
                .filter(l -> {
                    boolean brandMatch = req.getBrand() != null && !req.getBrand().isBlank()
                            && l.getBrand() != null
                            && req.getBrand().equalsIgnoreCase(l.getBrand().getName());
                    boolean categoryMatch = req.getCategory() != null && !req.getCategory().isBlank()
                            && l.getCategory() != null
                            && l.getCategory().getName().toLowerCase().contains(req.getCategory().toLowerCase());
                    return brandMatch || categoryMatch;
                })
                .collect(Collectors.toList());

        List<Double> comparablePrices = comparables.stream()
                .filter(l -> l.getPrice() != null)
                .map(l -> l.getPrice().doubleValue())
                .collect(Collectors.toList());

        // Gửi sang Python AI service
        Map<String, Object> pythonReq = Map.of(
                "comparable_prices", comparablePrices,
                "condition_percent", req.getConditionPercent(),
                "brand", req.getBrand() != null ? req.getBrand() : "",
                "category", req.getCategory() != null ? req.getCategory() : "",
                "cpu", req.getCpu() != null ? req.getCpu() : "",
                "ram", req.getRam() != null ? req.getRam() : "",
                "storage", req.getStorage() != null ? req.getStorage() : ""
        );

        try {
            PriceSuggestResponse response = restTemplate.postForObject(
                    aiServiceUrl + "/api/price-suggest",
                    pythonReq,
                    PriceSuggestResponse.class
            );
            if (response != null) {
                response.setComparableCount(comparablePrices.size());
                return response;
            }
        } catch (Exception e) {
            System.err.println("Error calling AI price-suggest: " + e.getMessage());
        }

        // Fallback nếu AI service không phản hồi
        PriceSuggestResponse fallback = new PriceSuggestResponse();
        fallback.setError("AI service không phản hồi. Vui lòng thử lại.");
        fallback.setComparableCount(comparablePrices.size());
        return fallback;
    }

    /**
     * Gửi tin đăng sang Flask AI service để kiểm tra lừa đảo/spam.
     */
    @org.springframework.transaction.annotation.Transactional
    public void verifyListing(Listing detachedListing) {
        if (detachedListing == null || detachedListing.getId() == null) return;

        Listing listing = listingRepository.findById(detachedListing.getId())
                .orElse(detachedListing);

        List<Listing> comparables = listingRepository.findAll().stream()
                .filter(l -> l.getStatus() == ListingStatus.APPROVED)
                .filter(l -> !l.getId().equals(listing.getId())) // bỏ qua chính nó
                .filter(l -> {
                    boolean brandMatch = listing.getBrand() != null
                            && l.getBrand() != null
                            && listing.getBrand().getId().equals(l.getBrand().getId());
                    boolean categoryMatch = listing.getCategory() != null
                            && l.getCategory() != null
                            && listing.getCategory().getId().equals(l.getCategory().getId());
                    return brandMatch || categoryMatch;
                })
                .collect(Collectors.toList());

        List<Double> comparablePrices = comparables.stream()
                .filter(l -> l.getPrice() != null)
                .map(l -> l.getPrice().doubleValue())
                .collect(Collectors.toList());

        List<String> imageUrls = listing.getImages().stream()
                .map(com.example.backend.entity.ListingImage::getImageUrl)
                .collect(Collectors.toList());

        VerifyListingRequest pythonReq = new VerifyListingRequest(
                listing.getTitle(),
                listing.getDescription() != null ? listing.getDescription() : "",
                listing.getPrice() != null ? listing.getPrice().doubleValue() : 0.0,
                listing.getBrand() != null ? listing.getBrand().getName() : "",
                listing.getCategory() != null ? listing.getCategory().getName() : "",
                comparablePrices,
                imageUrls
        );

        try {
            VerifyListingResponse response = restTemplate.postForObject(
                    aiServiceUrl + "/api/verify-listing",
                    pythonReq,
                    VerifyListingResponse.class
            );

            if (response != null) {
                listing.setIsSuspiciousAi(response.isSuspicious());
                listing.setAiSuspicionScore(response.getSuspicionScore());
                
                if (response.getReasons() != null && !response.getReasons().isEmpty()) {
                    listing.setAiAnalysisReasons(String.join(", ", response.getReasons()));
                } else {
                    listing.setAiAnalysisReasons(null);
                }
                
                listingRepository.save(listing);
            }
        } catch (Exception e) {
            System.err.println("Error calling AI verify-listing: " + e.getMessage());
            // Fallback an toàn
            listing.setIsSuspiciousAi(false);
            listing.setAiSuspicionScore(0.0);
            listing.setAiAnalysisReasons(null);
            listingRepository.save(listing);
        }
    }

    // DTOs for AI Service communication
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerifyListingRequest {
        private String title;
        private String description;
        private double price;
        private String brand;
        private String category;

        @com.fasterxml.jackson.annotation.JsonProperty("comparable_prices")
        private List<Double> comparable_prices;

        @com.fasterxml.jackson.annotation.JsonProperty("image_urls")
        private List<String> image_urls;
    }

    @Data
    @NoArgsConstructor
    public static class VerifyListingResponse {
        @com.fasterxml.jackson.annotation.JsonProperty("is_suspicious")
        private boolean isSuspicious;

        @com.fasterxml.jackson.annotation.JsonProperty("suspicion_score")
        private double suspicionScore;

        private List<String> reasons;
    }

    @Data
    static class ProductData {
        private Long id;
        private String text_content;
        
        public ProductData(Long id, String text_content) {
            this.id = id;
            this.text_content = text_content;
        }
    }

    @Data
    static class RecommendRequest {
        private Long target_id;
        private List<ProductData> products;
        private int top_k;
        
        public RecommendRequest(Long target_id, List<ProductData> products, int top_k) {
            this.target_id = target_id;
            this.products = products;
            this.top_k = top_k;
        }
    }

    @Data
    static class RecommendResponse {
        private Long target_id;
        private List<Long> similar_product_ids;
    }

    @Data
    static class ChatRequest {
        private String message;
        public ChatRequest(String message) { this.message = message; }
    }

    @Data
    public static class ChatResponse {
        private String intent;
        private Map<String, Object> entities;
        private String reply;
        private List<ListingResponse> products;
    }

    // ---- Price Suggestion DTOs ----
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceSuggestRequest {
        private String brand;
        private String category;
        private String cpu;
        private String ram;
        private String storage;
        private double conditionPercent; // 0-100
    }

    @Data
    @NoArgsConstructor
    public static class PriceSuggestResponse {
        private Double suggested_price;
        private Double price_min;
        private Double price_max;
        private Double condition_factor;
        private Double condition_percent;
        private String condition_description;
        private Integer comparable_count;
        private Double market_median;
        private Double market_avg;
        private Double market_min;
        private Double market_max;
        private String confidence;
        private String confidence_vn;
        private String reasoning;
        private String error;

        public void setComparableCount(int count) {
            this.comparable_count = count;
        }
    }
}
