import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  User,
  Copy,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  XCircle,
  ChevronRight,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../components/ui/pagination';
import { useApp } from '../../context/AppContext';

export default function OrdersPage() {
  const { user } = useApp();
  const [orders, setOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'buying' | 'selling'>('buying');
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [totalElements, setTotalElements] = useState<number>(0);
  const itemsPerPage = 20;

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Confirm modal state
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ open: false, title: '', message: '', onConfirm: () => {} });
  const openConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({ open: true, title, message, onConfirm });
  };
  const closeConfirm = () => setConfirmModal({ open: false, title: '', message: '', onConfirm: () => {} });

  useEffect(() => {
    if (!user?.id) return;
    loadOrders();
  }, [user, activeTab, currentPage, statusFilter]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const url = activeTab === 'buying'
        ? `http://localhost:8080/api/orders/buyer/${user?.id}?page=${currentPage}&size=${itemsPerPage}&status=${statusFilter}`
        : `http://localhost:8080/api/orders/seller/${user?.id}?page=${currentPage}&size=${itemsPerPage}&status=${statusFilter}`;
      
      const res = await axios.get(url);
      const data = res.data;
      
      const content = (data.content || []).map((o: any) => ({
        ...o,
        _isBuyer: activeTab === 'buying'
      }));

      setOrders(content);
      setTotalPages(data.totalPages || 0);
      setTotalElements(data.totalElements || 0);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: 'buying' | 'selling') => {
    setActiveTab(tab);
    setCurrentPage(0);
  };

  const handleFilterChange = (filter: string) => {
    setStatusFilter(filter);
    setCurrentPage(0);
  };

  const handleCancelOrder = (orderId: number) => {
    openConfirm(
      'Xác nhận hủy đơn hàng',
      'Bạn có chắc chắn muốn HỦY đơn hàng này không? Hành động này không thể hoàn tác.',
      async () => {
        closeConfirm();
        try {
          await axios.post(`http://localhost:8080/api/orders/cancel/${orderId}`);
          showToast('Đơn hàng đã được hủy thành công!', 'success');
          loadOrders();
        } catch (err: any) {
          const msg = err?.response?.data?.message || 'Không thể thực hiện hủy đơn hàng.';
          showToast(msg, 'error');
        }
      }
    );
  };

  const handleRepay = async (orderId: number) => {
    try {
      const res = await axios.post(`http://localhost:8080/api/orders/repay/${orderId}`);
      if (res.data && res.data.paymentUrl) {
        window.location.href = res.data.paymentUrl;
      } else {
        showToast('Không thể khởi tạo link thanh toán.', 'error');
      }
    } catch (err) {
      showToast('Lỗi kết nối thanh toán.', 'error');
    }
  };

  const confirmReceived = (orderId: number) => {
    openConfirm(
      'Xác nhận nhận hàng',
      'Xác nhận bạn đã nhận được Laptop và đồng ý giải ngân tiền cho người bán?',
      async () => {
        closeConfirm();
        try {
          await axios.post(`http://localhost:8080/api/orders/confirm/${orderId}`);
          showToast('Đã xác nhận nhận hàng thành công!', 'success');
          loadOrders();
        } catch (error) {
          console.error(error);
          showToast('Xác nhận thất bại.', 'error');
        }
      }
    );
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case 'PENDING_PAYMENT':
        return {
          text: 'Chờ thanh toán',
          color: 'bg-amber-50 text-amber-700 border-amber-200'
        };
      case 'PENDING_HUB_ASSIGNMENT':
        return {
          text: 'Chờ gán Hub kiểm duyệt',
          color: 'bg-blue-50 text-blue-700 border-blue-200 font-semibold'
        };
      case 'SHIPPING_TO_HUB':
        return {
          text: 'Người bán chuyển tới Hub',
          color: 'bg-indigo-50 text-indigo-700 border-indigo-200'
        };
      case 'RECEIVED_AT_HUB':
        return {
          text: 'Đang kiểm duyệt tại Hub',
          color: 'bg-purple-50 text-purple-700 border-purple-200 font-semibold'
        };
      case 'REJECTED_AT_HUB':
        return {
          text: 'Từ chối kiểm duyệt (Trả lại seller)',
          color: 'bg-red-50 text-red-700 border-red-200'
        };
      case 'PAID_HOLDING':
        return {
          text: 'Đang tạm giữ tiền',
          color: 'bg-cyan-50 text-cyan-700 border-cyan-200'
        };
      case 'SHIPPING':
        return {
          text: 'Đang giao tới người mua',
          color: 'bg-orange-50 text-orange-700 border-orange-200'
        };
      case 'DELIVERED_TO_BUYER':
        return {
          text: 'Đã giao hàng (Chờ xác nhận)',
          color: 'bg-teal-50 text-teal-800 border-teal-200 font-bold'
        };
      case 'COMPLETED':
        return {
          text: 'Hoàn thành',
          color: 'bg-green-50 text-green-700 border-green-200'
        };
      case 'CANCELLED':
        return {
          text: 'Đã hủy',
          color: 'bg-gray-100 text-gray-600 border-gray-200'
        };
      case 'RETURNING_TO_HUB':
        return {
          text: 'Đang hoàn về Hub',
          color: 'bg-pink-50 text-pink-700 border-pink-200'
        };
      case 'RETURNED_TO_HUB':
        return {
          text: 'Hub đã nhận hàng hoàn',
          color: 'bg-rose-50 text-rose-700 border-rose-200 font-semibold'
        };
      case 'RETURNING_TO_SELLER':
        return {
          text: 'Hub đang trả hàng về seller',
          color: 'bg-teal-50 text-teal-700 border-teal-200'
        };
      case 'RETURNED_TO_SELLER':
        return {
          text: 'Đã trả hàng về người bán',
          color: 'bg-slate-100 text-slate-700 border-slate-300'
        };
      default:
        return {
          text: status,
          color: 'bg-gray-50 text-gray-600 border-gray-200'
        };
    }
  };

  const paginatedOrders = orders;

  return (
    <div className="min-h-screen bg-gray-50/50 py-10">
      <div className="max-w-5xl mx-auto px-4">
        
        {/* Header Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Đơn hàng của tôi</h1>
          <p className="text-sm text-gray-500 mt-2">Theo dõi trạng thái giao dịch, hành trình bưu kiện & dòng tiền ký quỹ Escrow của bạn</p>
        </div>

        {/* Custom Premium Tabs switcher */}
        <div className="flex border-b border-gray-200 mb-6 bg-white p-1.5 rounded-xl shadow-sm border">
          <button
            onClick={() => handleTabChange('buying')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-lg transition-all ${
              activeTab === 'buying' 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <ShoppingBagIcon className="w-4 h-4" />
            Đơn mua của tôi
          </button>
          <button
            onClick={() => handleTabChange('selling')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-lg transition-all ${
              activeTab === 'selling' 
                ? 'bg-purple-600 text-white shadow-md' 
                : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
            }`}
          >
            <TagIcon className="w-4 h-4" />
            Đơn bán của tôi
          </button>
        </div>

        {/* Status Filter Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 bg-white p-4 rounded-2xl border border-gray-200/80 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-700">Lọc theo trạng thái:</span>
            <select
              value={statusFilter}
              onChange={(e) => handleFilterChange(e.target.value)}
              className="text-sm bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 font-bold text-gray-700 shadow-sm transition-all"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="PENDING_PAYMENT">Chờ thanh toán</option>
              <option value="PENDING_HUB_ASSIGNMENT">Chờ gán Hub kiểm duyệt</option>
              <option value="SHIPPING_TO_HUB">Người bán chuyển tới Hub</option>
              <option value="RECEIVED_AT_HUB">Đang kiểm duyệt tại Hub</option>
              <option value="REJECTED_AT_HUB">Từ chối kiểm duyệt (Trả lại seller)</option>
              <option value="PAID_HOLDING">Đang tạm giữ tiền</option>
              <option value="SHIPPING">Đang giao tới người mua</option>
              <option value="DELIVERED_TO_BUYER">Đã giao hàng (Chờ xác nhận)</option>
              <option value="COMPLETED">Hoàn thành</option>
              <option value="CANCELLED">Đã hủy</option>
              <option value="RETURNING_TO_HUB">Đang hoàn về Hub</option>
              <option value="RETURNED_TO_HUB">Hub đã nhận hàng hoàn</option>
              <option value="RETURNING_TO_SELLER">Hub đang trả hàng về seller</option>
              <option value="RETURNED_TO_SELLER">Đã trả hàng về người bán</option>
            </select>
          </div>
          {totalElements > 0 && (
            <span className="text-xs text-gray-500 font-medium">
              Tìm thấy <span className="font-bold text-gray-800">{totalElements}</span> đơn hàng
            </span>
          )}
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border shadow-sm">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="text-sm text-gray-500 mt-3 font-medium">Đang tải danh sách đơn hàng...</p>
          </div>
        ) : totalElements === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100 flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mb-4">
              <Package className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-1">Chưa có đơn hàng nào</h2>
            <p className="text-gray-400 text-sm max-w-sm mt-1">
              {activeTab === 'buying' 
                ? 'Bạn chưa thực hiện giao dịch mua laptop nào trên hệ thống.' 
                : 'Chưa có người mua nào đặt hàng sản phẩm laptop của bạn.'}
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100 flex flex-col items-center justify-center">
            <div className="w-20 h-20 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mb-4">
              <Package className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-1">Không tìm thấy đơn hàng</h2>
            <p className="text-gray-400 text-sm max-w-sm mt-1">
              Không có đơn hàng nào của bạn đang ở trạng thái đã chọn.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {paginatedOrders.map((order) => {
              const statusCfg = getStatusConfig(order.status);
              
              return (
                <div key={order.id} className="bg-white rounded-3xl shadow-sm border border-gray-200/80 overflow-hidden hover:shadow-md transition-shadow">
                  
                  {/* Header info */}
                  <div className="p-5 bg-gray-50/50 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Mã đơn hàng</span>
                        <div className="text-lg font-extrabold text-gray-900">#{order.id}</div>
                      </div>
                      <div className="h-8 w-[1px] bg-gray-200 hidden sm:block"></div>
                      <div>
                        <span className="text-xs text-gray-400 font-semibold block">Ngày tạo</span>
                        <span className="text-xs font-bold text-gray-700">{new Date(order.createdAt).toLocaleString('vi-VN')}</span>
                      </div>
                    </div>
                    <span className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${statusCfg.color}`}>
                      {statusCfg.text}
                    </span>
                  </div>

                  {/* Order Details Body */}
                  <div className="p-6">
                    <div className="flex flex-col lg:flex-row gap-6">
                      
                      {/* Product Thumbnail */}
                      <div className="w-full lg:w-48 h-36 flex-shrink-0 bg-gray-50 border rounded-2xl overflow-hidden">
                        <img
                          src={
                            order.listing?.images && order.listing.images.length > 0
                              ? order.listing.images[0]
                              : (order.listing?.thumbnailUrl || 'https://placehold.co/300x200')
                          }
                          alt="Product"
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info details */}
                      <div className="flex-grow space-y-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
                            {order.listing?.title}
                          </h3>
                          <p className="text-xs text-gray-400 mt-1">
                            Cấu hình: {order.listing?.cpu} / {order.listing?.ram} RAM / {order.listing?.storage} SSD
                          </p>
                        </div>

                        {/* Two Columns details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm border-t border-b border-gray-100 py-3 bg-gray-50/20 px-3 rounded-xl">
                          <div className="flex items-center gap-2.5 text-gray-600">
                            <User className="w-4 h-4 text-gray-400" />
                            <span>
                              {activeTab === 'buying' 
                                ? <>Người bán: <span className="font-bold text-gray-800">{order.seller?.fullName}</span></>
                                : <>Người mua: <span className="font-bold text-gray-800">{order.buyer?.fullName}</span></>}
                            </span>
                          </div>
                          <div className="flex items-center gap-2.5 text-gray-600">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span>SĐT nhận: <span className="font-bold text-gray-800">{order.receiverPhone}</span></span>
                          </div>
                          <div className="flex items-center gap-2.5 text-gray-600 md:col-span-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span className="truncate">Địa chỉ nhận: <span className="font-bold text-gray-800">{order.shippingAddress}</span></span>
                          </div>
                        </div>

                        {/* Amounts block */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                          <div className="flex items-center gap-2 text-xs text-gray-500 font-medium">
                            <CreditCard className="w-4 h-4 text-gray-400" />
                            <span>Thanh toán: <span className="font-bold text-gray-700">{order.paymentMethod === 'VNPAY' ? 'VNPay (Đã thanh toán)' : 'COD (Thanh toán khi nhận hàng)'}</span></span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs text-gray-400 block font-medium">Tổng thanh toán (gồm ship)</span>
                            <span className="text-2xl font-black text-red-600">{Number(order.amount).toLocaleString('vi-VN')} ₫</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Regional Hub Intermediary Details */}
                    {order.hubCode && (
                      <div className="mt-6 p-4 bg-purple-50/30 border border-purple-100/50 rounded-2xl">
                        <h4 className="font-bold text-xs text-purple-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <span>📍</span> Hub kiểm duyệt trung chuyển chỉ định
                        </h4>
                        <div className="text-sm text-gray-800">
                          <span className="font-bold text-purple-900">
                            {order.hubCode === 'BAC' ? 'Hub Miền Bắc - Đại học Bách Khoa Hà Nội' :
                             order.hubCode === 'TRUNG' ? 'Hub Miền Trung - Đại học Đà Nẵng' :
                             'Hub Miền Nam - Đại học Nông Lâm TP.HCM'}
                          </span>
                          <p className="text-xs text-gray-500 mt-1">
                            {order.hubCode === 'BAC' ? 'Số 1 Đại Cồ Việt, Bách Khoa, Hai Bà Trưng, Hà Nội' :
                             order.hubCode === 'TRUNG' ? '41 Lê Duẩn, Hải Châu, Đà Nẵng' :
                             'Đường Quốc lộ 1A, Linh Trung, Thủ Đức, TP. Hồ Chí Minh'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Timeline & Shipping Tracking Code timeline */}
                    {(order.shippingCodeToHub || order.shippingCodeToBuyer || order.shippingCodeReturnToSeller) && (
                      <div className="mt-6 border-t border-gray-100 pt-6">
                        <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                          <Truck className="w-4 h-4 text-blue-600" /> Hành trình vận chuyển liên kết GHN
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Leg 1 */}
                          {order.shippingCodeToHub && (
                            <div className="p-3.5 rounded-xl border bg-gray-50/50 border-gray-200">
                              <span className="text-xs font-bold text-gray-500 uppercase">Chặng 1: Giao tới Hub</span>
                              <div className="text-xs mt-1.5 space-y-1 text-gray-700">
                                <div>Mã vận đơn: 
                                  <span className="font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded ml-1 border border-blue-100">
                                    {order.shippingCodeToHub}
                                  </span>
                                </div>
                                <div className="text-[10px] text-gray-400">Cước phí chặng 1: {order.shippingFeeToHub?.toLocaleString('vi-VN')} ₫</div>
                              </div>
                            </div>
                          )}

                          {/* Leg 2 */}
                          {order.shippingCodeToBuyer && (
                            <div className="p-3.5 rounded-xl border bg-gray-50/50 border-gray-200">
                              <span className="text-xs font-bold text-gray-500 uppercase">Chặng 2: Hub phát khách</span>
                              <div className="text-xs mt-1.5 space-y-1 text-gray-700">
                                <div>Mã vận đơn: 
                                  <span className="font-mono font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded ml-1 border border-emerald-100">
                                    {order.shippingCodeToBuyer}
                                  </span>
                                </div>
                                <div className="text-[10px] text-gray-400">Cước phí chặng 2: {order.shippingFeeToBuyer?.toLocaleString('vi-VN')} ₫</div>
                              </div>
                            </div>
                          )}

                          {/* Return Leg */}
                          {order.shippingCodeReturnToSeller && (
                            <div className="p-3.5 rounded-xl border bg-rose-50/30 border-rose-200/50">
                              <span className="text-xs font-bold text-rose-700 uppercase">Chặng Hoàn Trả: Về Seller</span>
                              <div className="text-xs mt-1.5 space-y-1 text-gray-700">
                                <div>Mã vận đơn: 
                                  <span className="font-mono font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded ml-1 border border-rose-100">
                                    {order.shippingCodeReturnToSeller}
                                  </span>
                                </div>
                                <div className="text-[10px] text-gray-400">Cước phí hoàn trả: {order.shippingFeeReturnToSeller?.toLocaleString('vi-VN')} ₫</div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Inspection Logs reports */}
                    {(order.verificationReport || order.returnVerificationReport) && (
                      <div className="mt-6 border-t border-gray-100 pt-6 space-y-4">
                        {order.verificationReport && (
                          <div className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/60">
                            <h5 className="font-bold text-xs text-amber-800 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                              <ShieldCheck className="w-4 h-4 text-amber-600" /> Biên bản kiểm duyệt thiết bị tại Hub
                            </h5>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap bg-white p-3 rounded-xl border border-amber-100 shadow-sm leading-relaxed">
                              {order.verificationReport}
                            </p>
                          </div>
                        )}

                        {order.returnVerificationReport && (
                          <div className="p-4 rounded-2xl bg-rose-50/40 border border-rose-200/60">
                            <h5 className="font-bold text-xs text-rose-800 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                              <ShieldAlert className="w-4 h-4 text-rose-600" /> Biên bản kiểm định chất lượng hàng hoàn trả
                            </h5>
                            <p className="text-sm text-gray-700 whitespace-pre-wrap bg-white p-3 rounded-xl border border-rose-100 shadow-sm leading-relaxed">
                              {order.returnVerificationReport}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Timeline status indicator */}
                    <div className="mt-6 border-t border-gray-100 pt-6">
                      <h4 className="font-bold text-xs text-gray-400 uppercase tracking-wider mb-4">Trình tự bưu kiện</h4>
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            order.status !== 'PENDING_PAYMENT' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'
                          }`}>1</div>
                          <span className="text-xs font-bold text-gray-700">Tạo đơn thành công</span>
                        </div>
                        <div className="w-[1.5px] h-4 bg-gray-300 md:w-8 md:h-[1.5px] mx-auto md:mx-0"></div>
                        
                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            ['RECEIVED_AT_HUB', 'REJECTED_AT_HUB', 'SHIPPING', 'DELIVERED_TO_BUYER', 'COMPLETED', 'RETURNING_TO_HUB', 'RETURNED_TO_HUB', 'RETURNING_TO_SELLER', 'RETURNED_TO_SELLER'].includes(order.status)
                              ? 'bg-green-500 text-white'
                              : order.status === 'SHIPPING_TO_HUB' ? 'bg-blue-500 text-white animate-pulse' : 'bg-gray-200 text-gray-600'
                          }`}>2</div>
                          <span className="text-xs font-bold text-gray-700">Hub tiếp nhận & Kiểm duyệt</span>
                        </div>
                        <div className="w-[1.5px] h-4 bg-gray-300 md:w-8 md:h-[1.5px] mx-auto md:mx-0"></div>

                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            ['DELIVERED_TO_BUYER', 'COMPLETED'].includes(order.status)
                              ? 'bg-green-500 text-white'
                              : order.status === 'SHIPPING' ? 'bg-blue-500 text-white animate-pulse' : 'bg-gray-200 text-gray-600'
                          }`}>3</div>
                          <span className="text-xs font-bold text-gray-700">Phát hàng ➔ Khách</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions button footer */}
                    <div className="mt-6 border-t border-gray-100 pt-5 flex flex-wrap justify-end gap-3">
                      
                      {/* BUYER ACTIONS */}
                      {order._isBuyer && (
                        <>
                          {order.status === 'PENDING_PAYMENT' && (
                            <>
                              <button
                                onClick={() => handleCancelOrder(order.id)}
                                className="px-5 py-2.5 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl text-sm font-bold transition-all shadow-sm"
                              >
                                Hủy đơn
                              </button>
                              <button
                                onClick={() => handleRepay(order.id)}
                                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold transition-all shadow-sm flex items-center gap-1"
                              >
                                Thanh toán ngay
                              </button>
                            </>
                          )}

                          {order.status === 'PENDING_HUB_ASSIGNMENT' && (
                            <button
                              onClick={() => handleCancelOrder(order.id)}
                              className="px-5 py-2.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-sm font-bold transition-all shadow-sm"
                            >
                              Hủy đơn hàng
                            </button>
                          )}

                          {order.status === 'DELIVERED_TO_BUYER' && (
                            <div className="flex flex-col gap-3 w-full bg-emerald-50 border border-emerald-100 rounded-2xl p-4">
                              <span className="text-xs text-emerald-800 font-bold flex items-center gap-1.5">
                                <span>🎉</span> Đơn hàng đã giao thành công tới bạn lúc: {new Date(order.deliveredAtBuyerAt || order.updatedAt).toLocaleString('vi-VN')}
                              </span>
                              <span className="text-xs text-gray-500 font-semibold leading-relaxed">
                                ⚠️ Bạn có tối đa 3 ngày để trải nghiệm thiết bị. Nếu không có vấn đề gì hoặc bạn bấm xác nhận bên dưới, hệ thống sẽ gửi yêu cầu giải ngân đối soát cho Người bán lên Ban quản trị. Nếu quá 3 ngày không phản hồi, hệ thống sẽ tự động quyết toán tiền cho Người bán.
                              </span>
                              <button
                                onClick={() => confirmReceived(order.id)}
                                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-bold transition-all shadow-sm flex items-center justify-center gap-1 self-end sm:self-start"
                              >
                                Đã nhận máy ổn định (Quyết toán)
                              </button>
                            </div>
                          )}

                          {order.status === 'COMPLETED' && (
                            <span className="px-4 py-2 bg-green-50 text-green-700 border border-green-200 rounded-xl text-xs font-bold">
                              ✅ Giao dịch hoàn tất (Đã gửi yêu cầu quyết toán)
                            </span>
                          )}
                        </>
                      )}

                      {/* SELLER ACTIONS */}
                      {!order._isBuyer && (
                        <>
                          {order.status === 'PENDING_HUB_ASSIGNMENT' && (
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 w-full">
                              <span className="text-xs text-amber-600 bg-amber-50 px-4 py-2 rounded-xl border border-amber-100 font-semibold">
                                ⌛ Chờ Ban quản trị chỉ định Hub trung chuyển gần bạn nhất...
                              </span>
                              <button
                                onClick={() => handleCancelOrder(order.id)}
                                className="px-5 py-2.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold transition-all shadow-sm self-end sm:self-auto"
                              >
                                Hủy đơn hàng
                              </button>
                            </div>
                          )}

                          {order.status === 'SHIPPING_TO_HUB' && (
                            <div className="text-xs text-blue-700 bg-blue-50 px-4 py-3 rounded-xl border border-blue-100 font-medium">
                              📦 Vui lòng đóng gói máy, ghi kèm mã vận đơn <span className="font-mono font-bold underline">{order.shippingCodeToHub}</span> và giao cho shipper bưu tá GHN thu gom.
                            </div>
                          )}

                          {order.status === 'DELIVERED_TO_BUYER' && (
                            <div className="text-xs text-teal-700 bg-teal-50 px-4 py-3 rounded-xl border border-teal-100 font-medium w-full">
                              📦 Đơn hàng đã giao thành công tới Người mua lúc: {new Date(order.deliveredAtBuyerAt || order.updatedAt).toLocaleString('vi-VN')}.
                              <p className="mt-1.5 text-gray-500 font-semibold">
                                Người mua có tối đa 3 ngày kiểm tra máy. Sau 3 ngày (hoặc ngay khi người mua bấm xác nhận), hệ thống sẽ tạo yêu cầu thanh toán gửi đến Ban quản trị duyệt và cộng tiền vào số dư ví của bạn.
                              </p>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Pagination Controls */}
            {totalPages >= 1 && (
              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-center bg-white p-4 rounded-3xl border border-gray-200/80 shadow-sm">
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
        )}
      </div>

      {/* ===== TOAST NOTIFICATION POPUP ===== */}
      {toast && (
        <div className="fixed top-6 right-6 z-[9999] animate-slide-in-right">
          <div className={`flex items-center gap-3 px-5 py-4 rounded-2xl shadow-2xl border backdrop-blur-sm max-w-sm ${
            toast.type === 'success' ? 'bg-green-50/95 border-green-200 text-green-800' :
            toast.type === 'error' ? 'bg-red-50/95 border-red-200 text-red-800' :
            'bg-blue-50/95 border-blue-200 text-blue-800'
          }`}>
            <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
              toast.type === 'success' ? 'bg-green-500' :
              toast.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
            }`}>
              {toast.type === 'success' && <CheckCircle className="w-5 h-5 text-white" />}
              {toast.type === 'error' && <XCircle className="w-5 h-5 text-white" />}
              {toast.type === 'info' && <AlertCircle className="w-5 h-5 text-white" />}
            </div>
            <p className="text-sm font-semibold leading-snug">{toast.message}</p>
            <button onClick={() => setToast(null)} className="ml-auto text-gray-400 hover:text-gray-600 transition-colors">
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ===== CONFIRM MODAL ===== */}
      {confirmModal.open && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 w-full max-w-md mx-4 overflow-hidden animate-scale-in">
            <div className="p-6 text-center">
              <div className="w-14 h-14 mx-auto mb-4 bg-amber-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-7 h-7 text-amber-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{confirmModal.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{confirmModal.message}</p>
            </div>
            <div className="flex border-t border-gray-100">
              <button
                onClick={closeConfirm}
                className="flex-1 py-3.5 text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors"
              >
                Không, quay lại
              </button>
              <div className="w-[1px] bg-gray-100"></div>
              <button
                onClick={confirmModal.onConfirm}
                className="flex-1 py-3.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inline animation styles */}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-slide-in-right { animation: slideInRight 0.35s ease-out; }
        .animate-scale-in { animation: scaleIn 0.2s ease-out; }
      `}</style>
    </div>
  );
}

// Icon helper components
function ShoppingBagIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function TagIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.41 2.41 0 0 0 3.408 0l5.832-5.832a2.41 2.41 0 0 0 0-3.408Z" />
      <path d="m6 9 .01-.01" />
    </svg>
  );
}