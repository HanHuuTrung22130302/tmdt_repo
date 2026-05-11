import { Link } from 'react-router';
import { Heart, MapPin, Eye, Zap, Scale } from 'lucide-react';
import { Listing } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { CONDITIONS } from '../../../utils/constants';

interface ListingCardProps {
  listing: Listing;
}

export function ListingCard({ listing }: ListingCardProps) {
  const { favoriteIds, toggleFavorite, isAuthenticated, compareIds, addToCompare } = useApp();
  const isFavorite = favoriteIds.includes(listing.id);
  const isInCompare = compareIds.includes(listing.id);

  const conditionStyle = CONDITIONS.find(c => c.value === listing.condition)?.color || '';

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để lưu tin yêu thích');
      return;
    }
    toggleFavorite(listing.id);
  };

  const handleCompareClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để so sánh sản phẩm');
      return;
    }
    addToCompare(listing.id);
  };

  return (
    <Link
      to={`/listing/${listing.id}`}
      className={`group block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all border ${
        listing.isBoosted ? 'border-yellow-400 ring-2 ring-yellow-400 ring-opacity-50' : 'border-gray-200'
      }`}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={listing.images[0]}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Boosted Badge */}
        {listing.isBoosted && (
          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full shadow-lg">
            <Zap className="w-3 h-3 fill-white" />
            <span>VIP</span>
          </div>
        )}

        {/* Condition Badge */}
        <div className={`absolute top-2 right-2 px-2 py-1 ${conditionStyle} text-xs font-medium rounded-full`}>
          {CONDITIONS.find(c => c.value === listing.condition)?.label}
        </div>

        {/* Actions */}
        <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleFavoriteClick}
            className={`p-2 rounded-full backdrop-blur-sm ${
              isFavorite ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-700'
            } hover:scale-110 transition-transform`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
          </button>
          <button
            onClick={handleCompareClick}
            className={`p-2 rounded-full backdrop-blur-sm ${
              isInCompare ? 'bg-purple-500 text-white' : 'bg-white/90 text-gray-700'
            } hover:scale-110 transition-transform`}
            title="So sánh"
          >
            <Scale className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Title */}
        <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2 group-hover:text-blue-600 transition-colors">
          {listing.title}
        </h3>

        {/* Specs */}
        <div className="flex flex-wrap gap-2 mb-3 text-xs text-gray-600">
          <span className="px-2 py-1 bg-gray-100 rounded">{listing.cpu}</span>
          <span className="px-2 py-1 bg-gray-100 rounded">{listing.ram}</span>
          <span className="px-2 py-1 bg-gray-100 rounded">{listing.storage}</span>
        </div>

        {/* Price */}
        <div className="mb-3">
          <span className="text-2xl font-bold text-red-600">
            {listing.price.toLocaleString('vi-VN')} ₫
          </span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t">
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <MapPin className="w-4 h-4" />
            <span>{listing.location}</span>
          </div>
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Eye className="w-4 h-4" />
            <span>{listing.viewsCount}</span>
          </div>
        </div>

        {/* Seller */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t">
          <img
            src={listing.seller?.avatar}
            alt={listing.seller?.fullName}
            className="w-6 h-6 rounded-full"
          />
          <span className="text-sm text-gray-600">{listing.seller?.fullName}</span>
        </div>
      </div>
    </Link>
  );
}
