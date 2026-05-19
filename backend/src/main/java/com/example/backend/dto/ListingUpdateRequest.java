package com.example.backend.dto;

import lombok.Getter;
import lombok.Setter;
import java.util.List;

@Getter
@Setter
public class ListingUpdateRequest extends ListingCreateRequest {

    // Danh sách các URL ảnh cũ mà user KHÔNG xóa (muốn giữ lại)
    private List<String> retainedImages;

}