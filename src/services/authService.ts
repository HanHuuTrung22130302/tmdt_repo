import axios from 'axios';
import { User } from '../types';

const API_URL = 'http://localhost:8080/api/auth';

export interface AuthResponse {
  id: number;
  fullName: string;
  email: string;
  message: string;
  success: boolean;
}

export const registerUser = async (data: {
  fullName: string;
  email: string;
  password: string;
}) => {

  const response = await axios.post(
    `${API_URL}/register`,
    data
  );

  return response.data as AuthResponse;
};

export const loginUser = async (data: {
  email: string;
  password: string;
}) => {

  const response = await axios.post(
    `${API_URL}/login`,
    data
  );

  return response.data as AuthResponse;
};

// Lấy thông tin user hiện tại từ backend
export const getCurrentUser = async (): Promise<User> => {
  const token = localStorage.getItem('authToken');
  const userId = localStorage.getItem('userId');
  
  if (!userId && !token) {
    throw new Error('No user logged in');
  }

  const headers: any = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const endpoint = userId ? `${API_URL}/user/${userId}` : `${API_URL}/me`;
  
  try {
    const response = await axios.get(endpoint, { headers });
    
    // Handle different response formats from backend
    if (response.data && response.data.id) {
      return {
        id: response.data.id.toString(),
        email: response.data.email,
        fullName: response.data.fullName,
        phone: response.data.phone || '',
        address: response.data.address || '',
        role: response.data.role || 'user',
        avatar: response.data.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${response.data.email}`,
        createdAt: new Date(response.data.createdAt || Date.now()),
      };
    } else if (response.data && response.data.user && response.data.user.id) {
      return {
        id: response.data.user.id.toString(),
        email: response.data.user.email,
        fullName: response.data.user.fullName,
        phone: response.data.user.phone || '',
        address: response.data.user.address || '',
        role: response.data.user.role || 'user',
        avatar: response.data.user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${response.data.user.email}`,
        createdAt: new Date(response.data.user.createdAt || Date.now()),
      };
    } else {
      throw new Error('Invalid user data format from server');
    }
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

export const googleLogin = async (token: string) => {
  const response = await axios.post(`${API_URL}/google-login`, { token });
  return response.data as GoogleLoginResponse;
};

export const googleRegister = async (token: string) => {
  const response = await axios.post(`${API_URL}/google-register`, { token });
  return response.data as GoogleLoginResponse;
};