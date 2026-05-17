import { useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import {
  FilterParams,
  SortByOption,
  filtersToQueryString,
  queryStringToFilters,
  countActiveFilters,
} from '../utils/filterUtils';

interface UseFilterSortReturn {
  filters: FilterParams;
  sortBy: SortByOption;
  page: number;
  searchQuery: string;
  activeFilterCount: number;
  
  // Filter actions
  setFilters: (filters: FilterParams) => void;
  updateFilter: (key: keyof FilterParams, value: any) => void;
  toggleArrayFilter: (key: keyof FilterParams, value: string) => void;
  clearFilters: () => void;
  
  // Sort actions
  setSortBy: (sort: SortByOption) => void;
  
  // Search actions
  setSearchQuery: (search: string) => void;
  
  // Pagination actions
  setPage: (page: number) => void;
}

/**
 * Custom hook để quản lý filter, sort, search, và pagination
 * Tự động đồng bộ với URL query parameters
 */
export const useFilterSort = (): UseFilterSortReturn => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFiltersState] = useState<FilterParams>({});
  const [sortBy, setSortByState] = useState<SortByOption>('newest');
  const [page, setPageState] = useState(0);
  const [searchQuery, setSearchQueryState] = useState('');

  // Initialize from URL on mount
  useEffect(() => {
    const { filters: urlFilters, sortBy: urlSort, page: urlPage } = queryStringToFilters(searchParams);
    setFiltersState(urlFilters);
    setSortByState(urlSort);
    setPageState(urlPage);
    setSearchQueryState(urlFilters.search || '');
  }, []);

  // Sync to URL whenever filters change
  const syncToUrl = useCallback((newFilters: FilterParams, newSort: SortByOption, newPage: number, newSearch: string) => {
    const updatedFilters = { ...newFilters, search: newSearch };
    const params = filtersToQueryString(updatedFilters, newSort, newPage);
    setSearchParams(params);
  }, [setSearchParams]);

  const setFilters = useCallback((newFilters: FilterParams) => {
    setFiltersState(newFilters);
    syncToUrl(newFilters, sortBy, 0, searchQuery);
    setPageState(0);
  }, [sortBy, searchQuery, syncToUrl]);

  const updateFilter = useCallback((key: keyof FilterParams, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
  }, [filters, setFilters]);

  const toggleArrayFilter = useCallback((key: keyof FilterParams, value: string) => {
    const currentArray = (filters[key] as string[]) || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(v => v !== value)
      : [...currentArray, value];
    updateFilter(key, newArray);
  }, [filters, updateFilter]);

  const clearFilters = useCallback(() => {
    const emptyFilters: FilterParams = {};
    setFiltersState(emptyFilters);
    setSearchQueryState('');
    setSortByState('newest');
    setPageState(0);
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  const setSortBy = useCallback((newSort: SortByOption) => {
    setSortByState(newSort);
    syncToUrl(filters, newSort, 0, searchQuery);
    setPageState(0);
  }, [filters, searchQuery, syncToUrl]);

  const setSearchQuery = useCallback((newSearch: string) => {
    setSearchQueryState(newSearch);
    const newFilters = { ...filters, search: newSearch };
    syncToUrl(newFilters, sortBy, 0, newSearch);
    setPageState(0);
  }, [filters, sortBy, syncToUrl]);

  const setPage = useCallback((newPage: number) => {
    setPageState(newPage);
    syncToUrl(filters, sortBy, newPage, searchQuery);
  }, [filters, sortBy, searchQuery, syncToUrl]);

  return {
    filters,
    sortBy,
    page,
    searchQuery,
    activeFilterCount: countActiveFilters(filters) + (searchQuery ? 1 : 0),
    setFilters,
    updateFilter,
    toggleArrayFilter,
    clearFilters,
    setSortBy,
    setSearchQuery,
    setPage,
  };
};
