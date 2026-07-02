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
  status: 'pending' | 'approved' | 'rejected' | 'sold' | 'available' | 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'HIDDEN' | 'SOLD' | 'EXPIRED';
  viewsCount: number;
  isBoosted: boolean;
  boostPackageName?: string;
  boostExpiresAt?: Date;
  orderStatus?: string;
  activeOrderId?: number;
  isSuspiciousAi?: boolean;
  aiSuspicionScore?: number;
  aiAnalysisReasons?: string;
  rejectionReason?: string;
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

export interface Order {
  id: number;
  buyer: User;
  seller: User;
  listing: Listing;
  amount: number;
  paymentMethod: string;
  receiverName: string;
  receiverPhone: string;
  shippingAddress: string;
  toDistrictId?: number;
  toWardCode?: string;
  note?: string;
  shippingCarrier?: string;
  shippingCode?: string;
  shippingFee: number;
  discountAmount?: number;
  status: 'PENDING_PAYMENT' | 'PAID_HOLDING' | 'PENDING_HUB_ASSIGNMENT' | 'SHIPPING_TO_HUB' | 'RECEIVED_AT_HUB' | 'REJECTED_AT_HUB' | 'SHIPPING' | 'COMPLETED' | 'CANCELLED' | 'RETURNING_TO_HUB' | 'RETURNED_TO_HUB' | 'RETURNING_TO_SELLER' | 'RETURNED_TO_SELLER';
  hubCode?: 'BAC' | 'TRUNG' | 'NAM';
  shippingCodeToHub?: string;
  shippingCodeToBuyer?: string;
  shippingFeeToHub?: number;
  shippingFeeToBuyer?: number;
  verificationReport?: string;
  verifiedAt?: string;
  shippingCodeReturnToSeller?: string;
  shippingFeeReturnToSeller?: number;
  returnVerificationReport?: string;
  returnedAt?: string;
  createdAt: string;
  updatedAt: string;
}

