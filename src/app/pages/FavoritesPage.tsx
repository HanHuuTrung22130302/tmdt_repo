import { Heart, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import { useApp } from '../../context/AppContext';
import { ListingCard } from '../components/listings/ListingCard';

export default function FavoritesPage() {
  const { listings, favoriteIds, toggleFavorite } = useApp();

  const favoriteListings = listings.filter(l => favoriteIds.includes(l.id));

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Heart className="w-8 h-8 text-red-600 fill-red-600" />
            <h1 className="text-3xl font-bold text-gray-900">Tin đã lưu</h1>
          </div>
          <p className="text-gray-600">
            Bạn đang lưu {favoriteListings.length} sản phẩm
          </p>
        </div>

        {/* Content */}
        {favoriteListings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">💝</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Chưa có sản phẩm yêu thích
            </h3>
            <p className="text-gray-600 mb-6">
              Nhấn vào biểu tượng trái tim ở các sản phẩm để lưu vào đây
            </p>
            <Link
              to="/"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Khám phá sản phẩm
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favoriteListings.map(listing => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
