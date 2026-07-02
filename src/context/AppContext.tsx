import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { User, Listing, Conversation } from '../types';
import { mockListings } from '../data/mockData';
import { loginUser, getCurrentUser, logout as logoutService } from '../services/authService';
import { toast } from 'sonner';

interface AppContextType {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;

  // Listings
  listings: Listing[];
  favoriteIds: string[];
  toggleFavorite: (listingId: string) => void;

  // Compare
  compareIds: string[];
  addToCompare: (listingId: string) => void;
  removeFromCompare: (listingId: string) => void;
  clearCompare: () => void;

  // Chat
  conversations: Conversation[];
  unreadCount: number;
  refreshUnreadCount: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [listings] = useState<Listing[]>(mockListings);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(['1', '5']);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [conversations] = useState<Conversation[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const refreshUnreadCount = async () => {
    if (!user?.id) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await fetch(`http://localhost:8080/api/chat/unread-count/${user.id}`);
      if (res.ok) {
        const count = await res.json();
        setUnreadCount(Number(count));
      }
    } catch (e) {
      console.error('Error fetching unread count:', e);
    }
  };

  useEffect(() => {
    refreshUnreadCount();
    if (user?.id) {
      const interval = setInterval(refreshUnreadCount, 15000);
      return () => clearInterval(interval);
    }
  }, [user?.id]);

  // Tải user từ localStorage khi app khởi động
  useEffect(() => {
    const loadUserFromStorage = async () => {
      try {
        const userData = await getCurrentUser();
        
        // Đồng bộ dữ liệu để trang giao diện dùng trường nào cũng chạy được
        if (userData && !('displayName' in userData) && 'fullName' in userData) {
          (userData as any).displayName = (userData as any).fullName;
        }
        
        setUser(userData);
      } catch (error) {
        console.error('Failed to load user from storage:', error);
        setUser(null);
      }
    };

    if (localStorage.getItem('userId') || localStorage.getItem('authToken')) {
      loadUserFromStorage();
    }
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    try {
      const response = await loginUser({ email, password });
      
      console.log('Login response:', response);
      
      if (!response.success) {
        throw new Error(response.message || 'Login failed');
      }

      if (response.id && response.email && response.fullName) {
        // Ép kiểu role về dạng 'admin' hoặc 'user' cho phù hợp với kiểu User
        const rawRole = (response as any).role || 'user';
        const userRole: 'user' | 'admin' = rawRole.toLowerCase() === 'admin' ? 'admin' : 'user';

        const userData: User = {
          id: response.id.toString(),
          email: response.email,
          fullName: response.fullName,
          phone: (response as any).phone || '',
          address: (response as any).address || '',
          role: userRole,
          active: (response as any).active ?? true,
          avatar: (response as any).avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${response.email}`,
          createdAt: new Date(),
        };
        setUser(userData);
        
        // Lưu thông tin vào localStorage để duy trì phiên đăng nhập khi F5/chuyển trang
        localStorage.setItem('userId', response.id.toString());

        localStorage.setItem('authToken', response.email); // Dùng tạm email làm token cho login thường

        return userData;
      } else {
        throw new Error('Invalid response format from login API');
      }
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  };


  const logout = () => {
    setUser(null);
    localStorage.removeItem('userId');
    localStorage.removeItem('authToken');
    logoutService();
  };

  const toggleFavorite = (listingId: string) => {
    setFavoriteIds(prev =>
      prev.includes(listingId)
        ? prev.filter(id => id !== listingId)
        : [...prev, listingId]
    );
  };

  const addToCompare = (listingId: string) => {
    if (compareIds.length >= 4) {
      toast.warning('Chỉ có thể so sánh tối đa 4 sản phẩm');
      return;
    }
    if (!compareIds.includes(listingId)) {
      setCompareIds(prev => [...prev, listingId]);
    }
  };

  const removeFromCompare = (listingId: string) => {
    setCompareIds(prev => prev.filter(id => id !== listingId));
  };

  const clearCompare = () => {
    setCompareIds([]);
  };

  const value: AppContextType = {
    user,
    isAuthenticated: !!user,
    login,
    logout,
    listings,
    favoriteIds,
    toggleFavorite,
    compareIds,
    addToCompare,
    removeFromCompare,
    clearCompare,
    conversations,
    unreadCount,
    refreshUnreadCount
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}