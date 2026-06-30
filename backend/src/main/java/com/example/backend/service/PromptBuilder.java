package com.example.backend.service;

import com.example.backend.entity.Listing;
import com.example.backend.entity.ListingSpec;

public class PromptBuilder {

    public static String buildPrompt(Listing listing) {
        ListingSpec spec = listing.getSpec();
        String title = listing.getTitle() != null ? listing.getTitle() : "Laptop không rõ tên";
        String brand = listing.getBrand() != null ? listing.getBrand().getName() : "Không rõ";
        String category = listing.getCategory() != null ? listing.getCategory().getName() : "Không rõ";
        String price = listing.getPrice() != null ? listing.getPrice().toPlainString() + " VND" : "Không rõ";
        String description = listing.getDescription() != null ? listing.getDescription() : "";

        String model = spec != null && spec.getModel() != null ? spec.getModel() : "Không rõ";
        String cpu = spec != null && spec.getCpu() != null ? spec.getCpu() : "Không rõ";
        String ram = spec != null && spec.getRam() != null ? spec.getRam() : "Không rõ";
        String storage = spec != null && spec.getStorage() != null ? spec.getStorage() : "Không rõ";
        String gpu = spec != null && spec.getGpu() != null ? spec.getGpu() : "Không rõ";
        String screen = spec != null && spec.getScreen() != null ? spec.getScreen() : "Không rõ";
        String battery = spec != null && spec.getBattery() != null ? spec.getBattery() : "Không rõ";
        String weight = spec != null && spec.getWeight() != null ? spec.getWeight() : "Không rõ";
        String color = spec != null && spec.getColor() != null ? spec.getColor() : "Không rõ";
        String condition = spec != null && spec.getLaptopCondition() != null ? spec.getLaptopCondition() : "Không rõ";
        String warranty = spec != null && spec.getWarrantyInfo() != null ? spec.getWarrantyInfo() : "Không rõ";

        return "Hãy đóng vai một chuyên gia đánh giá laptop cũ chuyên nghiệp và khách quan.\n" +
                "Dựa vào thông tin chi tiết cấu hình và tình trạng của sản phẩm dưới đây để viết một bài đánh giá khách quan nhất:\n\n" +
                "- Tên sản phẩm: " + title + "\n" +
                "- Hãng sản xuất: " + brand + "\n" +
                "- Loại máy: " + category + "\n" +
                "- Giá bán rao bán: " + price + "\n" +
                "- Dòng máy (Model): " + model + "\n" +
                "- CPU: " + cpu + "\n" +
                "- RAM: " + ram + "\n" +
                "- Ổ cứng: " + storage + "\n" +
                "- GPU: " + gpu + "\n" +
                "- Màn hình: " + screen + "\n" +
                "- Pin: " + battery + "\n" +
                "- Trọng lượng: " + weight + "\n" +
                "- Màu sắc: " + color + "\n" +
                "- Tình trạng máy: " + condition + "\n" +
                "- Thông tin bảo hành: " + warranty + "\n" +
                "- Mô tả chi tiết từ người bán: " + description + "\n\n" +
                "YÊU CẦU ĐÁNH GIÁ:\n" +
                "1. Viết bằng tiếng Việt tự nhiên, trôi chảy.\n" +
                "2. Đánh giá khách quan dựa trên thông số kỹ thuật thực tế và mô tả. Không quảng cáo, không phóng đại, không đưa ra lời khuyên khuyên dụ 'có nên mua'.\n" +
                "3. Bài viết phải bao gồm đầy đủ các phần sau (sử dụng tiêu đề hoặc các đoạn rõ ràng):\n" +
                "   * Tổng quan sản phẩm\n" +
                "   * Thiết kế và ngoại hình\n" +
                "   * Hiệu năng thực tế\n" +
                "   * Khả năng đáp ứng cho học tập và văn phòng\n" +
                "   * Khả năng lập trình và làm việc kỹ thuật\n" +
                "   * Khả năng làm đồ họa và dựng video\n" +
                "   * Khả năng làm việc với AI/Machine Learning\n" +
                "   * Khả năng chơi game\n" +
                "   * Thời lượng pin (ước lượng dựa trên thông tin pin)\n" +
                "   * Các ưu điểm lớn\n" +
                "   * Những điểm cần lưu ý khi mua máy này\n" +
                "   * Đối tượng người dùng phù hợp nhất\n\n" +
                "Hãy bắt đầu bài đánh giá ngay dưới đây:";
    }
}
