

const API_BASE_URL = "http://localhost:8080/api";

export type OptionResponse = {
  id: number;
  name: string;
};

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
};

