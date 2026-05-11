import { useState } from 'react';
import { TrendingUp, Zap, ArrowRight } from 'lucide-react';
import { ListingCard } from '../components/listings/ListingCard';
import { ListingFilters } from '../components/listings/ListingFilters';
import { useApp } from '../../context/AppContext';
import { Link } from 'react-router';

export default function HomePage() {
  const { listings } = useApp();
  const [sortBy, setSortBy] = useState<'newest' | 'price_low' | 'price_high' | 'popular'>('newest');

  // Filter out pending listings for non-owners
  const approvedListings = listings.filter(l => l.status === 'approved');

  // Sort listings
  const sortedListings = [...approvedListings].sort((a, b) => {
    // Boosted listings always on top
    if (a.isBoosted && !b.isBoosted) return -1;
    if (!a.isBoosted && b.isBoosted) return 1;

    switch (sortBy) {
      case 'newest':
        return b.createdAt.getTime() - a.createdAt.getTime();
      case 'price_low':
        return a.price - b.price;
      case 'price_high':
        return b.price - a.price;
      case 'popular':
        return b.viewsCount - a.viewsCount;
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">
              Mua bán laptop cũ uy tín, an toàn
            </h1>
            <p className="text-xl text-blue-100 mb-8">
              Kết nối người mua và người bán trên toàn quốc
            </p>
            <div className="flex justify-center gap-4">
              <Link
                to="/create-listing"
                className="px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
              >
                Đăng tin ngay
              </Link>
              <Link
                to="/how-it-works"
                className="px-8 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white/10 transition-colors"
              >
                Tìm hiểu thêm
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-12 pt-8 border-t border-white/20">
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">{listings.length}+</div>
              <div className="text-blue-100">Tin đăng</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">1,234+</div>
              <div className="text-blue-100">Người dùng</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-1">567+</div>
              <div className="text-blue-100">Giao dịch</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Filters */}
          <div className="lg:col-span-1">
            <ListingFilters onFilterChange={() => {}} />
          </div>

          {/* Listings */}
          <div className="lg:col-span-3">
            {/* Toolbar */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-gray-600" />
                <h2 className="text-xl font-semibold text-gray-900">
                  {sortedListings.length} sản phẩm
                </h2>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="newest">Mới nhất</option>
                <option value="price_low">Giá thấp đến cao</option>
                <option value="price_high">Giá cao đến thấp</option>
                <option value="popular">Xem nhiều nhất</option>
              </select>
            </div>

            {/* Boosted Listings Banner */}
            {sortedListings.some(l => l.isBoosted) && (
              <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-600 fill-yellow-600" />
                    <span className="font-semibold text-gray-900">Tin VIP nổi bật</span>
                  </div>
                  <Link
                    to="/pricing"
                    className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                  >
                    Đẩy tin của bạn <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {sortedListings.map(listing => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {/* Empty State */}
            {sortedListings.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">📦</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Không tìm thấy sản phẩm
                </h3>
                <p className="text-gray-600 mb-4">
                  Thử thay đổi bộ lọc hoặc tìm kiếm sản phẩm khác
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
