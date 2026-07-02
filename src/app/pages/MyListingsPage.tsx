import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Đổi react-router thành react-router-dom
import { Plus, Edit, Trash2, Eye, MessageSquare, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { CONDITIONS } from '../../utils/constants';
import { listingService } from '../../services/listingService';
import React from 'react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../components/ui/pagination';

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
  rejectionReason?: string;
};

export default function MyListingsPage() {
  const navigate = useNavigate();
  
  // States quản lý dữ liệu thực tế từ API
  const [myListings, setMyListings] = useState<ListingResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pageMap, setPageMap] = useState<Record<number, number>>({});
  
  // States cho Order Detail Modal
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const handleViewOrderDetail = async (orderId: number) => {
    try {
      setModalLoading(true);
      setShowOrderModal(true);
      setSelectedOrder(null);
      const res = await fetch(`http://localhost:8080/api/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedOrder(data);
      } else {
        toast.error('Không thể tải thông tin chi tiết đơn hàng');
        setShowOrderModal(false);
      }
    } catch (e) {
      console.error(e);
      toast.error('Lỗi kết nối khi tải chi tiết đơn hàng');
      setShowOrderModal(false);
    } finally {
      setModalLoading(false);
    }
  };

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
          toast.success('Đăng lại tin thành công!');
          // Tải lại trang hiện tại bằng cách reload nhẹ hoặc cập nhật state
          window.location.reload();
        } else {
          toast.error('Đăng lại tin thất bại!');
        }
      } catch (error) {
        console.error(error);
        toast.error('Lỗi đăng lại tin!');
      }
    }
  };

  const handleDelete = async (listingId: number) => {

    const userId = localStorage.getItem('userId');
    if (!userId) return;

    if (window.confirm('Bạn có chắc chắn muốn xóa vĩnh viễn tin đăng này không?')) {
      try {
        await listingService.deleteListing(String(listingId), userId);
        toast.success('Xóa tin thành công!');
        
        // Cập nhật lại state danh sách ngay trên UI để ẩn bài vừa xóa mà không cần tải lại trang
        setMyListings(prev => prev.filter(item => item.id !== listingId));
      } catch (error) {
        console.error(error);
        toast.error('Xóa bài đăng thất bại!');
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
        // Gọi API lấy 20 sản phẩm mỗi trang
        const data = await listingService.getMyListings(userId, currentPage, 20);
        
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
                <div key={listing.id} className="bg-white rounded-2xl shadow-sm border border-gray-150 overflow-hidden hover:shadow-md transition-all duration-300 p-5">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    
                    {/* 1. PRODUCT DETAILS & SPECS (lg:col-span-6) */}
                    <div className="lg:col-span-6 flex gap-4">
                      {/* Image */}
                      <div className="w-24 h-24 sm:w-28 sm:h-28 flex-shrink-0 relative rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
                        {displayImage ? (
                          <img
                            src={displayImage}
                            alt={listing.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Image</div>
                        )}
                        
                        {listing.isBoosted && (
                          <div className="absolute top-1.5 left-1.5 flex items-center gap-0.5 px-1.5 py-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-[9px] font-black uppercase rounded-full shadow-sm">
                            <Zap className="w-2.5 h-2.5 fill-white" />
                            VIP
                          </div>
                        )}
                      </div>

                      {/* Title & Specs */}
                      <div className="flex-grow space-y-2">
                        <Link
                          to={`/listing/${listing.id}`}
                          className="font-bold text-gray-900 hover:text-blue-600 line-clamp-2 text-sm sm:text-base leading-snug block"
                        >
                          {listing.title}
                        </Link>
                        
                        <div className="flex flex-wrap gap-1.5 items-center">
                          <span className={`px-2 py-0.5 ${conditionInfo?.color || 'bg-gray-100'} text-[10px] font-semibold rounded-md`}>
                            {conditionInfo?.label || listing.condition || 'Không xác định'}
                          </span>
                          
                          {getListingStatusBadge(listing)}
                          
                          {pageMap[listing.id] && (
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-md">
                              Trang {pageMap[listing.id]} trang chủ
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[11px] text-gray-500 font-medium">
                          <span className="px-2 py-0.5 bg-gray-100 rounded-md">{listing.cpu || 'N/A'}</span>
                          <span className="px-2 py-0.5 bg-gray-100 rounded-md">{listing.ram || 'N/A'}</span>
                          <span className="px-2 py-0.5 bg-gray-100 rounded-md">{listing.storage || 'N/A'}</span>
                        </div>

                        {listing.status === 'REJECTED' && listing.rejectionReason && (
                          <div className="mt-2.5 text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl p-2.5 font-semibold flex flex-col gap-1">
                            <span className="text-[10px] text-red-500 uppercase tracking-wider font-extrabold">Lý do từ chối:</span>
                            <span className="leading-relaxed">{listing.rejectionReason}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 2. TRANSACTION & ORDER STATUS BOX (lg:col-span-4) */}
                    <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l lg:border-r border-gray-100 px-0 lg:px-4 py-4 lg:py-0 self-stretch flex flex-col justify-center">
                      {listing.orderStatus ? (
                        /* Đang có giao dịch / Đã đặt hàng */
                        <div className="bg-blue-50/40 border border-blue-100 rounded-xl p-3.5 space-y-2.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-blue-500 uppercase tracking-wider">Thông tin đơn hàng</span>
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                              listing.orderStatus === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                              listing.orderStatus === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                              listing.orderStatus === 'SHIPPING' ? 'bg-orange-100 text-orange-800' :
                              listing.orderStatus === 'PAID_HOLDING' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {listing.orderStatus === 'PENDING_PAYMENT' ? 'Chờ thanh toán' :
                               listing.orderStatus === 'PAID_HOLDING' ? 'Chờ giao hàng' :
                               listing.orderStatus === 'SHIPPING' ? 'Đang vận chuyển' :
                               listing.orderStatus === 'CANCELLED' ? 'Đã hủy đơn' :
                               listing.orderStatus === 'COMPLETED' ? 'Thành công' : listing.orderStatus}
                            </span>
                          </div>
                          
                          <div className="text-xs text-gray-500 space-y-1">
                            <div className="flex justify-between"><span className="text-gray-400">Mã đơn:</span> <span className="font-semibold text-gray-700">#{listing.activeOrderId}</span></div>
                            <div className="flex justify-between"><span className="text-gray-400">Số tiền:</span> <span className="font-bold text-red-500">{listing.price?.toLocaleString('vi-VN')} ₫</span></div>
                          </div>

                          {listing.activeOrderId && (
                            <button
                              onClick={() => handleViewOrderDetail(listing.activeOrderId!)}
                              className="w-full text-center py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Xem khách mua & vận đơn</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        /* Chưa có giao dịch */
                        <div className="space-y-2 pl-2">
                          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Chưa có giao dịch</div>
                          <div className="text-xl font-black text-red-600">
                            {listing.price?.toLocaleString('vi-VN')} ₫
                          </div>
                          <div className="flex items-center gap-4 text-xs text-gray-400 font-medium">
                            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {listing.viewsCount || 0} xem</span>
                            <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> 0 chat</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 3. ACTIONS COLUMN (lg:col-span-2) */}
                    <div className="lg:col-span-2 flex flex-row lg:flex-col gap-2 w-full">
                      {listing.status === 'HIDDEN' && listing.orderStatus === 'CANCELLED' ? (
                        /* Đơn hàng bị hủy (Bom hàng) -> Cho phép Đăng lại hoặc Xóa */
                        <>
                          <button
                            onClick={() => handleRepublish(listing.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-all text-xs font-bold cursor-pointer"
                          >
                            <Zap className="w-3.5 h-3.5" />
                            <span>Đăng lại</span>
                          </button>
                          
                          <button
                            onClick={() => handleDelete(listing.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-red-300 text-red-600 hover:bg-red-50 rounded-xl transition-all text-xs font-bold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xóa</span>
                          </button>
                        </>
                      ) : listing.status === 'HIDDEN' && listing.orderStatus && listing.orderStatus !== 'COMPLETED' ? (
                        /* Đang có giao dịch hoạt động (Đang vận chuyển, Chờ thanh toán...) -> Khóa các thao tác chỉnh sửa */
                        <>
                          <button
                            disabled
                            className="flex-grow flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-200 bg-gray-50 text-gray-400 rounded-xl text-xs font-bold cursor-not-allowed opacity-50"
                            title="Tin đang trong giao dịch, không thể sửa"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Sửa</span>
                          </button>
                          
                          <button
                            disabled
                            className="flex-grow flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-200 bg-gray-50 text-gray-400 rounded-xl text-xs font-bold cursor-not-allowed opacity-50"
                            title="Tin đang trong giao dịch, không thể xóa"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xóa</span>
                          </button>
                        </>

                      ) : (
                        /* Trạng thái bình thường */
                        <>
                          <Link
                            to={`/edit-listing/${listing.id}`}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl transition-all text-xs font-bold text-center"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Sửa</span>
                          </Link>
                          
                          {!listing.isBoosted && listing.status === 'APPROVED' && (
                            <Link
                              to={`/pricing?listingId=${listing.id}`}
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white hover:opacity-95 rounded-xl transition-all text-xs font-bold text-center"
                            >
                              <Zap className="w-3.5 h-3.5" />
                              <span>Đẩy tin</span>
                            </Link>
                          )}

                          <button 
                            onClick={() => handleDelete(listing.id)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 border border-red-300 text-red-600 hover:bg-red-50 rounded-xl transition-all text-xs font-bold cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xóa</span>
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
        {totalPages >= 1 && (
          <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-center bg-white p-4 rounded-xl border border-gray-150 shadow-sm">
            <Pagination>
              <PaginationPrevious
                onClick={() => currentPage > 0 && setCurrentPage(currentPage - 1)}
                className={`disabled:opacity-50 ${currentPage === 0 ? 'pointer-events-none opacity-50' : ''}`}
                aria-disabled={currentPage === 0}
              />
              <PaginationContent>
                {(() => {
                  const pages = [];
                  const delta = 2;
                  const left = Math.max(0, currentPage - delta);
                  const right = Math.min(totalPages - 1, currentPage + delta);
                  for (let i = left; i <= right; i++) {
                    pages.push(i);
                  }
                  return pages.map(p => (
                    <PaginationItem key={p}>
                      <PaginationLink
                        onClick={() => setCurrentPage(p)}
                        isActive={p === currentPage}
                      >
                        {p + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ));
                })()}
              </PaginationContent>
              <PaginationNext
                onClick={() => currentPage < totalPages - 1 && setCurrentPage(currentPage + 1)}
                className={`disabled:opacity-50 ${currentPage === totalPages - 1 ? 'pointer-events-none opacity-50' : ''}`}
                aria-disabled={currentPage === totalPages - 1}
              />
            </Pagination>
          </div>
        )}

      </div>

      {showOrderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            {/* Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex justify-between items-center">
              <h3 className="text-lg font-bold">Chi tiết đơn giao dịch</h3>
              <button 
                onClick={() => setShowOrderModal(false)}
                className="text-white hover:text-gray-200 transition-colors text-2xl font-bold cursor-pointer focus:outline-none"
              >
                &times;
              </button>
            </div>

            {/* Content */}
            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-5 text-gray-700">
              {modalLoading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3">
                  <span className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></span>
                  <span className="text-sm font-medium text-gray-500">Đang tải thông tin đơn hàng...</span>
                </div>
              ) : selectedOrder ? (
                <>
                  {/* Mã đơn & Trạng thái */}
                  <div className="flex justify-between items-center border-b pb-3">
                    <div>
                      <div className="text-xs text-gray-400 font-semibold uppercase">Mã giao dịch</div>
                      <div className="text-sm font-bold text-gray-900">#{selectedOrder.id}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-400 font-semibold uppercase">Trạng thái</div>
                      <span className={`inline-block px-2.5 py-1 text-xs font-bold rounded-full mt-1 ${
                        selectedOrder.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                        selectedOrder.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                        selectedOrder.status === 'SHIPPING' ? 'bg-orange-100 text-orange-800' :
                        selectedOrder.status === 'PENDING_HUB_ASSIGNMENT' ? 'bg-blue-100 text-blue-800' :
                        selectedOrder.status === 'SHIPPING_TO_HUB' ? 'bg-indigo-100 text-indigo-800' :
                        selectedOrder.status === 'RECEIVED_AT_HUB' ? 'bg-purple-100 text-purple-800' :
                        selectedOrder.status === 'REJECTED_AT_HUB' ? 'bg-rose-100 text-rose-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {selectedOrder.status === 'PENDING_PAYMENT' ? 'Chờ thanh toán' :
                         selectedOrder.status === 'PENDING_HUB_ASSIGNMENT' ? 'Chờ gán Hub kiểm duyệt' :
                         selectedOrder.status === 'SHIPPING_TO_HUB' ? 'Người bán giao hàng tới Hub' :
                         selectedOrder.status === 'RECEIVED_AT_HUB' ? 'Đang kiểm duyệt tại Hub' :
                         selectedOrder.status === 'SHIPPING' ? 'Đang giao tới Người mua' :
                         selectedOrder.status === 'REJECTED_AT_HUB' ? 'Từ chối (Trả lại người bán)' :
                         selectedOrder.status === 'CANCELLED' ? 'Đã hủy' :
                         selectedOrder.status === 'COMPLETED' ? 'Thành công' : selectedOrder.status}
                      </span>
                    </div>
                  </div>

                  {/* Thông tin người mua */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Thông tin người mua</h4>
                    <div className="bg-gray-50 p-4 rounded-xl space-y-2 border border-gray-100">
                      <div className="text-sm"><span className="font-semibold text-gray-600">Họ và tên:</span> {selectedOrder.receiverName || 'Chưa cung cấp'}</div>
                      <div className="text-sm"><span className="font-semibold text-gray-600">Số điện thoại:</span> {selectedOrder.receiverPhone || 'Chưa cung cấp'}</div>
                      <div className="text-sm"><span className="font-semibold text-gray-600">Địa chỉ nhận hàng:</span> {selectedOrder.shippingAddress || 'Chưa cung cấp'}</div>
                      {selectedOrder.note && (
                        <div className="text-sm"><span className="font-semibold text-gray-600">Ghi chú:</span> <span className="italic text-gray-500">"{selectedOrder.note}"</span></div>
                      )}
                    </div>
                  </div>

                  {/* Kiểm duyệt Hub & Vận chuyển 2 Chặng */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Kiểm duyệt Hub & Vận chuyển</h4>
                    <div className="bg-gray-50 p-4 rounded-xl space-y-3 border border-gray-100 text-sm">
                      {selectedOrder.hubCode ? (
                        <>
                          <div className="border-b pb-2">
                            <span className="font-semibold text-blue-600">Địa điểm Hub:</span>{' '}
                            <span className="font-medium text-gray-900">
                              {selectedOrder.hubCode === 'BAC' ? 'Miền Bắc - Đại học Bách Khoa Hà Nội (Số 1 Đại Cồ Việt, Hai Bà Trưng, HN)' :
                               selectedOrder.hubCode === 'TRUNG' ? 'Miền Trung - Đại học Đà Nẵng (41 Lê Duẩn, Hải Châu, ĐN)' :
                               'Miền Nam - Đại học Nông Lâm TP.HCM (Quốc lộ 1A, Linh Trung, Thủ Đức, HCM)'}
                            </span>
                          </div>
                          
                          <div className="space-y-1">
                            <div className="font-semibold text-xs text-gray-400 uppercase">Chặng 1 (Người bán → Hub):</div>
                            <div>Mã vận đơn Leg 1: <span className="font-mono font-bold text-indigo-600 bg-white px-2 py-0.5 border rounded">{selectedOrder.shippingCodeToHub || 'Đang tạo...'}</span></div>
                            {selectedOrder.shippingFeeToHub && <div>Phí ship Leg 1: <span className="font-medium">{selectedOrder.shippingFeeToHub.toLocaleString('vi-VN')} ₫</span></div>}
                          </div>

                          {selectedOrder.shippingCodeToBuyer && (
                            <div className="space-y-1 border-t pt-2">
                              <div className="font-semibold text-xs text-gray-400 uppercase">Chặng 2 (Hub → Người nhận):</div>
                              <div>Mã vận đơn Leg 2: <span className="font-mono font-bold text-orange-600 bg-white px-2 py-0.5 border rounded">{selectedOrder.shippingCodeToBuyer}</span></div>
                              {selectedOrder.shippingFeeToBuyer && <div>Phí ship Leg 2: <span className="font-medium">{selectedOrder.shippingFeeToBuyer.toLocaleString('vi-VN')} ₫</span></div>}
                            </div>
                          )}

                          {selectedOrder.verificationReport && (
                            <div className="border-t pt-2 p-2 bg-white rounded border border-gray-200">
                              <div className="font-semibold text-xs text-gray-500">Kết quả kiểm duyệt Laptop của Hub:</div>
                              <div className="text-xs text-gray-700 italic mt-1">"{selectedOrder.verificationReport}"</div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-gray-500 italic text-center py-2">Hệ thống đang chỉ định Hub kiểm duyệt gần nhất với người bán. Vui lòng chờ...</div>
                      )}
                    </div>
                  </div>

                  {/* Thông tin thanh toán */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Thông tin thanh toán</h4>
                    <div className="bg-gray-50 p-4 rounded-xl space-y-2 border border-gray-100">
                      <div className="text-sm"><span className="font-semibold text-gray-600">Phương thức:</span> {selectedOrder.paymentMethod || 'COD'}</div>
                      <div className="text-sm flex justify-between items-center"><span className="font-semibold text-gray-600">Tổng thanh toán (đã cộng ship):</span> <span className="text-base font-bold text-red-600">{selectedOrder.amount ? `${selectedOrder.amount.toLocaleString('vi-VN')} ₫` : '0 ₫'}</span></div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-10 text-gray-500 font-medium">Không thể tìm thấy thông tin đơn hàng này.</div>
              )}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t flex justify-end">
              <button 
                onClick={() => setShowOrderModal(false)}
                className="px-5 py-2.5 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-xl transition-colors cursor-pointer text-sm"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}