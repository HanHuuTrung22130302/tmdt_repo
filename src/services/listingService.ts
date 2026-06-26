import { Listing } from '../types';
import { SortByOption } from '../utils/filterUtils';

const API_BASE_URL = "http://localhost:8080/api";

export type OptionResponse = {
  id: number;
  name: string;
};

interface FetchListingsParams {
  page: number;
  size: number;
  search?: string;
  sortBy: SortByOption;
  minPrice?: number;
  maxPrice?: number;
  brands?: string[];
  conditions?: string[];
  ram?: string[];
  storage?: string[];
  locations?: string[];
  isBoosted?: boolean;
}

interface FetchListingsResponse {
  listings: Listing[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}

export const fetchListings = async (params: FetchListingsParams): Promise<FetchListingsResponse> => {
  try {
    const queryParams = new URLSearchParams();

    queryParams.append('page', params.page.toString());
    queryParams.append('size', params.size.toString());
    
    if (params.search) queryParams.append('search', params.search);
    if (params.sortBy) queryParams.append('sortBy', params.sortBy);
    if (params.minPrice) queryParams.append('minPrice', params.minPrice.toString());
    if (params.maxPrice) queryParams.append('maxPrice', params.maxPrice.toString());
    if (params.isBoosted !== undefined) queryParams.append('isBoosted', params.isBoosted.toString());

    if (params.brands) params.brands.forEach(b => queryParams.append('brands', b));
    if (params.conditions) params.conditions.forEach(c => queryParams.append('conditions', c));
    if (params.ram) params.ram.forEach(r => queryParams.append('ram', r));
    if (params.storage) params.storage.forEach(s => queryParams.append('storage', s));
    if (params.locations) params.locations.forEach(l => queryParams.append('locations', l));

    const response = await fetch(`${API_BASE_URL}/listings?${queryParams.toString()}`);

    if (!response.ok) {
      throw new Error('Failed to fetch listings from database');
    }

    const data = await response.json();

    return {
      listings: data.content,
      totalElements: data.totalElements,
      totalPages: data.totalPages,
      currentPage: data.number,
      pageSize: data.size,
    };
  } catch (error) {
    console.error('Error fetching listings:', error);
    throw new Error('Không thể tải danh sách. Vui lòng thử lại sau.');
  }
};

// Thêm định nghĩa kiểu phân trang chuẩn của Spring Boot
export type PaginatedResponse<T> = {
  content: T[];
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
};

// GỘP CHUNG VÀO TRONG OBJECT listingService
export const listingService = {
  createListing: async (formData: FormData) => {
    const response = await fetch(`${API_BASE_URL}/listings`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Đăng tin thất bại");
    }

    return response.json();
  },

  getCategories: async (): Promise<OptionResponse[]> => {
    const response = await fetch(`${API_BASE_URL}/categories`);

    if (!response.ok) {
      throw new Error("Không lấy được danh mục");
    }

    return response.json();
  },

  getBrands: async (): Promise<OptionResponse[]> => {
    const response = await fetch(`${API_BASE_URL}/brands`);

    if (!response.ok) {
      throw new Error("Không lấy được thương hiệu");
    }

    return response.json();
  },

  // ĐÃ DI CHUYỂN VÀO ĐÂY: Hàm lấy danh sách tin đăng của User
  getMyListings: async (userId: string, page = 0, size = 10) => {
    const response = await fetch(`${API_BASE_URL}/user-listings/${userId}?page=${page}&size=${size}`);
    
    if (!response.ok) {
      throw new Error("Không lấy được danh sách tin đăng");
    }
    
    return response.json();
  },

  // Thêm các hàm này vào bên trong object export const listingService = { ... } của file services/listingService.ts

  // Lấy chi tiết tin đăng theo ID để hiển thị lên form sửa
  getListingDetail: async (id: string) => {
    const response = await fetch(`${API_BASE_URL}/user-listings/detail/${id}`);
    if (!response.ok) {
      throw new Error("Không lấy được chi tiết tin đăng");
    }
    return response.json();
  },

  // Gửi FormData cập nhật tin đăng (PUT)
  updateListing: async (id: string, formData: FormData) => {
    const response = await fetch(`${API_BASE_URL}/user-listings/${id}`, {
      method: "PUT",
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Cập nhật tin đăng thất bại");
    }

    return response.json();
  },

  // Gửi request xóa tin đăng (DELETE)
  deleteListing: async (id: string, userId: string) => {
    const response = await fetch(`${API_BASE_URL}/user-listings/${id}?userId=${userId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || "Xóa tin đăng thất bại");
    }

    return response;
  }
};