package com.example.backend.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@Service
public class CloudinaryService {

    @Autowired
    private Cloudinary cloudinary;

    public String uploadImage(MultipartFile file) throws IOException {
        // Tham số "folder" giúp bạn tạo thư mục trên Cloudinary cho gọn gàng (ví dụ: laptop_images)
        Map uploadResult = cloudinary.uploader().upload(file.getBytes(),
                ObjectUtils.asMap("folder", "laptop_images"));

        // Trả về URL an toàn (https) của bức ảnh sau khi upload thành công
        return uploadResult.get("secure_url").toString();
    }
}