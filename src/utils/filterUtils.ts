import { Listing } from '../types';

export interface FilterParams {
  minPrice?: number;
  maxPrice?: number;
  brands?: string[];
  conditions?: string[];
  ram?: string[];
  storage?: string[];
  locations?: string[];
  search?: string;
}

export type SortByOption = 'newest' | 'price_low' | 'price_high' | 'popular';

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price_low', label: 'Giá thấp đến cao' },
  { value: 'price_high', label: 'Giá cao đến thấp' },
  { value: 'popular', label: 'Xem nhiều nhất' }
] as const;

/**
 * Áp dụng bộ lọc cho danh sách listings
 */
export const applyFilters = (listings: Listing[], filters: FilterParams): Listing[] => {
  return listings.filter(listing => {
    // Filter by search
    if (filters.search && filters.search.trim()) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = 
        listing.title.toLowerCase().includes(searchLower) ||
        listing.brand.toLowerCase().includes(searchLower) ||
        listing.model.toLowerCase().includes(searchLower) ||
        listing.description.toLowerCase().includes(searchLower);
      
      if (!matchesSearch) return false;
    }

    // Filter by price
    if (filters.minPrice !== undefined && listing.price < filters.minPrice) {
      return false;
    }
    if (filters.maxPrice !== undefined && listing.price > filters.maxPrice) {
      return false;
    }

    // Filter by brand
    if (filters.brands && filters.brands.length > 0 && !filters.brands.includes(listing.brand)) {
      return false;
    }

    // Filter by condition
    if (filters.conditions && filters.conditions.length > 0 && !filters.conditions.includes(listing.condition)) {
      return false;
    }

    // Filter by RAM
    if (filters.ram && filters.ram.length > 0 && !filters.ram.includes(listing.ram)) {
      return false;
    }

    // Filter by storage
    if (filters.storage && filters.storage.length > 0 && !filters.storage.includes(listing.storage)) {
      return false;
    }

    // Filter by location
    if (filters.locations && filters.locations.length > 0 && !filters.locations.includes(listing.location)) {
      return false;
    }

    return true;
  });
};

/**
 * Sắp xếp danh sách listings theo tiêu chí
 */
export const applySorting = (listings: Listing[], sortBy: SortByOption): Listing[] => {
  const sorted = [...listings];

  switch (sortBy) {
    case 'newest':
      return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    case 'price_low':
      return sorted.sort((a, b) => a.price - b.price);
    
    case 'price_high':
      return sorted.sort((a, b) => b.price - a.price);
    
    case 'popular':
      return sorted.sort((a, b) => b.viewsCount - a.viewsCount);
    
    default:
      return sorted;
  }
};

/**
 * Chuyển đổi filter object thành query string
 */
export const filtersToQueryString = (
  filters: FilterParams,
  sortBy: SortByOption,
  page: number
): URLSearchParams => {
  const params = new URLSearchParams();

  if (filters.minPrice !== undefined) params.append('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.append('maxPrice', String(filters.maxPrice));
  if (filters.search) params.append('search', filters.search);
  if (filters.brands?.length) params.append('brands', filters.brands.join(','));
  if (filters.conditions?.length) params.append('conditions', filters.conditions.join(','));
  if (filters.ram?.length) params.append('ram', filters.ram.join(','));
  if (filters.storage?.length) params.append('storage', filters.storage.join(','));
  if (filters.locations?.length) params.append('locations', filters.locations.join(','));
  
  params.append('sortBy', sortBy);
  params.append('page', String(page));

  return params;
};

/**
 * Chuyển đổi query string thành filter object
 */
export const queryStringToFilters = (searchParams: URLSearchParams): {
  filters: FilterParams;
  sortBy: SortByOption;
  page: number;
} => {
  const filters: FilterParams = {
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    search: searchParams.get('search') || undefined,
    brands: searchParams.get('brands')?.split(',').filter(Boolean) || [],
    conditions: searchParams.get('conditions')?.split(',').filter(Boolean) || [],
    ram: searchParams.get('ram')?.split(',').filter(Boolean) || [],
    storage: searchParams.get('storage')?.split(',').filter(Boolean) || [],
    locations: searchParams.get('locations')?.split(',').filter(Boolean) || [],
  };

  const sortBy = (searchParams.get('sortBy') as SortByOption) || 'newest';
  const page = Number(searchParams.get('page')) || 0;

  return { filters, sortBy, page };
};

/**
 * Tính số lượng bộ lọc hoạt động
 */
export const countActiveFilters = (filters: FilterParams): number => {
  let count = 0;

  if (filters.minPrice !== undefined) count++;
  if (filters.maxPrice !== undefined) count++;
  if (filters.search) count++;
  if (filters.brands?.length) count++;
  if (filters.conditions?.length) count++;
  if (filters.ram?.length) count++;
  if (filters.storage?.length) count++;
  if (filters.locations?.length) count++;

  return count;
};
