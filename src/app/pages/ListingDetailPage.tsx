import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import {
  Heart, MapPin, Eye, Phone, MessageSquare, Share2, Flag,
  ChevronLeft, ChevronRight, Zap, Scale, Calendar
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CONDITIONS } from '../../utils/constants';
import { Listing } from '../../types';
import { listingService } from '../../services/listingService';
import React from 'react';
import { ReportModal } from '../components/listings/ReportModal';


export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    favoriteIds,
    toggleFavorite,
    isAuthenticated,
    addToCompare,
    user
  } = useApp();
  
  // 1. Khai báo state để chứa dữ liệu thật từ API
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // 2. Gọi API để lấy chi tiết 1 sản phẩm từ Spring Boot
  const [similarListings, setSimilarListings] = useState<Listing[]>([]);

  useEffect(() => {
    const fetchListingDetail = async () => {
      try {
        const response = await fetch(`http://localhost:8080/api/listings/${id}`);
        if (!response.ok) {
          throw new Error('Không tìm thấy sản phẩm');
        }
        const data = await response.json();
        setListing(data);
      } catch (err) {
        setError('Không thể tải thông tin chi tiết. Vui lòng thử lại.');
      } finally {
        setLoading(false);
      }
    };

    const fetchSimilarListings = async () => {
      try {
        const response = await fetch(`http://localhost:8080/api/ai/listings/${id}/similar`);
        if (response.ok) {
          const data = await response.json();
          setSimilarListings(data);
        }
      } catch (err) {
        console.error("Error fetching similar listings:", err);
      }
    };

    fetchListingDetail();
    fetchSimilarListings();
  }, [id]);

  // Xử lý khi đang tải hoặc lỗi
  if (loading) return <div className="min-h-screen flex items-center justify-center">Đang tải dữ liệu...</div>;
  
  if (error || !listing) {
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

  // 3. Xử lý an toàn mảng ảnh (Chống sập web)
  const images = listing.images && listing.images.length > 0 
    ? listing.images 
    : ['https://placehold.co/800x600/e2e8f0/1e293b?text=No+Image'];

  const isFavorite = favoriteIds.includes(listing.id);
  const conditionInfo = CONDITIONS.find(c => c.value === listing.condition);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleChat = () => {
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để nhắn tin');
      return;
    }
    navigate(
      `/chat?listingId=${listing.id}&sellerId=${listing.seller?.id}`
    );
  };

  const handleCompare = () => {
    if (!isAuthenticated) {
      alert('Vui lòng đăng nhập để so sánh');
      return;
    }
    addToCompare(listing.id);
    alert('Đã thêm vào danh sách so sánh');
  };

  const isOwnListing = !!(user && (
    user.id.toString() === listing.userId?.toString() || 
    user.id.toString() === listing.seller?.id?.toString()
  ));

  const handleDelete = async () => {
    if (!user) return;
    if (!confirm('Bạn có chắc chắn muốn xóa tin đăng này?')) return;
    try {
      await listingService.deleteListing(listing.id, user.id);
      alert('Xóa tin đăng thành công!');
      navigate('/my-listings');
    } catch (err: any) {
      alert('Xóa tin đăng thất bại: ' + err.message);
    }
  };

  return (

    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            ← Quay lại danh sách
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Vùng chứa Ảnh */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="relative aspect-[16/10] bg-gray-100">
                <img
                  src={images[currentImageIndex]}
                  alt={listing.title}
                  className="w-full h-full object-contain"
                />

                {listing.isBoosted && (
                  <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold rounded-full shadow-lg">
                    <Zap className="w-5 h-5 fill-white" />
                    <span>TIN VIP</span>
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors">
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors">
                      <ChevronRight className="w-6 h-6" />
                    </button>
                    <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/70 text-white text-sm rounded-full">
                      {currentImageIndex + 1} / {images.length}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails nhỏ */}
              {images.length > 1 && (
                <div className="p-4 flex gap-2 overflow-x-auto">
                  {images.map((image, index) => (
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

            {/* Thông tin Chi tiết */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">{listing.title}</h1>

              <div className="flex flex-wrap items-center gap-4 mb-6 pb-6 border-b">
                <div className={`px-3 py-1 ${conditionInfo?.color || 'bg-gray-100'} rounded-full text-sm font-medium`}>
                  {conditionInfo?.label || 'Chưa phân loại'}
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <Eye className="w-4 h-4" />
                  <span className="text-sm">{listing.viewsCount || 0} lượt xem</span>
                </div>
                <div className="flex items-center gap-1 text-gray-600">
                  <Calendar className="w-4 h-4" />
                  <span className="text-sm">
                    {listing.createdAt ? new Date(listing.createdAt).toLocaleDateString('vi-VN') : 'Không rõ'}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <div className="text-3xl font-bold text-red-600 mb-2">
                  {listing.price ? listing.price.toLocaleString('vi-VN') : '0'} ₫
                </div>
                <p className="text-gray-600">Có thể thương lượng</p>
              </div>

              {/* Các thông số Cấu hình */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Hãng</div>
                  <div className="font-semibold text-gray-900">{listing.brandName || 'Không rõ'}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">CPU</div>
                  <div className="font-semibold text-gray-900">{listing.cpu || 'Không rõ'}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">RAM</div>
                  <div className="font-semibold text-gray-900">{listing.ram || 'Không rõ'}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Ổ cứng</div>
                  <div className="font-semibold text-gray-900">{listing.storage || 'Không rõ'}</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Địa điểm</div>
                  <div className="font-semibold text-gray-900 flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {listing.location || 'Không rõ'}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="font-semibold text-gray-900 mb-3">Mô tả chi tiết</h2>
                <p className="text-gray-700 whitespace-pre-line">{listing.description}</p>
              </div>
            </div>
          </div>

          {/* Cột phải: Thông tin Người Bán */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Thông tin người bán</h3>
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={listing.seller?.avatar || 'https://ui-avatars.com/api/?name=' + (listing.seller?.fullName || 'User')}
                    alt={listing.seller?.fullName}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <div className="font-semibold text-gray-900">{listing.seller?.fullName || 'Thành viên Ẩn danh'}</div>
                  </div>
                </div>

                <div className="space-y-2 mb-4 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span>{listing.contactPhone || 'Không công khai'}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6 space-y-3">
                {isOwnListing ? (
                  <>
                    <div className="p-3 bg-blue-50 text-blue-800 text-sm rounded-lg mb-2 font-medium text-center">
                      Tin đăng của bạn
                    </div>
                    
                    <Link
                      to={`/edit-listing/${listing.id}`}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors text-center"
                    >
                      Sửa tin
                    </Link>

                    {!listing.isBoosted && (
                      <Link
                        to={`/pricing?listingId=${listing.id}`}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold rounded-lg hover:from-yellow-500 hover:to-orange-600 transition-all text-center"
                      >
                        <Zap className="w-4 h-4 fill-white" />
                        Đẩy tin đăng (VIP)
                      </Link>
                    )}

                    <button
                      onClick={handleDelete}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 border border-red-200 text-red-600 font-semibold rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      Xóa tin
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        if (!isAuthenticated) {
                          alert('Vui lòng đăng nhập');
                          return;
                        }
                        navigate(`/checkout/${listing.id}`);
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 cursor-pointer"
                    >
                      Mua ngay
                    </button>
                    
                    <button
                      onClick={handleChat}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all cursor-pointer"
                    >
                      <MessageSquare className="w-5 h-5" />
                      Chat với người bán
                    </button>

                    {listing.contactPhone && (
                      <a
                        href={`tel:${listing.contactPhone}`}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors text-center"
                      >
                        <Phone className="w-5 h-5" />
                        Gọi điện
                      </a>
                    )}
                  </>
                )}

                <button
                  onClick={() => setIsReportModalOpen(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 mt-2 text-red-600 font-medium hover:bg-red-50 rounded-lg transition-colors border border-red-200"
                >
                  <Flag className="w-4 h-4" />
                  Báo cáo bài viết
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* --- AI Gợi ý Sản phẩm Tương tự --- */}
        {similarListings.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-500" />
              Sản phẩm tương tự dành cho bạn
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {similarListings.map((simListing) => (
                <div key={simListing.id} className="bg-white rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition-shadow overflow-hidden group cursor-pointer" onClick={() => navigate(`/listing/${simListing.id}`)}>
                  <div className="aspect-square relative overflow-hidden bg-gray-100">
                    <img
                      src={simListing.images && simListing.images.length > 0 ? simListing.images[0] : 'https://placehold.co/400x400?text=No+Image'}
                      alt={simListing.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{simListing.title}</h3>
                    <div className="text-red-600 font-bold mb-2">
                      {simListing.price ? simListing.price.toLocaleString('vi-VN') : '0'} ₫
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {simListing.location || 'Toàn quốc'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {listing && (
        <ReportModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          listingId={listing.id}
        />
      )}
    </div>
  );
}