package com.example.backend.service;

import com.example.backend.dto.ListingCreateRequest;
import com.example.backend.entity.Listing;
import com.example.backend.entity.User;
import com.example.backend.repository.ListingRepository;
import com.example.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public class ListingService {

    @Autowired
    private ListingRepository listingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CloudinaryService cloudinaryService;

    public Listing createListing(ListingCreateRequest request, Long userId) throws IOException {
        // 1. Tìm User đang đăng tin (giả sử lấy từ Token bảo mật, ở đây truyền ID tạm)
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Upload tất cả hình ảnh lên Cloudinary và gom các URL lại
        List<String> imageUrls = new ArrayList<>();
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            for (MultipartFile file : request.getImages()) {
                String url = cloudinaryService.uploadImage(file);
                imageUrls.add(url);
            }
        }

        // 3. Map dữ liệu từ DTO sang Entity
        Listing listing = new Listing();
        listing.setUser(user);
        listing.setTitle(request.getTitle());
        listing.setBrand(request.getBrand());
        listing.setModel(request.getModel());
        listing.setCpu(request.getCpu());
        listing.setRam(request.getRam());
        listing.setStorage(request.getStorage());
        listing.setGpu(request.getGpu());
        listing.setScreen(request.getScreen());
        listing.setCondition(request.getCondition());
        listing.setPrice(request.getPrice());
        listing.setDescription(request.getDescription());
        listing.setLocation(request.getLocation());
        listing.setContactPhone(request.getContactPhone());
        listing.setImages(imageUrls);

        // Mặc định khi mới đăng, status là "pending" (chờ duyệt)
        listing.setStatus("pending");

        // 4. Lưu vào Database
        return listingRepository.save(listing);
    }
}