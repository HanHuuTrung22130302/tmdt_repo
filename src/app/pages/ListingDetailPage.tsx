import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import {
  Heart,
  MapPin,
  Eye,
  Phone,
  MessageSquare,
  Share2,
  Flag,
  ChevronLeft,
  ChevronRight,
  Zap,
  Scale,
  Calendar,
  User
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CONDITIONS } from '../../utils/constants';

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { listings, favoriteIds, toggleFavorite, isAuthenticated, addToCompare } = useApp();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const listing = listings.find(l => l.id === id);

  if (!listing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Không tìm thấy tin đăng</h2>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            ← Quay lại trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const isFavorite = favoriteIds.includes(listing.id);
  const conditionInfo = CONDITIONS.find(c => c.value === listing.condition);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % listing.images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + listing.images.length) % listing.images.length);
  };

  const handleChat = () => {
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để nhắn tin');
      return;
    }
    navigate('/chat');
  };

  const handleCompare = () => {
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để so sánh');
      return;
    }
    addToCompare(listing.id);
    alert('Đã thêm vào danh sách so sánh');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            ← Quay lại danh sách
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Images */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="relative aspect-[16/10] bg-gray-100">
                <img
                  src={listing.images[currentImageIndex]}
                  alt={listing.title}
                  className="w-full h-full object-contain"
                />

                {/* Boosted Badge */}
                {listing.isBoosted && (
                  <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold rounded-full shadow-lg">
                    <Zap className="w-5 h-5 fill-white" />
                    <span>TIN VIP</span>
                  </div>
                )}

                {/* Navigation */}
                {listing.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>

                    {/* Image Counter */}
                    <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/70 text-white text-sm rounded-full">
                      {currentImageIndex + 1} / {listing.images.length}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails */}
              {listing.images.length > 1 && (
                <div className="p-4 flex gap-2 overflow-x-auto">
                  {listing.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                        index === currentImageIndex ? 'border-blue-600' : 'border-gray-200'
                      }`}
                    >
                      <img src={image} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">{listing.title}</h1>

              <div className="flex flex-wrap items-center gap-4 mb-6 pb-6 border-b">
                <div className={`px-3 py-1 ${conditionInfo?.color} rounded-full text-sm font-medium`}>
                  {conditionInfo?.label}
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <Eye className="w-4 h-4" />
                  <span className="text-sm">{listing.viewsCount} lượt xem</span>
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">
                    {new Date(listing.createdAt).toLocaleDateString('vi-VN')}
                  </span>
                </div>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {listing.price.toLocaleString('vi-VN')} ₫
                </div>
                <p className="text-gray-600">Có thể thương lượng</p>
              </div>

              {/* Specs */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Hãng</div>
                  <div className="font-semibold text-gray-900">{listing.brand}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Model</div>
                  <div className="font-semibold text-gray-900">{listing.model}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">CPU</div>
                  <div className="font-semibold text-gray-900">{listing.cpu}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">RAM</div>
                  <div className="font-semibold text-gray-900">{listing.ram}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Ổ cứng</div>
                  <div className="font-semibold text-gray-900">{listing.storage}</div>
                </div>
                {listing.gpu && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">GPU</div>
                    <div className="font-semibold text-gray-900">{listing.gpu}</div>
                  </div>
                )}
                {listing.screen && (
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600 mb-1">Màn hình</div>
                    <div className="font-semibold text-gray-900">{listing.screen}</div>
                  </div>
                )}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Địa điểm</div>
                  <div className="font-semibold text-gray-900 flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {listing.location}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="font-semibold text-gray-900 mb-3">Mô tả chi tiết</h2>
                <p className="text-gray-700 whitespace-pre-line">{listing.description}</p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              {/* Seller Info */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Thông tin người bán</h3>
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={listing.seller?.avatar}
                    alt={listing.seller?.fullName}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <div className="font-semibold text-gray-900">{listing.seller?.fullName}</div>
                    <div className="text-sm text-gray-600">Thành viên từ 2024</div>
                  </div>
                </div>

                <div className="space-y-2 mb-4 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{listing.seller?.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{listing.contactPhone}</span>
                  </div>
                </div>

                <Link
                  to={`/seller/${listing.userId}`}
                  className="block w-full px-4 py-2 border border-gray-300 text-gray-700 text-center rounded-lg hover:bg-gray-50 transition-colors mb-2"
                >
                  Xem trang cá nhân
                </Link>
              </div>

              {/* Actions */}
              <div className="bg-white rounded-lg shadow-sm p-6 space-y-3">
                <button
                  onClick={handleChat}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
                >
                  <MessageSquare className="w-5 h-5" />
                  Chat với người bán
                </button>

                <a
                  href={`tel:${listing.contactPhone}`}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Phone className="w-5 h-5" />
                  Gọi điện
                </a>

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => toggleFavorite(listing.id)}
                    className={`flex flex-col items-center justify-center p-3 rounded-lg border transition-colors ${
                      isFavorite
                        ? 'bg-red-50 border-red-500 text-red-600'
                        : 'bg-white border-gray-300 text-gray-700 hover:border-red-500'
                    }`}
                  >
                    <Heart className={`w-5 h-5 mb-1 ${isFavorite ? 'fill-red-600' : ''}`} />
                    <span className="text-xs">Lưu</span>
                  </button>

                  <button
                    onClick={handleCompare}
                    className="flex flex-col items-center justify-center p-3 rounded-lg border border-gray-300 text-gray-700 hover:border-purple-500 transition-colors"
                  >
                    <Scale className="w-5 h-5 mb-1" />
                    <span className="text-xs">So sánh</span>
                  </button>

                  <button className="flex flex-col items-center justify-center p-3 rounded-lg border border-gray-300 text-gray-700 hover:border-blue-500 transition-colors">
                    <Share2 className="w-5 h-5 mb-1" />
                    <span className="text-xs">Chia sẻ</span>
                  </button>
                </div>

                <button className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <Flag className="w-4 h-4" />
                  <span className="text-sm">Báo cáo tin này</span>
                </button>
              </div>

              {/* Safety Tips */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">⚠️ Lưu ý an toàn</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Gặp mặt tại nơi công cộng</li>
                  <li>• Kiểm tra kỹ sản phẩm trước khi mua</li>
                  <li>• Không chuyển tiền trước</li>
                  <li>• Đề nghị người bán cung cấp hóa đơn</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
