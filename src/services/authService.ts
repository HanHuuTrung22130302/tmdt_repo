import axios from 'axios';
import { User } from '../types';

const API_URL = 'http://localhost:8080/api/auth';

export interface AuthResponse {
  id: number;
  fullName: string;
  email: string;
  message: string;
  success: boolean;
  token?: string;      
}

export const registerUser = async (data: {
  fullName: string;
  email: string;
  password: string;
}) => {
  const response = await axios.post(`${API_URL}/register`, data);
  return response.data as AuthResponse;
};

export const loginUser = async (data: {
  email: string;
  password: string;
}) => {
  const response = await axios.post(`${API_URL}/login`, data);
  return response.data as AuthResponse;
};

// Lấy thông tin user hiện tại từ backend bằng userId bảo mật
export const getCurrentUser = async (): Promise<User> => {
  const token = localStorage.getItem('authToken');
  const userId = localStorage.getItem('userId');
  
  // NẾU KHÔNG CÓ USERID THÌ DỪNG LẠI LUÔN, TRÁNH GỌI SAI ĐƯỜNG DẪN /ME GÂY LỖI 404
  if (!userId) {
    throw new Error('No user ID found in storage');
  }

  const headers: any = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Ép endpoint luôn gọi qua ID người dùng cụ thể đã được phân quyền mở ở SecurityConfig
  const endpoint = `${API_URL}/user/${userId}`;
  
  try {
    const response = await axios.get(endpoint, { headers });
    
    console.log('Dữ liệu API getCurrentUser trả về thực tế:', response.data);
    
    const data = response.data;

    if (data) {
      const targetUser = data.user ? data.user : data;

      if (targetUser.id || targetUser.email) {
        // Sử dụng object any để lừa TypeScript vượt qua kiểm tra nghiêm ngặt trường displayName
        const baseUser: any = {
          id: (targetUser.id || userId || "").toString(),
          email: targetUser.email || "",
          fullName: targetUser.fullName || "",
          displayName: targetUser.fullName || "", // Đồng bộ trường hiển thị tên lên giao diện
          phone: targetUser.phone || '',
          address: targetUser.address || '',
          role: (targetUser.role || 'user').toLowerCase() === 'admin' ? 'admin' : 'user',
          active: targetUser.active ?? true,
          avatar: targetUser.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${targetUser.email || 'default'}`,
          createdAt: new Date(targetUser.createdAt || Date.now()),
        };

        return baseUser as User;
      }
    }
    
    throw new Error('Invalid user data format from server');
  } catch (error) {
    console.error('Error fetching current user:', error);
    throw error;
  }
};

// Logout
export const logout = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userId');
  localStorage.removeItem('userEmail');
};

export interface GoogleLoginResponse {
  id: number;
  fullName: string;
  email: string;
  avatar?: string;
  jwtToken?: string;
  message?: string;
  success?: boolean;
  isNewUser?: boolean;
}

const getGoogleAuthErrorMessage = (error: any) => {
  const serverMessage = error?.response?.data?.message;
  if (typeof serverMessage === 'string' && serverMessage.trim()) {
    return serverMessage;
  }
  if (typeof error?.response?.data === 'string' && error.response.data.trim()) {
    return error.response.data;
  }
  return error?.message || 'Google authentication failed';
};

const googleAuthRequest = async (endpoint: string, token: string) => {
  try {
    const response = await axios.post(`${API_URL}/${endpoint}`, { token });
    return response.data as GoogleLoginResponse;
  } catch (error) {
    throw new Error(getGoogleAuthErrorMessage(error));
  }
};

export const googleLogin = async (token: string) => {
  return googleAuthRequest('google-login', token);
};

export const googleRegister = async (token: string) => {
  return googleAuthRequest('google-register', token);
};