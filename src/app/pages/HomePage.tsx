import { useEffect, useState, useMemo } from 'react';
import { TrendingUp, Zap, ArrowRight } from 'lucide-react';
import { ListingCard } from '../components/listings/ListingCard';
import { ListingFilters } from '../components/listings/ListingFiltersRefactored';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../components/ui/pagination';
import { Link } from 'react-router';
import { fetchListings } from '../../services/listingService';
import { SORT_OPTIONS } from '../../utils/filterUtils';
import { useFilterSort } from '../../hooks/useFilterSort';
import { Listing } from '../../types';
import React from 'react';
import { useApp } from '../../context/AppContext';


const PAGE_SIZE = 12;

export default function HomePage() {
  const { user, isAuthenticated } = useApp();
  console.log('HomePage - user:', user, 'isAuthenticated:', isAuthenticated);

  const {
    filters,
    sortBy,
    page,
    searchQuery,
    activeFilterCount,
    setFilters,
    setSortBy,
    setSearchQuery,
    setPage,
    clearFilters,
  } = useFilterSort();

  const [listings, setListings] = useState<Listing[]>([]);
  const [boostedListings, setBoostedListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const totalListings = totalItems;
  const showEmptyState = !loading && totalItems === 0;

  const getVisiblePageNumbers = () => {
    const pages = [];
    const delta = 2;
    const left = Math.max(0, page - delta);
    const right = Math.min(totalPages - 1, page + delta);

    for (let i = left; i <= right; i += 1) {
      pages.push(i);
    }
    return pages;
  };

  useEffect(() => {
    // Debounce: Chờ người dùng dừng gõ 500ms rồi mới gọi API
    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      setError('');

      try {
        const result = await fetchListings({
          page,
          size: PAGE_SIZE,
          search: searchQuery,
          sortBy,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          brands: filters.brands,
          conditions: filters.conditions,
          ram: filters.ram,
          storage: filters.storage,
          locations: filters.locations,
          isBoosted: false
        });


        setListings(result.listings);
        setTotalItems(result.totalElements);
        setTotalPages(result.totalPages);

        // Fetch boosted listings (page 0, size 6, matching current filters)
        const boostedResult = await fetchListings({
          page: 0,
          size: 6,
          search: searchQuery,
          sortBy: 'newest',
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          brands: filters.brands,
          conditions: filters.conditions,
          ram: filters.ram,
          storage: filters.storage,
          locations: filters.locations,
          isBoosted: true
        });
        setBoostedListings(boostedResult.listings);
      } catch (fetchError) {
        setError('Không thể tải danh sách. Vui lòng thử lại sau.');
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [filters, searchQuery, sortBy, page]);


  return (
    <div className="min-h-screen bg-gray-50">

      {/* HERO */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">
              Mua bán laptop cũ uy tín, an toàn
            </h1>
            <p className="text-xl text-blue-100 mb-6 max-w-2xl mx-auto">
              Tìm ngay laptop phù hợp với nhu cầu của bạn: từ học tập, văn phòng đến gaming và thiết kế.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
              <button
                onClick={() => setSearchQuery('')}
                className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
              >
                Tìm ngay
              </button>
              <Link
                to="/create-listing"
                className="px-6 py-3 border border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
              >
                Đăng tin ngay
              </Link>
              {isAuthenticated && (
    <Link
      to="/orders"
      className="px-6 py-3 bg-yellow-400 text-black font-semibold rounded-lg hover:bg-yellow-300 transition-colors"
    >
      Đơn hàng của tôi
    </Link>
  )}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <div className="w-full sm:w-96">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm laptop theo hãng, model, cấu hình..."
                  className="w-full rounded-full border border-white/50 bg-white/90 px-5 py-3 text-gray-900 shadow-sm outline-none transition focus:border-blue-300"
                />
              </div>
            </div>
          </div>

          {/* STATS */}
          <div className="grid grid-cols-3 gap-8 mt-12 pt-8 border-t border-white/20">
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">
                {totalItems}+
              </div>
              <div className="text-blue-100">
                Tin đăng
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">
                1,234+
              </div>
              <div className="text-blue-100">
                Người dùng
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">
                567+
              </div>
              <div className="text-blue-100">
                Giao dịch
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* FILTERS */}
          <div className="lg:col-span-1">
            <ListingFilters
              filters={filters}
              activeFilterCount={activeFilterCount}
              onFilterChange={setFilters}
              onClearFilters={clearFilters}
            />
          </div>

          {/* LISTINGS */}
          <div className="lg:col-span-3">

            {/* TOOLBAR */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-gray-600" />
                <h2 className="text-xl font-semibold text-gray-900">
                  {totalListings} sản phẩm
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full sm:w-auto">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm tên, hãng, model..."
                  className="w-full sm:w-80 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {SORT_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading && (
              <div className="mb-4 text-sm text-gray-500">
                Đang tải danh sách sản phẩm...
              </div>
            )}

            {error && (
              <div className="mb-4 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* BOOSTED LISTINGS SECTION */}
            {boostedListings.length > 0 && (
              <div className="mb-8 p-6 bg-gradient-to-br from-amber-50/70 via-orange-50/20 to-yellow-50 border border-amber-200 rounded-2xl shadow-sm relative overflow-hidden">
                {/* Decorative background glow */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-yellow-200/20 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-amber-200/20 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-amber-200/60">
                  <div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-amber-500 text-white shadow-md animate-bounce">
                        <Zap className="w-5 h-5 fill-white" />
                      </div>
                      <h3 className="text-lg font-bold text-amber-900 tracking-wide uppercase">
                        Tin VIP Nổi Bật
                      </h3>
                    </div>
                    <p className="text-xs text-amber-700/80 mt-1">
                      Các tin đăng được tài trợ hiển thị ưu tiên tại đầu trang
                    </p>
                  </div>
                  
                  <Link
                    to="/pricing"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-white hover:bg-amber-600 text-xs font-semibold rounded-full shadow-sm transition-all self-start sm:self-auto"
                  >
                    Đẩy tin của bạn
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {boostedListings.map(listing => (
                    <ListingCard key={`boosted-${listing.id}`} listing={listing} />
                  ))}
                </div>
              </div>
            )}


            {/* GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {listings.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-500">
                  Hiển thị {listings.length} trên {totalItems} kết quả
                </p>
                <Pagination>
                  <PaginationPrevious
                    onClick={() => page > 0 && setPage(page - 1)}
                    className="disabled:opacity-50"
                    aria-disabled={page === 0}
                  />
                  <PaginationContent>
                    {getVisiblePageNumbers().map((pageNumber) => (
                      <PaginationItem key={pageNumber}>
                        <PaginationLink
                          onClick={() => setPage(pageNumber)}
                          isActive={pageNumber === page}
                        >
                          {pageNumber + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                  </PaginationContent>
                  <PaginationNext
                    onClick={() => page < totalPages - 1 && setPage(page + 1)}
                    className="disabled:opacity-50"
                    aria-disabled={page === totalPages - 1}
                  />
                </Pagination>
              </div>
            )}

            {/* EMPTY */}
            {showEmptyState && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">📦</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Không tìm thấy sản phẩm
                </h3>
                <p className="text-gray-600 mb-4">
                  Thử thay đổi bộ lọc hoặc tìm kiếm sản phẩm khác
                </p>
                <button
                  onClick={clearFilters}
                  className="px-4 py-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  Xóa tất cả bộ lọc
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}