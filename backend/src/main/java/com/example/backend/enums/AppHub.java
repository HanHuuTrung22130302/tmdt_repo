package com.example.backend.enums;

import lombok.Getter;

@Getter
public enum AppHub {
    BAC("Miền Bắc", "Đại học Bách Khoa Hà Nội", 1444, "20106", "Số 1 Đại Cồ Việt, Bách Khoa, Hai Bà Trưng, Hà Nội"),
    TRUNG("Miền Trung", "Đại học Đà Nẵng", 1445, "20205", "41 Lê Duẩn, Hải Châu, Đà Nẵng"),
    NAM("Miền Nam", "Đại học Nông Lâm TP.HCM", 1462, "21611", "Đường Quốc lộ 1A, Linh Trung, Thủ Đức, TP. Hồ Chí Minh");

    private final String name;
    private final String locationName;
    private final int districtId;
    private final String wardCode;
    private final String address;

    AppHub(String name, String locationName, int districtId, String wardCode, String address) {
        this.name = name;
        this.locationName = locationName;
        this.districtId = districtId;
        this.wardCode = wardCode;
        this.address = address;
    }
}
