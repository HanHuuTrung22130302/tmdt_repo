import axios from 'axios';
import { Listing, User } from '../types';

const API_URL = 'http://localhost:8080/api/listings';

interface BackendUser {
  id: number;
  fullName?: string;
  email?: string;
}

interface BackendListing {
  id: number;
  title: string;
  brand: string;
  model: string;
  cpu: string;
  ram: string;
  storage: string;
  gpu?: string;
  screen?: string;
  condition: 'new' | 'like_new' | 'used' | 'refurbished';
  price: number;
  description: string;
  location: string;
  contactPhone: string;
  images: string[];
  status: 'pending' | 'approved' | 'rejected' | 'sold' | 'available';
  viewsCount: number;
  isBoosted: boolean;
  boostExpiresAt?: string;
  createdAt: string;
  updatedAt: string;
  user?: BackendUser;
}

interface BackendListingPageResponse {
  content: BackendListing[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export interface ListingQueryParams {
  page?: number;
  size?: number;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  brands?: string[];
  conditions?: string[];
  ram?: string[];
  storage?: string[];
  locations?: string[];
  sortBy?: 'newest' | 'price_low' | 'price_high' | 'popular';
}

const normalizeListing = (item: BackendListing): Listing => {
  const seller: User | undefined = item.user
    ? {
        id: String(item.user.id),
        email: item.user.email ?? '',
        fullName: item.user.fullName ?? '',
        phone: '',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${item.user.id}`,
        address: '',
        role: 'user',
        createdAt: new Date()
      }
    : undefined;

  return {
    id: String(item.id),
    userId: item.user ? String(item.user.id) : '',
    title: item.title,
    brand: item.brand,
    model: item.model,
    cpu: item.cpu,
    ram: item.ram,
    storage: item.storage,
    gpu: item.gpu,
    screen: item.screen,
    condition: item.condition,
    price: item.price,
    description: item.description,
    location: item.location,
    contactPhone: item.contactPhone,
    images: item.images,
    status: item.status,
    viewsCount: item.viewsCount,
    isBoosted: item.isBoosted,
    boostExpiresAt: item.boostExpiresAt ? new Date(item.boostExpiresAt) : undefined,
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
    seller
  };
};

export interface ListingPage {
  listings: Listing[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export const fetchListings = async (params: ListingQueryParams = {}): Promise<ListingPage> => {
  const searchParams = new URLSearchParams();

  if (params.page != null) searchParams.append('page', String(params.page));
  if (params.size != null) searchParams.append('size', String(params.size));
  if (params.search) searchParams.append('search', params.search);
  if (params.minPrice != null) searchParams.append('minPrice', String(params.minPrice));
  if (params.maxPrice != null) searchParams.append('maxPrice', String(params.maxPrice));
  if (params.sortBy) searchParams.append('sortBy', params.sortBy);
  params.brands?.forEach(value => searchParams.append('brands', value));
  params.conditions?.forEach(value => searchParams.append('conditions', value));
  params.ram?.forEach(value => searchParams.append('ram', value));
  params.storage?.forEach(value => searchParams.append('storage', value));
  params.locations?.forEach(value => searchParams.append('locations', value));

  const url = `${API_URL}?${searchParams.toString()}`;
  const response = await axios.get<BackendListingPageResponse>(url);

  return {
    listings: response.data.content.map(normalizeListing),
    totalElements: response.data.totalElements,
    totalPages: response.data.totalPages,
    page: response.data.page,
    size: response.data.size,
  };
};
