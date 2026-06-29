import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Đổi react-router thành react-router-dom
import { Plus, Edit, Trash2, Eye, MessageSquare, Zap } from 'lucide-react';
import { CONDITIONS } from '../../utils/constants';
import { listingService } from '../../services/listingService';
import React from 'react';

// Định nghĩa Type chuẩn với cấu trúc Backend trả về
type ListingResponse = {
  id: number;
  title: string;
  price: number;
  status: string;
  thumbnailUrl: string;
  images: string[];
  cpu: string;
  ram: string;
  storage: string;
  condition: string;
  viewsCount: number;
  isBoosted: boolean;
  boostPackageName?: string;
  orderStatus?: string;
  activeOrderId?: number;
};

export default function MyListingsPage() {
  const navigate = useNavigate();
  
  // States quản lý dữ liệu thực tế từ API
  const [myListings, setMyListings] = useState<ListingResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageMap, setPageMap] = useState<Record<number, number>>({});
  
  // States quản lý phân trang
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const handleRepublish = async (listingId: number) => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    if (window.confirm('Bạn có chắc chắn muốn đăng lại tin này lên trang chủ không?')) {
      try {
        const response = await fetch(`http://localhost:8080/api/listings/${listingId}/republish?userId=${userId}`, {
          method: 'POST'
        });
        if (response.ok) {
          alert('Đăng lại tin thành công!');
          // Tải lại trang hiện tại bằng cách reload nhẹ hoặc cập nhật state
          window.location.reload();
        } else {
          alert('Đăng lại tin thất bại!');
        }
      } catch (error) {
        console.error(error);
        alert('Lỗi đăng lại tin!');
      }
    }
  };

  const handleDelete = async (listingId: number) => {

    const userId = localStorage.getItem('userId');
    if (!userId) return;

    if (window.confirm('Bạn có chắc chắn muốn xóa vĩnh viễn tin đăng này không?')) {
      try {
        await listingService.deleteListing(String(listingId), userId);
        alert('Xóa tin thành công!');
        
        // Cập nhật lại state danh sách ngay trên UI để ẩn bài vừa xóa mà không cần tải lại trang
        setMyListings(prev => prev.filter(item => item.id !== listingId));
      } catch (error) {
        console.error(error);
        alert('Xóa bài đăng thất bại!');
      }
    }
  };

  useEffect(() => {
    const fetchMyListings = async () => {
      const userId = localStorage.getItem('userId');
      
      if (!userId) {
        navigate('/login');
        return;
      }

      try {
        setIsLoading(true);
        // Gọi API lấy 10 sản phẩm mỗi trang
        const data = await listingService.getMyListings(userId, currentPage, 10);
        
        setMyListings(data.content);
        setTotalPages(data.totalPages);
        setTotalElements(data.totalElements);
      } catch (error) {
        console.error('Lỗi khi tải danh sách tin đăng:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMyListings();
  }, [navigate, currentPage]);

  useEffect(() => {
    myListings.forEach(async (listing) => {
      if (listing.status === 'APPROVED' && !listing.isBoosted) {
        try {
          const res = await fetch(`http://localhost:8080/api/listings/${listing.id}/page-number`);
          if (res.ok) {
            const data = await res.json();
            if (data.displayPage !== undefined && data.displayPage > 0) {
              setPageMap(prev => ({ ...prev, [listing.id]: data.displayPage }));
            }
          }
        } catch (e) {
          console.error(e);
        }
      }
    });
  }, [myListings]);


  // Thống kê dựa trên dữ liệu hiện tại
  const stats = {
    total: totalElements, // Tổng toàn bộ tin đăng trên DB
    approved: myListings.filter(l => l.status === 'APPROVED').length,
    pending: myListings.filter(l => l.status === 'PENDING_APPROVAL').length,
    sold: myListings.filter(l => l.status === 'SOLD').length
  };

  if (isLoading && myListings.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500 font-medium flex items-center gap-2">
          <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></span>
          Đang tải dữ liệu...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Tin đăng của tôi</h1>
              <p className="text-gray-600">Quản lý các tin bán laptop của bạn</p>
            </div>
            <Link
              to="/create-listing"
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold"
            >
              <Plus className="w-5 h-5" />
              Đăng tin mới
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 shadow-sm border">
              <div className="text-2xl font-bold text-gray-900 mb-1">{stats.total}</div>
              <div className="text-sm text-gray-600">Tổng tin đăng</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-green-200">
              <div className="text-2xl font-bold text-green-600 mb-1">{stats.approved}</div>
              <div className="text-sm text-gray-600">Đã duyệt (trang này)</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-600 mb-1">{stats.pending}</div>
              <div className="text-sm text-gray-600">Chờ duyệt (trang này)</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-gray-600 mb-1">{stats.sold}</div>
              <div className="text-sm text-gray-600">Đã bán (trang này)</div>
            </div>
          </div>
        </div>

        {/* Listings */}
        {myListings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Bạn chưa có tin đăng nào
            </h3>
            <p className="text-gray-600 mb-6">
              Bắt đầu đăng tin để bán laptop của bạn
            </p>
            <Link
              to="/create-listing"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Đăng tin ngay
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {myListings.map(listing => {
              const conditionInfo = CONDITIONS.find(c => c.value === listing.condition);
              
              // Map trạng thái cho khớp với Backend (Viết hoa)
              const statusColors: Record<string, string> = {
                APPROVED: 'bg-green-100 text-green-800',
                PENDING_APPROVAL: 'bg-yellow-100 text-yellow-800',
                REJECTED: 'bg-red-100 text-red-800',
                SOLD: 'bg-gray-100 text-gray-800',
                HIDDEN: 'bg-indigo-100 text-indigo-800'
              };

              const statusLabels: Record<string, string> = {
                APPROVED: 'Đã duyệt',
                PENDING_APPROVAL: 'Chờ duyệt',
                REJECTED: 'Bị từ chối',
                SOLD: 'Đã bán',
                HIDDEN: 'Đã ẩn'
              };

              const getListingStatusBadge = (item: ListingResponse) => {
                if (item.status === 'HIDDEN' && item.orderStatus) {
                  switch (item.orderStatus) {
                    case 'PENDING_PAYMENT':
                      return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full font-semibold">Chờ thanh toán (Đã đặt)</span>;
                    case 'PAID_HOLDING':
                      return <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full font-semibold">Chờ giao hàng</span>;
                    case 'SHIPPING':
                      return <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full font-semibold">Đang vận chuyển</span>;
                    case 'CANCELLED':
                      return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full font-semibold">Đơn hàng bị hủy (Bom hàng)</span>;
                    case 'COMPLETED':
                      return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-semibold">Đã bán thành công</span>;
                  }
                }
                return (
                  <span className={`px-2 py-1 ${statusColors[item.status] || 'bg-gray-100'} text-xs rounded-full font-medium`}>
                    {statusLabels[item.status] || item.status}
                  </span>
                );
              };

              const displayImage = listing.thumbnailUrl || (listing.images?.length > 0 ? listing.images[0] : '');

              return (
                <div key={listing.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4">
                    {/* Image */}
                    <div className="md:col-span-2">
                      <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                        {displayImage ? (
                          <img
                            src={displayImage}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">No Image</div>
                        )}
                        
                        {listing.isBoosted && (
                          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full">
                            <Zap className="w-3 h-3 fill-white" />
                            VIP
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="md:col-span-6">
                      <Link
                        to={`/listing/${listing.id}`}
                        className="font-semibold text-gray-900 hover:text-blue-600 line-clamp-2 mb-2 block"
                      >
                        {listing.title}
                      </Link>
                      <div className="flex flex-wrap gap-2 mb-3 items-center">
                        <span className={`px-2 py-1 ${conditionInfo?.color || 'bg-gray-100'} text-xs rounded-full`}>
                          {conditionInfo?.label || listing.condition || 'Không xác định'}
                        </span>
                        {getListingStatusBadge(listing)}
                        {pageMap[listing.id] && (
                          <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full font-semibold">
                            Trang chủ: Trang {pageMap[listing.id]}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 text-xs text-gray-600">
                        <span className="px-2 py-1 bg-gray-100 rounded">{listing.cpu || 'N/A'}</span>
                        <span className="px-2 py-1 bg-gray-100 rounded">{listing.ram || 'N/A'}</span>
                        <span className="px-2 py-1 bg-gray-100 rounded">{listing.storage || 'N/A'}</span>
                      </div>
                    </div>

                    {/* Stats & Price */}
                    <div className="md:col-span-2">
                      <div className="text-xl font-bold text-red-600 mb-3">
                        {listing.price?.toLocaleString('vi-VN')} ₫
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4" />
                          <span>{listing.viewsCount || 0} lượt xem</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4" />
                          <span>0 tin nhắn</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="md:col-span-2 flex md:flex-col gap-2">
                      {listing.status === 'HIDDEN' && listing.orderStatus === 'CANCELLED' ? (
                        /* Đơn hàng bị hủy (Bom hàng) -> Cho phép Đăng lại hoặc Xóa */
                        <>
                          <button
                            onClick={() => handleRepublish(listing.id)}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-semibold cursor-pointer"
                          >
                            <Zap className="w-4 h-4" />
                            <span className="text-sm">Đăng lại</span>
                          </button>
                          
                          <button
                            onClick={() => handleDelete(listing.id)}
                            className="flex items-center justify-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span className="text-sm">Xóa</span>
                          </button>
                        </>
                      ) : listing.status === 'HIDDEN' && listing.orderStatus && listing.orderStatus !== 'COMPLETED' ? (
                        /* Đang có giao dịch hoạt động (Đang vận chuyển, Chờ thanh toán...) -> Khóa các thao tác */
                        <div className="p-3 bg-gray-50 border border-gray-200 text-gray-500 rounded-lg text-center text-xs font-semibold">
                          Tin đang khóa do có giao dịch
                        </div>
                      ) : (
                        /* Trạng thái bình thường */
                        <>
                          <Link
                            to={`/edit-listing/${listing.id}`}
                            className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-center"
                          >
                            <Edit className="w-4 h-4" />
                            <span className="text-sm font-semibold">Sửa</span>
                          </Link>
                          
                          {!listing.isBoosted && listing.status === 'APPROVED' && (
                            <Link
                              to={`/pricing?listingId=${listing.id}`}
                              className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg hover:from-yellow-500 hover:to-orange-600 transition-all text-center"
                            >
                              <Zap className="w-4 h-4" />
                              <span className="text-sm font-semibold">Đẩy tin</span>
                            </Link>
                          )}

                          <button 
                            onClick={() => handleDelete(listing.id)}
                            className="flex items-center justify-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-semibold cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span className="text-sm">Xóa</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Nút Phân trang (Pagination) */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
              disabled={currentPage === 0 || isLoading}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg disabled:opacity-50 disabled:bg-gray-100 hover:bg-gray-50 transition-colors font-medium"
            >
              Trang trước
            </button>
            <span className="text-gray-600 font-medium">
              Trang {currentPage + 1} / {totalPages}
            </span>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
              disabled={currentPage === totalPages - 1 || isLoading}
              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg disabled:opacity-50 disabled:bg-gray-100 hover:bg-gray-50 transition-colors font-medium"
            >
              Trang tiếp
            </button>
          </div>
        )}

      </div>
    </div>
  );
}