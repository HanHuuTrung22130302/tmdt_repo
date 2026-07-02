import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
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
      toast.warning('Vui lòng đăng nhập để nhắn tin');
      return;
    }
    navigate(
      `/chat?listingId=${listing.id}&sellerId=${listing.seller?.id}`
    );
  };

  const handleCompare = () => {
    if (!isAuthenticated) {
      toast.warning('Vui lòng đăng nhập để so sánh');
      return;
    }
    addToCompare(listing.id);
    toast.success('Đã thêm vào danh sách so sánh');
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
      toast.success('Xóa tin đăng thành công!');
      navigate('/my-listings');
    } catch (err: any) {
      toast.error('Xóa tin đăng thất bại: ' + err.message);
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

              {/* Địa điểm */}
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-3.5 rounded-xl mb-6 border border-gray-100">
                <MapPin className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-gray-900 block text-xs uppercase tracking-wider text-gray-400">Khu vực bán lẻ</span>
                  <span className="font-medium text-gray-800">{listing.location || 'Không rõ'}</span>
                </div>
              </div>

              {/* Các thông số Kỹ thuật chi tiết */}
              <div className="mb-8 bg-gray-50/50 rounded-2xl p-5 border border-gray-100">
                <h2 className="text-base font-bold text-gray-900 mb-4 pb-2 border-b border-gray-200/80 flex items-center gap-2">
                  <span className="w-1.5 h-5 bg-blue-600 rounded-full"></span>
                  Thông số kỹ thuật chi tiết
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3.5 text-sm">
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Hãng sản xuất</span>
                    <span className="font-bold text-gray-800">{listing.brandName || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Dòng máy (Model)</span>
                    <span className="font-bold text-gray-800">{listing.model || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Bộ vi xử lý (CPU)</span>
                    <span className="font-bold text-gray-800">{listing.cpu || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Dung lượng RAM</span>
                    <span className="font-bold text-gray-800">{listing.ram || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Dung lượng ổ cứng</span>
                    <span className="font-bold text-gray-800">{listing.storage || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Card đồ họa (GPU)</span>
                    <span className="font-bold text-gray-800">{listing.gpu || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Kích thước màn hình</span>
                    <span className="font-bold text-gray-800">{listing.screen || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Dung lượng Pin</span>
                    <span className="font-bold text-gray-800">{listing.battery || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Trọng lượng (kg)</span>
                    <span className="font-bold text-gray-800">{listing.weight || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Màu sắc</span>
                    <span className="font-bold text-gray-800">{listing.color || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Tình trạng máy</span>
                    <span className={`font-bold ${conditionInfo?.color || 'text-gray-800'}`}>
                      {conditionInfo?.label || listing.condition || 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-200/40">
                    <span className="text-gray-500 font-medium">Thời hạn bảo hành</span>
                    <span className="font-bold text-blue-600">{listing.warrantyInfo || 'Hết bảo hành'}</span>
                  </div>
                </div>
              </div>

              {/* Mô tả chi tiết */}
              <div className="space-y-3">
                <h2 className="text-base font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center gap-2">
                  <span className="w-1.5 h-5 bg-blue-600 rounded-full"></span>
                  Mô tả chi tiết bài đăng
                </h2>
                <p className="text-gray-700 whitespace-pre-line text-sm sm:text-base leading-relaxed leading-7 pl-1">
                  {listing.description}
                </p>
              </div>
            </div>

            {/* Đánh giá từ AI (Đặt ở card riêng biệt) */}
            {listing.aiDescription && (
              <div className="bg-gradient-to-br from-blue-50/30 via-indigo-50/10 to-white border border-blue-100 rounded-lg shadow-sm p-6 space-y-4">
                <h2 className="text-base font-bold text-gray-900 pb-2 border-b border-blue-100 flex items-center gap-2">
                  <span className="flex items-center justify-center w-6.5 h-6.5 rounded-lg bg-blue-100 text-blue-600 text-sm">🤖</span>
                  <span>Đánh giá chi tiết từ AI (Phân tích tự động)</span>
                </h2>
                <div className="text-gray-700 whitespace-pre-line text-sm sm:text-base leading-relaxed leading-7 pl-1 font-medium">
                  {listing.aiDescription}
                </div>
                <div className="text-[10px] text-gray-400 font-semibold text-right pt-2 border-t border-blue-100/50">
                  * Nội dung đánh giá được tự động tạo bởi mô hình ngôn ngữ lớn Qwen qua Ollama dựa trên thông số máy.
                </div>
              </div>
            )}
          </div>




          {/* Cột phải: Thông tin Người Bán & Giao dịch */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              
              {/* Card Người Bán */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                  <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider text-gray-400">Người đăng tin</h3>
                  <span className="flex items-center gap-1 text-[10px] bg-green-50 text-green-700 font-bold px-2 py-0.5 rounded-full border border-green-200">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    Đang hoạt động
                  </span>
                </div>
                
                <div className="flex items-center gap-4">
                  <img
                    src={listing.seller?.avatar || 'https://ui-avatars.com/api/?name=' + (listing.seller?.fullName || 'User') + '&background=0D8ABC&color=fff'}
                    alt={listing.seller?.fullName}
                    className="w-14 h-14 rounded-full border border-gray-200 object-cover"
                  />
                  <div>
                    <div className="font-bold text-gray-900 text-base">{listing.seller?.fullName || 'Thành viên Ẩn danh'}</div>
                    <span className="inline-block text-[10px] text-gray-400 mt-0.5 bg-gray-50 border px-2 py-0.5 rounded-md font-semibold">Cá nhân</span>
                  </div>
                </div>

                {listing.contactPhone && (
                  <div className="pt-2">
                    <a
                      href={`tel:${listing.contactPhone}`}
                      className="w-full flex items-center justify-center gap-2.5 px-4 py-3 bg-green-50 hover:bg-green-100 text-green-700 font-bold rounded-xl border border-green-200 transition-colors text-center text-sm"
                    >
                      <Phone className="w-4 h-4 text-green-600" />
                      <span>{listing.contactPhone}</span>
                    </a>
                  </div>
                )}
              </div>


              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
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
                          toast.warning('Vui lòng đăng nhập');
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