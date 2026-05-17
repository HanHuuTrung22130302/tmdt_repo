const API_BASE_URL = "http://localhost:8080/api";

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
};