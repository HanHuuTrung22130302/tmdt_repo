export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  avatar?: string;
  address: string;
  role: 'user' | 'admin';
  active: boolean;
  createdAt: Date;
}

export interface Listing {
  id: string;
  userId: string;
  title: string;
  brand: string;
  brandName?: string;
  model: string;
  cpu: string;
  ram: string;
  storage: string;
  gpu?: string;
  screen?: string;
  battery?: string;
  weight?: string;
  color?: string;
  warrantyInfo?: string;
  condition: 'new' | 'like_new' | 'used' | 'refurbished';

  price: number;
  description: string;
  location: string;
  contactPhone: string;
  thumbnailUrl?: string;
  images: string[];
  status: 'pending' | 'approved' | 'rejected' | 'sold' | 'available';
  viewsCount: number;
  isBoosted: boolean;
  boostPackageName?: string;
  boostExpiresAt?: Date;
  orderStatus?: string;
  activeOrderId?: number;
  createdAt: Date;
  updatedAt: Date;
  aiDescription?: string;

  seller?: User;
}


export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  isRead: boolean;
  createdAt: Date;
}

export interface Conversation {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  lastMessageAt: Date;
  listing?: Listing;
  buyer?: User;
  seller?: User;
  messages?: Message[];
  unreadCount?: number;
}

export interface BoostPackage {
  id: string;
  name: string;
  duration: number; // days
  price: number;
  features: string[];
  color: string;
}

export interface FilterOptions {
  brands: string[];
  minPrice: number;
  maxPrice: number;
  conditions: string[];
  locations: string[];
  ram: string[];
  storage: string[];
  sortBy: 'newest' | 'price_low' | 'price_high' | 'popular';
}
