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

  // 🛠️ GIẢI PHÁP Ở ĐÂY: Lấy ảnh an toàn
  // Kiểm tra nếu images tồn tại và có phần tử thì lấy ảnh đầu tiên, nếu không thì dùng ảnh giữ chỗ
  let displayImage = 'https://placehold.co/800x600/e2e8f0/1e293b?text=No+Image';
  if (listing.images && listing.images.length > 0) {
    // Tùy thuộc vào việc `images` của bạn là mảng string hay mảng object
    // Nếu mảng string: listing.images[0]
    // Nếu mảng object: listing.images[0].imageUrl
    displayImage = typeof listing.images[0] === 'string' 
      ? listing.images[0] 
      : (listing.images[0] as any).imageUrl || displayImage;
  }

  // Determine boost package styling
  let borderStyle = 'border-gray-200';
  let badgeContent = null;
  
  if (listing.isBoosted) {
    const pkgName = listing.boostPackageName || 'Gói Cơ Bản';
    if (pkgName === 'Gói VIP') {
      borderStyle = 'border-amber-400 ring-2 ring-amber-400 ring-opacity-50 shadow-md shadow-amber-50';
      badgeContent = (
        <div className="absolute top-2 left-2 flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-yellow-500 to-amber-600 text-white text-xs font-black rounded-full shadow-lg border border-amber-300 animate-pulse z-10">
          <Zap className="w-3 h-3 fill-white" />
          <span>VIP</span>
        </div>
      );
    } else if (pkgName === 'Gói Premium') {
      borderStyle = 'border-purple-400 ring-2 ring-purple-400 ring-opacity-40 shadow-sm';
      badgeContent = (
        <div className="absolute top-2 left-2 flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-purple-500 to-indigo-600 text-white text-xs font-bold rounded-full shadow-md z-10">
          <Zap className="w-3 h-3 fill-white" />
          <span>PREMIUM</span>
        </div>
      );
    } else {
      // Basic / Default
      borderStyle = 'border-blue-400 ring-2 ring-blue-400 ring-opacity-40';
      badgeContent = (
        <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs font-semibold rounded-full shadow-sm z-10">
          <Zap className="w-3 h-3 fill-white" />
          <span>ƯU TIÊN</span>
        </div>
      );
    }
  }

  return (
    <Link
      to={`/listing/${listing.id}`}
      className={`group block bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-lg transition-all border ${borderStyle}`}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={displayImage} // 🛠️ Dùng biến an toàn đã xử lý ở trên
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Boosted Badge */}
        {badgeContent}

        {/* Condition Badge */}
        <div className={`absolute top-2 right-2 px-2 py-1 ${conditionStyle} text-xs font-medium rounded-full z-10`}>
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
          <div className="flex flex-wrap gap-2 mb-3 text-xs text-gray-600">
              <span className="px-2 py-1 bg-gray-100 rounded">{listing.cpu || (listing as any).spec?.cpu}</span>
              <span className="px-2 py-1 bg-gray-100 rounded">{listing.ram || (listing as any).spec?.ram}</span>
              <span className="px-2 py-1 bg-gray-100 rounded">{listing.storage || (listing as any).spec?.storage}</span>
          </div>
        </div>

        {/* Price */}
        <div className="mb-3">
          <span className="text-2xl font-bold text-red-600">
            {listing.price ? listing.price.toLocaleString('vi-VN') : '0'} ₫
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
            <span>{listing.viewsCount || 0}</span>
          </div>
        </div>

        {/* Seller */}
        <div className="flex items-center gap-2 mt-3 pt-3 border-t">
          <img
            src={listing.seller?.avatar || 'https://ui-avatars.com/api/?name=' + (listing.seller?.fullName || 'User')}
            alt={listing.seller?.fullName || 'Người bán'}
            className="w-6 h-6 rounded-full"
          />
          <span className="text-sm text-gray-600">{listing.seller?.fullName || 'Chưa cập nhật'}</span>
        </div>
      </div>
    </Link>
  );
}