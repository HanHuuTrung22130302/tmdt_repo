import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, Listing, Conversation } from '../types';
import { mockListings, currentUser } from '../data/mockData';

interface AppContextType {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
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
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(currentUser);
  const [listings] = useState<Listing[]>(mockListings);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(['1', '5']);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [conversations] = useState<Conversation[]>([]);

  const login = async (email: string, password: string) => {
    // Mock login
    await new Promise(resolve => setTimeout(resolve, 500));
    setUser(currentUser);
  };

  const logout = () => {
    setUser(null);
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
      alert('Chỉ có thể so sánh tối đa 4 sản phẩm');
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
    unreadCount: 3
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
