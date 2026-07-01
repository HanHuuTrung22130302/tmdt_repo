import React, { useState } from 'react';
import { Eye, X as CloseIcon } from 'lucide-react';
import { adminService } from '../../../services/adminService';
import { Order } from '../../../types';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../ui/pagination';

interface AdminOrdersTabProps {
  orders: Order[];
  ordersPage: number;
  setOrdersPage: (page: number) => void;
  totalPages: number;
  totalElements: number;
  orderStatusFilter: string;
  setOrderStatusFilter: (status: string) => void;
  fetchData: () => void;
}

export default function AdminOrdersTab({
  orders,
  ordersPage,
  setOrdersPage,
  totalPages,
  totalElements,
  orderStatusFilter,
  setOrderStatusFilter,
  fetchData
}: AdminOrdersTabProps) {
  // Order Escrow Detail & Filter & Pagination states
  const [selectedOrderForDetail, setSelectedOrderForDetail] = useState<Order | null>(null);
  const [showOrderDetailModal, setShowOrderDetailModal] = useState(false);
  const [orderDetailLoading, setOrderDetailLoading] = useState(false);

  // Hub Assignment Modal State
  const [showHubModal, setShowHubModal] = useState(false);
  const [selectedOrderForHub, setSelectedOrderForHub] = useState<Order | null>(null);
  const [suggestedHub, setSuggestedHub] = useState<'BAC' | 'TRUNG' | 'NAM'>('NAM');
  const [chosenHub, setChosenHub] = useState<'BAC' | 'TRUNG' | 'NAM'>('NAM');
  const [assigningHub, setAssigningHub] = useState(false);

  // Verification Modal State
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [selectedOrderForVerify, setSelectedOrderForVerify] = useState<Order | null>(null);
  const [verificationReport, setVerificationReport] = useState('');
  const [verifyingOrder, setVerifyingOrder] = useState(false);

  // Return Verification Modal State
  const [showReturnVerifyModal, setShowReturnVerifyModal] = useState(false);
  const [selectedOrderForReturnVerify, setSelectedOrderForReturnVerify] = useState<Order | null>(null);
  const [returnVerificationReport, setReturnVerificationReport] = useState('');
  const [verifyingReturn, setVerifyingReturn] = useState(false);

  const handleViewOrderDetail = async (orderId: number) => {
    try {
      setOrderDetailLoading(true);
      setShowOrderDetailModal(true);
      setSelectedOrderForDetail(null);
      const res = await fetch(`http://localhost:8080/api/orders/${orderId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedOrderForDetail(data);
      } else {
        alert('Không thể tải thông tin chi tiết đơn hàng');
        setShowOrderDetailModal(false);
      }
    } catch (e) {
      console.error(e);
      alert('Lỗi kết nối khi tải chi tiết đơn hàng');
      setShowOrderDetailModal(false);
    } finally {
      setOrderDetailLoading(false);
    }
  };

  const handleAssignHub = async () => {
    if (!selectedOrderForHub) return;
    setAssigningHub(true);
    try {
      await adminService.assignHub(selectedOrderForHub.id, chosenHub);
      alert('Gán Hub thành công! Mã vận chuyển Leg 1 đã được tạo trên GHN.');
      setShowHubModal(false);
      fetchData();
    } catch (e) {
      alert('Gán Hub thất bại!');
    } finally {
      setAssigningHub(false);
    }
  };

  const itemsPerPage = 20;
  const paginatedOrders = orders;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col flex-grow flex-1 min-h-0 w-full">
      {/* Header & Filter Controls */}
      <div className="p-4 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50/50 flex-shrink-0">
        <div>
          <h3 className="font-semibold text-gray-800">Quản lý giao dịch & Hub kiểm duyệt</h3>
          <p className="text-xs text-gray-500 mt-1">Đồng bộ trực tiếp hành trình vận chuyển từ hệ thống GHN</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 font-medium">Lọc trạng thái:</span>
          <select
            value={orderStatusFilter}
            onChange={(e) => {
              setOrderStatusFilter(e.target.value);
              setOrdersPage(0);
            }}
            className="text-sm bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 shadow-sm font-medium"
          >
            <option value="ALL">Tất cả đơn hàng ({totalElements})</option>
            <option value="PENDING_PAYMENT">Chờ thanh toán</option>
            <option value="PENDING_HUB_ASSIGNMENT">Chờ gán Hub</option>
            <option value="SHIPPING_TO_HUB">Người bán ➔ Hub</option>
            <option value="RECEIVED_AT_HUB">Đang kiểm duyệt tại Hub</option>
            <option value="SHIPPING">Hub ➔ Người mua</option>
            <option value="DELIVERED_TO_BUYER">Giao thành công (Chờ duyệt)</option>
            <option value="COMPLETED">Thành công</option>
            <option value="CANCELLED">Đã hủy</option>
            <option value="REJECTED_AT_HUB">Từ chối (Trả seller)</option>
            <option value="RETURNING_TO_HUB">Đang hoàn về Hub</option>
            <option value="RETURNED_TO_HUB">Hàng hoàn đã tới Hub</option>
            <option value="RETURNING_TO_SELLER">Đang hoàn về Seller</option>
            <option value="RETURNED_TO_SELLER">Đã hoàn trả Seller</option>
          </select>
        </div>
      </div>

      {/* Table wrapper with fixed max-height and custom scrollbars */}
      <div className="overflow-x-auto overflow-y-auto flex-grow flex-1 min-h-0">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200 sticky top-0 z-10">
              <th className="p-4 font-medium bg-gray-50">Đơn hàng</th>
              <th className="p-4 font-medium bg-gray-50">Sản phẩm / Giá</th>
              <th className="p-4 font-medium bg-gray-50">Người bán</th>
              <th className="p-4 font-medium bg-gray-50">Người nhận / Địa chỉ</th>
              <th className="p-4 font-medium bg-gray-50">Trạng thái</th>
              <th className="p-4 font-medium bg-gray-50">Vận chuyển & Hub</th>
              <th className="p-4 font-medium bg-gray-50 text-center">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {paginatedOrders.map(order => (
              <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="p-4 font-bold text-gray-900">
                  <div>#{order.id}</div>
                  <div className="text-xs text-gray-400 font-normal">{new Date(order.createdAt).toLocaleDateString('vi-VN')}</div>
                </td>
                <td className="p-4">
                  <div className="font-medium text-gray-900 truncate max-w-xs">{order.listing?.title}</div>
                  <div className="text-sm font-bold text-red-600">{(order.listing?.price || 0).toLocaleString('vi-VN')} ₫</div>
                  <div className="text-xs text-gray-400">Ship: {order.shippingFee?.toLocaleString('vi-VN')} ₫ ({order.paymentMethod})</div>
                </td>
                <td className="p-4">
                  <div className="font-medium text-gray-900">{order.seller?.fullName}</div>
                  <div className="text-xs text-gray-500 max-w-[180px] truncate">{order.listing?.location}</div>
                </td>
                <td className="p-4">
                  <div className="font-medium text-gray-900">{order.receiverName}</div>
                  <div className="text-xs text-gray-500 max-w-[200px] truncate">{order.shippingAddress}</div>
                  <div className="text-xs text-gray-400">{order.receiverPhone}</div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    order.status === 'PENDING_PAYMENT' ? 'bg-amber-100 text-amber-700' :
                    order.status === 'PENDING_HUB_ASSIGNMENT' ? 'bg-blue-100 text-blue-700 font-semibold' :
                    order.status === 'SHIPPING_TO_HUB' ? 'bg-indigo-100 text-indigo-700' :
                    order.status === 'RECEIVED_AT_HUB' ? 'bg-purple-100 text-purple-700 font-semibold' :
                    order.status === 'SHIPPING' ? 'bg-orange-100 text-orange-700' :
                    order.status === 'DELIVERED_TO_BUYER' ? 'bg-teal-100 text-teal-800 font-bold' :
                    order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                    order.status === 'REJECTED_AT_HUB' ? 'bg-red-100 text-red-700' :
                    order.status === 'RETURNING_TO_HUB' ? 'bg-pink-100 text-pink-700' :
                    order.status === 'RETURNED_TO_HUB' ? 'bg-rose-100 text-rose-700 font-semibold' :
                    order.status === 'RETURNING_TO_SELLER' ? 'bg-teal-100 text-teal-700' :
                    order.status === 'RETURNED_TO_SELLER' ? 'bg-slate-200 text-slate-800' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {order.status === 'PENDING_PAYMENT' && 'Chờ thanh toán'}
                    {order.status === 'PENDING_HUB_ASSIGNMENT' && 'Chờ gán Hub'}
                    {order.status === 'SHIPPING_TO_HUB' && 'Đang tới Hub'}
                    {order.status === 'RECEIVED_AT_HUB' && 'Chờ kiểm duyệt'}
                    {order.status === 'SHIPPING' && 'Đang giao khách'}
                    {order.status === 'DELIVERED_TO_BUYER' && 'Giao thành công (Chờ duyệt)'}
                    {order.status === 'COMPLETED' && 'Hoàn thành'}
                    {order.status === 'REJECTED_AT_HUB' && 'Từ chối (Trả seller)'}
                    {order.status === 'CANCELLED' && 'Đã huỷ'}
                    {order.status === 'RETURNING_TO_HUB' && 'Đang hoàn về Hub'}
                    {order.status === 'RETURNED_TO_HUB' && 'Chờ kiểm hàng hoàn'}
                    {order.status === 'RETURNING_TO_SELLER' && 'Đang trả Seller'}
                    {order.status === 'RETURNED_TO_SELLER' && 'Đã trả Seller'}
                  </span>
                </td>
                <td className="p-4 text-xs text-gray-600">
                  {order.hubCode && (
                    <div className="mb-1 font-semibold text-blue-600">
                      Hub: {order.hubCode === 'BAC' ? 'BK Hà Nội' : order.hubCode === 'TRUNG' ? 'ĐH Đà Nẵng' : 'ĐH Nông Lâm'}
                    </div>
                  )}
                  {order.shippingCodeToHub && (
                    <div className="text-gray-500">Leg 1: <span className="font-bold text-gray-700">{order.shippingCodeToHub}</span></div>
                  )}
                  {order.shippingCodeToBuyer && (
                    <div className="text-gray-500">Leg 2: <span className="font-bold text-gray-700">{order.shippingCodeToBuyer}</span></div>
                  )}
                  {!order.hubCode && <span className="text-gray-400">Chưa cấu hình</span>}
                </td>
                <td className="p-4">
                  <div className="flex flex-col gap-2 items-center">
                    {/* Detail Button */}
                    <button
                      onClick={() => handleViewOrderDetail(order.id)}
                      className="w-full px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded font-semibold text-xs transition-colors inline-flex items-center justify-center gap-1 border border-blue-200"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Chi tiết</span>
                    </button>

                    {order.status === 'PENDING_HUB_ASSIGNMENT' && (
                      <button
                        onClick={async () => {
                          setSelectedOrderForHub(order);
                          setShowHubModal(true);
                          try {
                            const res = await adminService.suggestHub(order.id);
                            setSuggestedHub(res.suggestedHub || 'NAM');
                            setChosenHub(res.suggestedHub || 'NAM');
                          } catch (e) {
                            setSuggestedHub('NAM');
                            setChosenHub('NAM');
                          }
                        }}
                        className="w-full px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-xs transition-colors shadow-sm text-center"
                      >
                        Gán Hub
                      </button>
                    )}

                    {order.status === 'SHIPPING_TO_HUB' && (
                      <button
                        onClick={async () => {
                          if (window.confirm('Xác nhận Hub đã nhận được laptop từ người bán gửi đến?')) {
                            try {
                              await adminService.receiveHub(order.id);
                              alert('Đã xác nhận nhận laptop tại Hub!');
                              fetchData();
                            } catch (e) {
                              alert('Xác nhận thất bại!');
                            }
                          }
                        }}
                        className="w-full px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-medium text-xs transition-colors shadow-sm text-center"
                      >
                        Đã nhận Hub
                      </button>
                    )}

                    {order.status === 'RECEIVED_AT_HUB' && (
                      <button
                        onClick={() => {
                          setSelectedOrderForVerify(order);
                          setVerificationReport('');
                          setShowVerifyModal(true);
                        }}
                        className="w-full px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded font-medium text-xs transition-colors shadow-sm text-center"
                      >
                        Kiểm duyệt
                      </button>
                    )}

                    {order.status === 'SHIPPING' && (
                      <span className="text-gray-400 text-[10px]">Chờ GHN cập nhật...</span>
                    )}

                    {order.status === 'RETURNING_TO_HUB' && (
                      <button
                        onClick={async () => {
                          if (window.confirm('Xác nhận Hub đã nhận lại laptop hoàn trả của đơn hàng này?')) {
                            try {
                              await adminService.receiveReturnedHub(order.id);
                              alert('Đã xác nhận nhận laptop hoàn tại Hub!');
                              fetchData();
                            } catch (e) {
                              alert('Xác nhận thất bại!');
                            }
                          }
                        }}
                        className="w-full px-2.5 py-1 bg-pink-600 hover:bg-pink-700 text-white rounded font-medium text-xs transition-colors shadow-sm text-center"
                      >
                        Nhận hàng hoàn Hub
                      </button>
                    )}

                    {order.status === 'RETURNED_TO_HUB' && (
                      <button
                        onClick={() => {
                          setSelectedOrderForReturnVerify(order);
                          setReturnVerificationReport('');
                          setShowReturnVerifyModal(true);
                        }}
                        className="w-full px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded font-medium text-xs transition-colors shadow-sm text-center"
                      >
                        Kiểm hàng hoàn & Trả
                      </button>
                    )}

                    {order.status === 'RETURNING_TO_SELLER' && (
                      <span className="text-gray-400 text-[10px]">Chờ hoàn về seller...</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-500">
                  Không có đơn hàng nào khớp với điều kiện lọc
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages >= 1 && (
        <div className="p-4 border-t border-gray-100 bg-gray-50/50 flex justify-center items-center text-xs flex-shrink-0">
          <Pagination className="w-auto mx-0">
            <PaginationPrevious
              onClick={() => ordersPage > 0 && setOrdersPage(ordersPage - 1)}
              className={`disabled:opacity-50 ${ordersPage === 0 ? 'pointer-events-none opacity-50' : ''}`}
              aria-disabled={ordersPage === 0}
            />
            <PaginationContent>
              {(() => {
                const pages = [];
                const delta = 2;
                const left = Math.max(0, ordersPage - delta);
                const right = Math.min(totalPages - 1, ordersPage + delta);
                for (let i = left; i <= right; i++) {
                  pages.push(i);
                }
                return pages.map(p => (
                  <PaginationItem key={p}>
                    <PaginationLink
                      onClick={() => setOrdersPage(p)}
                      isActive={p === ordersPage}
                    >
                      {p + 1}
                    </PaginationLink>
                  </PaginationItem>
                ));
              })()}
            </PaginationContent>
            <PaginationNext
              onClick={() => ordersPage < totalPages - 1 && setOrdersPage(ordersPage + 1)}
              className={`disabled:opacity-50 ${ordersPage === totalPages - 1 ? 'pointer-events-none opacity-50' : ''}`}
              aria-disabled={ordersPage === totalPages - 1}
            />
          </Pagination>
        </div>
      )}

      {/* Hub Assignment Modal */}
      {showHubModal && selectedOrderForHub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Gán Hub kiểm duyệt đơn #{selectedOrderForHub.id}</h3>
            
            <div className="space-y-4 mb-6">
              <div className="p-3 bg-blue-50 text-blue-800 rounded-xl text-sm border border-blue-100">
                <span className="font-semibold">Địa chỉ người bán:</span> {selectedOrderForHub.listing?.location || 'Chưa rõ'}
                <div className="mt-2 text-xs font-medium">
                  → Gợi ý từ hệ thống: <span className="font-bold underline">{suggestedHub === 'BAC' ? 'Miền Bắc (Đại học Bách Khoa Hà Nội)' : suggestedHub === 'TRUNG' ? 'Miền Trung (Đại học Đà Nẵng)' : 'Miền Nam (Đại học Nông Lâm)'}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Chọn Hub tiếp nhận:</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                    <input type="radio" name="chosenHub" value="BAC" checked={chosenHub === 'BAC'} onChange={() => setChosenHub('BAC')} />
                    <div>
                      <div className="font-semibold text-sm">Miền Bắc - ĐH Bách Khoa Hà Nội</div>
                      <div className="text-xs text-gray-500 font-normal">Số 1 Đại Cồ Việt, Bách Khoa, Hai Bà Trưng, Hà Nội</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                    <input type="radio" name="chosenHub" value="TRUNG" checked={chosenHub === 'TRUNG'} onChange={() => setChosenHub('TRUNG')} />
                    <div>
                      <div className="font-semibold text-sm">Miền Trung - Đại học Đà Nẵng</div>
                      <div className="text-xs text-gray-500 font-normal">41 Lê Duẩn, Hải Châu, Đà Nẵng</div>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                    <input type="radio" name="chosenHub" value="NAM" checked={chosenHub === 'NAM'} onChange={() => setChosenHub('NAM')} />
                    <div>
                      <div className="font-semibold text-sm">Miền Nam - ĐH Nông Lâm TP.HCM</div>
                      <div className="text-xs text-gray-500 font-normal">Đường Quốc lộ 1A, Linh Trung, Thủ Đức, TP. Hồ Chí Minh</div>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowHubModal(false)}
                disabled={assigningHub}
                className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={handleAssignHub}
                disabled={assigningHub}
                className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors font-medium text-sm disabled:opacity-50"
              >
                {assigningHub ? 'Đang gán...' : 'Xác nhận gán'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Verification Modal */}
      {showVerifyModal && selectedOrderForVerify && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Biên bản kiểm duyệt đơn hàng #{selectedOrderForVerify.id}</h3>
            <p className="text-xs text-gray-500 mb-4">Vui lòng kiểm định cấu hình, pin, tình trạng vật lý so với tin mô tả trước khi duyệt.</p>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mô tả tình trạng thực tế / Nhật ký kiểm định:</label>
                <textarea
                  value={verificationReport}
                  onChange={(e) => setVerificationReport(e.target.value)}
                  placeholder="Ví dụ: Laptop đúng cấu hình mô tả, CPU core i5 hoạt động tốt, dung lượng pin còn 85% nguyên bản, ngoại hình trầy xước nhẹ không đáng kể..."
                  rows={4}
                  className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={async () => {
                  if (!verificationReport.trim()) {
                    alert('Vui lòng nhập lý do từ chối kiểm duyệt!');
                    return;
                  }
                  if (window.confirm('Bạn có chắc chắn muốn TỪ CHỐI và chuyển hoàn đơn hàng này về cho người bán?')) {
                    setVerifyingOrder(true);
                    try {
                      await adminService.rejectLaptop(selectedOrderForVerify.id, verificationReport);
                      alert('Đã từ chối kiểm duyệt đơn hàng thành công! Đơn hàng được đánh dấu từ chối và hoàn trả.');
                      setShowVerifyModal(false);
                      fetchData();
                    } catch (e) {
                      alert('Xử lý thất bại!');
                    } finally {
                      setVerifyingOrder(false);
                    }
                  }
                }}
                disabled={verifyingOrder}
                className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors font-medium text-sm disabled:opacity-50"
              >
                Từ chối & Trả hàng
              </button>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowVerifyModal(false)}
                  disabled={verifyingOrder}
                  className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  onClick={async () => {
                    if (!verificationReport.trim()) {
                      alert('Vui lòng nhập nhật ký kiểm duyệt trước khi đồng ý giao đi!');
                      return;
                    }
                    setVerifyingOrder(true);
                    try {
                      await adminService.verifyLaptop(selectedOrderForVerify.id, verificationReport);
                      alert('Đã xác nhận kiểm duyệt đạt chuẩn! Mã vận chuyển Leg 2 đã được tạo trên GHN.');
                      setShowVerifyModal(false);
                      fetchData();
                    } catch (e) {
                      alert('Xác nhận thất bại!');
                    } finally {
                      setVerifyingOrder(false);
                    }
                  }}
                  disabled={verifyingOrder}
                  className="px-4 py-2 text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors font-medium text-sm disabled:opacity-50"
                >
                  Xác nhận đạt & Giao đi
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {showOrderDetailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-100 p-6 flex items-center justify-between z-10 flex-shrink-0">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Chi tiết giao dịch #{selectedOrderForDetail?.id || ''}</h2>
                <p className="text-sm text-gray-500 mt-1">Đồng bộ tự động từ hệ thống GHN</p>
              </div>
              <button 
                onClick={() => setShowOrderDetailModal(false)} 
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <CloseIcon className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Modal Content - Scrollable */}
            <div className="flex-1 p-6 overflow-y-auto space-y-6">
              {orderDetailLoading ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  <p className="text-sm text-gray-500">Đang tải thông tin giao dịch...</p>
                </div>
              ) : selectedOrderForDetail ? (
                <div className="space-y-6">
                  {/* Row 1: Status & Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100">
                    <div>
                      <div className="text-xs text-gray-400 uppercase font-semibold">Trạng thái</div>
                      <div className="mt-1">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          selectedOrderForDetail.status === 'PENDING_PAYMENT' ? 'bg-amber-100 text-amber-800' :
                          selectedOrderForDetail.status === 'PENDING_HUB_ASSIGNMENT' ? 'bg-blue-100 text-blue-800 font-semibold' :
                          selectedOrderForDetail.status === 'SHIPPING_TO_HUB' ? 'bg-indigo-100 text-indigo-800' :
                          selectedOrderForDetail.status === 'RECEIVED_AT_HUB' ? 'bg-purple-100 text-purple-800 font-semibold' :
                          selectedOrderForDetail.status === 'SHIPPING' ? 'bg-orange-100 text-orange-800' :
                          selectedOrderForDetail.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                          selectedOrderForDetail.status === 'REJECTED_AT_HUB' ? 'bg-red-100 text-red-800' :
                          selectedOrderForDetail.status === 'CANCELLED' ? 'bg-gray-100 text-gray-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {selectedOrderForDetail.status === 'PENDING_PAYMENT' && 'Chờ thanh toán'}
                          {selectedOrderForDetail.status === 'PENDING_HUB_ASSIGNMENT' && 'Chờ gán Hub'}
                          {selectedOrderForDetail.status === 'SHIPPING_TO_HUB' && 'Người bán chuyển tới Hub'}
                          {selectedOrderForDetail.status === 'RECEIVED_AT_HUB' && 'Đang kiểm duyệt tại Hub'}
                          {selectedOrderForDetail.status === 'SHIPPING' && 'Đang giao tới khách'}
                          {selectedOrderForDetail.status === 'COMPLETED' && 'Hoàn thành'}
                          {selectedOrderForDetail.status === 'REJECTED_AT_HUB' && 'Từ chối (Trả lại seller)'}
                          {selectedOrderForDetail.status === 'CANCELLED' && 'Đã huỷ'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 uppercase font-semibold">Thanh toán</div>
                      <div className="mt-1 text-sm font-semibold text-gray-800">
                        {selectedOrderForDetail.paymentMethod === 'COD' ? 'Thanh toán khi nhận hàng (COD)' : 'Thanh toán trực tuyến (VNPAY)'}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 uppercase font-semibold">Tổng số tiền</div>
                      <div className="mt-1 text-sm font-bold text-red-600">
                        {selectedOrderForDetail.amount?.toLocaleString('vi-VN')} ₫
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 uppercase font-semibold">Ngày tạo</div>
                      <div className="mt-1 text-sm text-gray-700">
                        {new Date(selectedOrderForDetail.createdAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Product info */}
                  <div className="p-4 rounded-2xl border border-gray-100 space-y-3">
                    <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-2 text-sm uppercase text-indigo-600">Thông tin sản phẩm laptop</h4>
                    <div className="flex gap-4">
                      {selectedOrderForDetail.listing?.images && selectedOrderForDetail.listing.images.length > 0 ? (
                        <img 
                          src={selectedOrderForDetail.listing.images[0]} 
                          alt={selectedOrderForDetail.listing.title} 
                          className="w-24 h-20 object-cover rounded-xl border border-gray-100"
                        />
                      ) : (
                        <div className="w-24 h-20 bg-gray-100 rounded-xl flex items-center justify-center text-xs text-gray-400">Không có ảnh</div>
                      )}
                      <div>
                        <h5 className="font-bold text-gray-900 text-base">{selectedOrderForDetail.listing?.title}</h5>
                        <p className="text-sm font-bold text-red-600 mt-1">{(selectedOrderForDetail.listing?.price || 0).toLocaleString('vi-VN')} ₫</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Cấu hình sơ bộ: {selectedOrderForDetail.listing?.cpu} / {selectedOrderForDetail.listing?.ram} RAM / {selectedOrderForDetail.listing?.storage} SSD
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Buyer & Seller addresses */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Seller details */}
                    <div className="p-4 rounded-2xl border border-gray-100 space-y-3">
                      <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-2 text-sm uppercase text-blue-600 flex items-center gap-1">
                        <span>📤</span> Người bán (Điểm đi)
                      </h4>
                      <div className="text-sm space-y-1.5 text-gray-700">
                        <div><span className="font-semibold">Họ tên:</span> {selectedOrderForDetail.seller?.fullName}</div>
                        <div><span className="font-semibold">Số điện thoại:</span> {selectedOrderForDetail.seller?.phoneNumber || 'N/A'}</div>
                        <div><span className="font-semibold">Địa chỉ gửi:</span> {selectedOrderForDetail.listing?.location}</div>
                      </div>
                    </div>

                    {/* Buyer details */}
                    <div className="p-4 rounded-2xl border border-gray-100 space-y-3">
                      <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-2 text-sm uppercase text-green-600 flex items-center gap-1">
                        <span>📥</span> Người mua (Điểm đến)
                      </h4>
                      <div className="text-sm space-y-1.5 text-gray-700">
                        <div><span className="font-semibold">Họ tên:</span> {selectedOrderForDetail.receiverName}</div>
                        <div><span className="font-semibold">Số điện thoại:</span> {selectedOrderForDetail.receiverPhone}</div>
                        <div><span className="font-semibold">Địa chỉ nhận:</span> {selectedOrderForDetail.shippingAddress}</div>
                      </div>
                    </div>
                  </div>

                  {/* Row 4: Hub routing & tracking info */}
                  <div className="p-4 rounded-2xl border border-gray-100 space-y-4">
                    <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-2 text-sm uppercase text-purple-600">Hành trình trung chuyển Escrow</h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {/* Hub info */}
                      <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100/50">
                        <div className="text-xs text-purple-700 font-bold uppercase">Hub trung chuyển chỉ định</div>
                        <div className="text-sm font-semibold text-gray-800 mt-1">
                          {selectedOrderForDetail.hubCode ? (
                            selectedOrderForDetail.hubCode === 'BAC' ? 'BK Hà Nội (Miền Bắc)' :
                            selectedOrderForDetail.hubCode === 'TRUNG' ? 'Đại học Đà Nẵng (Miền Trung)' :
                            'ĐH Nông Lâm HCM (Miền Nam)'
                          ) : (
                            <span className="text-gray-400 font-normal">Chưa gán Hub</span>
                          )}
                        </div>
                      </div>

                      {/* Leg 1 info */}
                      <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/50">
                        <div className="text-xs text-indigo-700 font-bold uppercase">Chặng 1 (Người bán ➔ Hub)</div>
                        <div className="text-sm text-gray-800 mt-1 space-y-1">
                          <div>Mã vận đơn: <span className="font-bold text-indigo-600">{selectedOrderForDetail.shippingCodeToHub || 'N/A'}</span></div>
                          <div className="text-xs text-gray-500">Phí GHN: {selectedOrderForDetail.shippingFeeToHub?.toLocaleString('vi-VN')} ₫</div>
                        </div>
                      </div>

                      {/* Leg 2 info */}
                      <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100/50">
                        <div className="text-xs text-emerald-700 font-bold uppercase">Chặng 2 (Hub ➔ Người mua)</div>
                        <div className="text-sm text-gray-800 mt-1 space-y-1">
                          <div>Mã vận đơn: <span className="font-bold text-emerald-600">{selectedOrderForDetail.shippingCodeToBuyer || 'N/A'}</span></div>
                          <div className="text-xs text-gray-500">Phí GHN: {selectedOrderForDetail.shippingFeeToBuyer?.toLocaleString('vi-VN')} ₫</div>
                        </div>
                      </div>

                      {/* Return leg info */}
                      {selectedOrderForDetail.shippingCodeReturnToSeller && (
                        <div className="p-3 bg-rose-50/50 rounded-xl border border-rose-100/50">
                          <div className="text-xs text-rose-700 font-bold uppercase">Chặng Hoàn (Hub ➔ Seller)</div>
                          <div className="text-sm text-gray-800 mt-1 space-y-1">
                            <div>Mã vận đơn: <span className="font-bold text-rose-600">{selectedOrderForDetail.shippingCodeReturnToSeller}</span></div>
                            <div className="text-xs text-gray-500">Phí GHN: {selectedOrderForDetail.shippingFeeReturnToSeller?.toLocaleString('vi-VN')} ₫</div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 5: Verification audit report */}
                  {selectedOrderForDetail.verifiedAt && (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                      <h4 className="font-bold text-amber-900 text-sm uppercase flex items-center gap-1.5">
                        <span>🛡️</span> Biên bản kiểm duyệt chất lượng Hub
                      </h4>
                      <div className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed bg-white p-3.5 rounded-xl border border-amber-200">
                        {selectedOrderForDetail.verificationReport}
                      </div>
                      <div className="text-xs text-amber-700 text-right">
                        Thời gian kiểm duyệt: {new Date(selectedOrderForDetail.verifiedAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  )}

                  {/* Row 6: Return verification audit report */}
                  {selectedOrderForDetail.returnedAt && (
                    <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
                      <h4 className="font-bold text-rose-900 text-sm uppercase flex items-center gap-1.5">
                        <span>🛡️</span> Biên bản kiểm định hàng hoàn trả
                      </h4>
                      <div className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed bg-white p-3.5 rounded-xl border border-rose-200">
                        {selectedOrderForDetail.returnVerificationReport}
                      </div>
                      <div className="text-xs text-rose-700 text-right">
                        Thời gian kiểm định: {new Date(selectedOrderForDetail.returnedAt).toLocaleString('vi-VN')}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">Không tìm thấy thông tin đơn hàng</div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gray-50 border-t border-gray-100 p-4 flex justify-end flex-shrink-0">
              <button 
                onClick={() => setShowOrderDetailModal(false)}
                className="px-6 py-2.5 bg-gray-800 text-white font-medium text-sm rounded-xl hover:bg-gray-900 transition-colors shadow-sm"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Return Quality Verification Modal */}
      {showReturnVerifyModal && selectedOrderForReturnVerify && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
              <span>🔄</span> Kiểm định chất lượng hàng hoàn đơn #{selectedOrderForReturnVerify.id}
            </h3>
            <p className="text-xs text-gray-500 mb-4">Mẫu kiểm tra thiết bị hoàn trả từ phía người mua về Hub trung chuyển</p>

            <div className="space-y-4 mb-6">
              <div className="text-sm text-gray-600 bg-amber-50 text-amber-800 p-3 rounded-xl border border-amber-100 font-medium">
                Vui lòng nhập nhật ký kiểm định tình trạng máy sau khi hoàn trả (Có hư hại gì không, ngoại hình, linh kiện...).
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nhật ký kiểm định hàng hoàn:</label>
                <textarea
                  value={returnVerificationReport}
                  onChange={e => setReturnVerificationReport(e.target.value)}
                  className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:ring-2 focus:ring-rose-500 focus:border-rose-500 focus:outline-none transition-all shadow-sm"
                  rows={4}
                  placeholder="Ví dụ: Đã nhận lại laptop. Vỏ ngoài không trầy xước thêm, linh kiện bên trong nguyên vẹn. Máy hoạt động bình thường, không phát hiện hư hại..."
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowReturnVerifyModal(false)}
                disabled={verifyingReturn}
                className="px-4 py-2 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors font-medium text-sm disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={async () => {
                  if (!returnVerificationReport.trim()) {
                    alert('Vui lòng nhập nhật ký kiểm định trước khi hoàn trả!');
                    return;
                  }
                  setVerifyingReturn(true);
                  try {
                    await adminService.verifyAndReturnSeller(selectedOrderForReturnVerify.id, returnVerificationReport);
                    alert('Xác nhận hàng hoàn ổn định! Đang chuẩn bị lên đơn giao trả về người bán.');
                    setShowReturnVerifyModal(false);
                    fetchData();
                  } catch (e) {
                    alert('Xử lý thất bại!');
                  } finally {
                    setVerifyingReturn(false);
                  }
                }}
                disabled={verifyingReturn}
                className="px-4 py-2 text-white bg-rose-600 rounded-lg hover:bg-rose-700 transition-colors font-medium text-sm disabled:opacity-50"
              >
                {verifyingReturn ? 'Đang xử lý...' : 'Xác nhận & Gửi trả'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
