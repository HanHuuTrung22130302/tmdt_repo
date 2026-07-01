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
  User
} from 'lucide-react';

import { useApp } from '../../context/AppContext';

export default function OrdersPage() {

  const { user } = useApp();

  const [orders, setOrders] =
    useState<any[]>([]);

  const [shippingFormOrderId, setShippingFormOrderId] = useState<number | null>(null);
  const [carrierName, setCarrierName] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const [shippingFeeInput, setShippingFeeInput] = useState('');

  useEffect(() => {

    if (!user?.id) return;

    loadOrders();

  }, [user]);

  const loadOrders = async () => {

    try {

      const buyerResponse =
        await axios.get(
          `http://localhost:8080/api/orders/buyer/${user?.id}`
        );

      const sellerResponse =
        await axios.get(
          `http://localhost:8080/api/orders/seller/${user?.id}`
        );

      setOrders([
        ...buyerResponse.data,
        ...sellerResponse.data
      ]);

    } catch (error) {

      console.error(error);
    }
  };

  const getStatusConfig = (
    status: string
  ) => {

    switch (status) {

      case 'PENDING_PAYMENT':
        return {
          text: 'Chưa thanh toán',
          color: 'bg-gray-100 text-gray-700'
        };

      case 'PENDING_HUB_ASSIGNMENT':
        return {
          text: 'Chờ gán Hub kiểm duyệt',
          color: 'bg-blue-100 text-blue-700 font-semibold'
        };

      case 'SHIPPING_TO_HUB':
        return {
          text: 'Người bán giao hàng tới Hub',
          color: 'bg-indigo-100 text-indigo-700'
        };

      case 'RECEIVED_AT_HUB':
        return {
          text: 'Đang kiểm duyệt tại Hub',
          color: 'bg-purple-100 text-purple-700 font-semibold'
        };

      case 'REJECTED_AT_HUB':
        return {
          text: 'Từ chối (Trả lại người bán)',
          color: 'bg-rose-100 text-rose-700'
        };

      case 'PAID_HOLDING':
        return {
          text: 'Hệ thống đang giữ tiền',
          color: 'bg-yellow-100 text-yellow-700'
        };

      case 'SHIPPING':
        return {
          text: 'Đang ship tới người mua',
          color: 'bg-orange-100 text-orange-700'
        };

      case 'COMPLETED':
        return {
          text: 'Hoàn thành',
          color: 'bg-green-100 text-green-700'
        };

      case 'CANCELLED':
        return {
          text: 'Đã hủy',
          color: 'bg-red-100 text-red-700'
        };


      default:
        return {
          text: status,
          color: 'bg-gray-100 text-gray-700'
        };
    }
  };

  const confirmReceived = async (
    orderId: number
  ) => {

    try {

      await axios.post(
        `http://localhost:8080/api/orders/confirm/${orderId}`
      );

      alert('Đã xác nhận nhận hàng');

      loadOrders();

    } catch (error) {

      console.error(error);
    }
  };

  return (

    <div className="min-h-screen bg-gray-50 py-8">

      <div className="max-w-6xl mx-auto px-4">

        <div className="mb-8">

          <h1 className="text-3xl font-bold text-gray-900">

            Đơn hàng của tôi

          </h1>

          <p className="text-gray-500 mt-2">

            Theo dõi trạng thái giao dịch và dòng tiền

          </p>

        </div>

        {orders.length === 0 && (

          <div className="bg-white rounded-2xl p-12 text-center shadow">

            <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />

            <h2 className="text-2xl font-bold mb-2">

              Chưa có đơn hàng

            </h2>

            <p className="text-gray-500">

              Bạn chưa có giao dịch nào

            </p>

          </div>
        )}

        <div className="space-y-6">

          {orders.map((order) => {

            const isBuyer =
              Number(order.buyer?.id) ===
              Number(user?.id);

            const status =
              getStatusConfig(order.status);

            return (

              <div
                key={order.id}
                className="bg-white rounded-2xl shadow-sm border overflow-hidden"
              >

                {/* HEADER */}

                <div className="p-5 border-b bg-gray-50 flex justify-between items-center">

                  <div>

                    <div className="text-sm text-gray-500">
                      Mã đơn hàng
                    </div>

                    <div className="font-bold text-lg">
                      #{order.id}
                    </div>

                  </div>

                  <div
                    className={`px-4 py-2 rounded-full text-sm font-semibold ${status.color}`}
                  >

                    {status.text}

                  </div>
                </div>

                {/* BODY */}

                <div className="p-6">

                  <div className="flex flex-col lg:flex-row gap-6">

                    {/* IMAGE */}

                    <img
                      src={
                        order.listing?.images?.[0]?.imageUrl ||
                        'https://placehold.co/300x200'
                      }
                      className="w-full lg:w-60 h-44 object-cover rounded-xl"
                    />

                    {/* INFO */}

                    <div className="flex-1">

                      <h2 className="text-2xl font-bold text-gray-900 mb-2">

                        {order.listing?.title}

                      </h2>

                      <div className="text-3xl font-bold text-red-600 mb-4">

                        {Number(order.amount)
                          .toLocaleString('vi-VN')} ₫

                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">

                        <div className="flex items-center gap-2 text-gray-700">

                          <User className="w-4 h-4" />

                          {isBuyer
                            ? `Người bán: ${order.seller?.fullName}`
                            : `Người mua: ${order.buyer?.fullName}`}

                        </div>

                        <div className="flex items-center gap-2 text-gray-700">

                          <Phone className="w-4 h-4" />

                          {order.receiverPhone}

                        </div>

                        <div className="flex items-center gap-2 text-gray-700">

                          <MapPin className="w-4 h-4" />

                          {order.shippingAddress}

                        </div>

                        <div className="flex items-center gap-2 text-gray-700">

                          <CreditCard className="w-4 h-4" />

                          {order.paymentMethod}

                        </div>

                      </div>

                      {order.note && (

                        <div className="mt-4 p-4 bg-gray-50 rounded-xl text-sm text-gray-700">

                          <span className="font-semibold">
                            Ghi chú:
                          </span>{' '}

                          {order.note}

                        </div>
                      )}

                      {/* SHIPPING DETAILS */}
                      {order.shippingCarrier && (
                        <div className="mt-4 p-4 bg-blue-50/30 border border-blue-100/50 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500 block text-xs font-semibold uppercase tracking-wider">Đơn vị vận chuyển</span>
                            <span className="font-semibold text-gray-800 flex items-center gap-1.5 mt-1">
                              <Truck className="w-4 h-4 text-blue-600" /> {order.shippingCarrier}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 block text-xs font-semibold uppercase tracking-wider">Mã vận đơn</span>
                            {order.shippingCode ? (
                              <div className="flex items-center gap-2 mt-1">
                                <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100 text-xs">
                                  {order.shippingCode}
                                </span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigator.clipboard.writeText(order.shippingCode);
                                    alert('Đã sao chép mã vận đơn: ' + order.shippingCode);
                                  }}
                                  className="text-xs text-blue-600 hover:text-blue-700 hover:underline font-semibold"
                                >
                                  Sao chép
                                </button>
                              </div>
                            ) : (
                              <span className="text-gray-400 italic mt-1 block">Chờ seller giao hàng</span>
                            )}
                          </div>
                          <div>
                            <span className="text-gray-500 block text-xs font-semibold uppercase tracking-wider">Cước phí vận chuyển</span>
                            <span className="font-semibold text-gray-800 mt-1 block">
                              {Number(order.shippingFee || 0).toLocaleString('vi-VN')} ₫
                            </span>
                          </div>
                        </div>
                      )}

                      {/* PREMIUM SHIPPING TRACKER TIMELINE */}
                      <div className="mt-6 border-t pt-6">
                        <h4 className="font-bold text-sm text-gray-900 mb-4 flex items-center gap-2">
                          <Package className="w-4 h-4 text-blue-600" /> Tiến độ đơn hàng
                        </h4>
                        
                        <div className="relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-blue-100">
                          {/* Step 4: Completed / Delivered */}
                          {order.status === 'COMPLETED' ? (
                            <div className="relative">
                              <div className="absolute -left-[21px] top-0.5 w-[12px] h-[12px] rounded-full border-2 border-green-600 bg-white ring-4 ring-green-100" />
                              <div>
                                <div className="text-sm font-semibold text-green-700 flex items-center gap-1.5">
                                  <CheckCircle className="w-4 h-4" /> Giao dịch hoàn thành
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                  Người mua đã nhận hàng và xác nhận. Tiền thanh toán đã được giải ngân vào tài khoản người bán.
                                </div>
                              </div>
                            </div>
                          ) : order.status === 'CANCELLED' ? (
                            <div className="relative">
                              <div className="absolute -left-[21px] top-0.5 w-[12px] h-[12px] rounded-full border-2 border-red-600 bg-white ring-4 ring-red-100" />
                              <div>
                                <div className="text-sm font-semibold text-red-700">Đơn hàng đã hủy</div>
                                <div className="text-xs text-gray-500 mt-0.5">Đơn hàng này đã bị hủy bỏ.</div>
                              </div>
                            </div>
                          ) : (
                            <div className="relative opacity-60">
                              <div className="absolute -left-[19px] top-1.5 w-[8px] h-[8px] rounded-full bg-gray-300" />
                              <div>
                                <div className="text-sm font-semibold text-gray-500">Hoàn thành</div>
                                <div className="text-xs text-gray-400 mt-0.5">Sau khi nhận hàng, người mua bấm xác nhận để hoàn tất đơn hàng.</div>
                              </div>
                            </div>
                          )}

                          {/* Step 3: Shipping */}
                          {order.status === 'SHIPPING' || order.status === 'COMPLETED' ? (
                            <div className="relative">
                              <div className={`absolute -left-[21px] top-0.5 w-[12px] h-[12px] rounded-full border-2 border-blue-600 bg-white ring-4 ring-blue-100 ${order.status === 'SHIPPING' ? 'animate-pulse' : ''}`} />
                              <div>
                                <div className="text-sm font-semibold text-blue-700 flex items-center gap-1.5">
                                  <Truck className="w-4 h-4" /> Đang giao hàng
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                  Đang vận chuyển bởi <span className="font-semibold">{order.shippingCarrier || 'Đơn vị vận chuyển'}</span>. Mã vận đơn: <span className="font-mono font-bold text-gray-700">{order.shippingCode}</span>.
                                </div>
                                <div className="mt-2 text-xs text-blue-600 bg-blue-50/50 p-3 rounded-lg border border-blue-100/50 space-y-1">
                                  <div className="font-semibold flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" /> Lịch sử hành trình giả định:
                                  </div>
                                  <div>• Đã rời kho phân loại trung tâm HN SOC, đang trên đường đến bưu cục phát.</div>
                                  <div>• Nhân viên giao hàng đang liên hệ để phát hàng.</div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="relative opacity-60">
                              <div className="absolute -left-[19px] top-1.5 w-[8px] h-[8px] rounded-full bg-gray-300" />
                              <div>
                                <div className="text-sm font-semibold text-gray-500">Đang giao hàng</div>
                                <div className="text-xs text-gray-400 mt-0.5">Seller đang chuẩn bị hàng và sẽ cập nhật mã vận đơn sớm.</div>
                              </div>
                            </div>
                          )}

                          {/* Step 2: Paid & Secure Holding */}
                          {order.status === 'PAID_HOLDING' || order.status === 'SHIPPING' || order.status === 'COMPLETED' ? (
                            <div className="relative">
                              <div className="absolute -left-[19px] top-1.5 w-[8px] h-[8px] rounded-full bg-green-500" />
                              <div>
                                <div className="text-sm font-semibold text-gray-800 flex items-center gap-1.5">
                                  <Clock className="w-4 h-4 text-yellow-600" /> Hệ thống đang tạm giữ tiền an toàn
                                </div>
                                <div className="text-xs text-gray-500 mt-0.5">
                                  Hệ thống đang giữ tiền bảo đảm. Tiền chỉ chuyển cho người bán sau khi người mua xác nhận nhận hàng.
                                </div>
                              </div>
                            </div>
                          ) : null}

                          {/* Step 1: Placed / Pending Payment */}
                          <div className="relative">
                            <div className="absolute -left-[19px] top-1.5 w-[8px] h-[8px] rounded-full bg-green-500" />
                            <div>
                              <div className="text-sm font-semibold text-gray-800">Đặt hàng thành công</div>
                              <div className="text-xs text-gray-500 mt-0.5">
                                Phương thức thanh toán: <span className="font-semibold text-gray-700">{order.paymentMethod}</span>.
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ACTIONS */}

                      {!isBuyer &&
                        order.status ===
                          'PAID_HOLDING' && (

                        <div className="mt-6">
                          {shippingFormOrderId === order.id ? (
                            <div className="p-5 border border-blue-200 bg-blue-50/30 rounded-2xl space-y-4 shadow-sm animate-fadeIn">
                              <h3 className="font-bold text-base text-blue-900 flex items-center gap-2">
                                <Truck className="w-5 h-5 text-blue-600" /> Thiết lập thông tin vận chuyển
                              </h3>
                              
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                                    ĐƠN VỊ VẬN CHUYỂN
                                  </label>
                                  <select
                                    value={carrierName}
                                    onChange={(e) => setCarrierName(e.target.value)}
                                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  >
                                    <option value="Giao Hàng Tiết Kiệm (GHTK)">Giao Hàng Tiết Kiệm (GHTK)</option>
                                    <option value="Giao Hàng Nhanh (GHN)">Giao Hàng Nhanh (GHN)</option>
                                    <option value="Viettel Post">Viettel Post</option>
                                    <option value="Hỏa tốc (GrabExpress)">Hỏa tốc (GrabExpress)</option>
                                  </select>
                                </div>
                                
                                <div>
                                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                                    MÃ VẬN ĐƠN (TRACKING CODE)
                                  </label>
                                  {carrierName === 'Giao Hàng Nhanh (GHN)' ? (
                                    <div className="bg-gray-100 text-gray-500 border border-gray-200 rounded-xl px-3 py-2.5 text-sm font-semibold italic">
                                      Tự động cấp bởi API GHN
                                    </div>
                                  ) : (
                                    <div className="flex gap-2">
                                      <input
                                        value={trackingCode}
                                        onChange={(e) => setTrackingCode(e.target.value)}
                                        placeholder="Nhập mã vận đơn"
                                        className="flex-1 bg-white border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono font-bold"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const rand = Math.floor(1000000000 + Math.random() * 9000000000);
                                          const prefix = carrierName.includes('GHTK') ? 'GHTK' : carrierName.includes('Viettel') ? 'VTP' : 'GRAB';
                                          setTrackingCode(`${prefix}${rand}`);
                                        }}
                                        className="px-3 bg-blue-100 text-blue-700 hover:bg-blue-200 text-xs font-semibold rounded-xl transition"
                                      >
                                        Tạo mã
                                      </button>
                                    </div>
                                  )}
                                </div>
                                
                                <div>
                                  <label className="block text-xs font-semibold text-gray-500 mb-1">
                                    PHÍ VẬN CHUYỂN (VND)
                                  </label>
                                  <input
                                    value={shippingFeeInput}
                                    onChange={(e) => setShippingFeeInput(e.target.value)}
                                    placeholder="Ví dụ: 30000"
                                    type="number"
                                    className="w-full bg-white border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                  />
                                </div>
                              </div>

                              <div className="flex gap-3 justify-end pt-2">
                                <button
                                  onClick={() => setShippingFormOrderId(null)}
                                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-100 text-sm font-semibold transition"
                                >
                                  Hủy
                                </button>
                                <button
                                  onClick={async () => {
                                    if (carrierName !== 'Giao Hàng Nhanh (GHN)' && !trackingCode.trim()) {
                                      alert('Vui lòng nhập hoặc tạo mã vận đơn');
                                      return;
                                    }
                                    try {
                                      await axios.post(
                                        `http://localhost:8080/api/orders/shipping/${order.id}`,
                                        {
                                          shippingCarrier: carrierName,
                                          shippingCode: carrierName === 'Giao Hàng Nhanh (GHN)' ? '' : trackingCode,
                                          shippingFee: shippingFeeInput
                                        }
                                      );
                                      setShippingFormOrderId(null);
                                      loadOrders();
                                    } catch (err) {
                                      console.error(err);
                                      alert('Lỗi cập nhật giao hàng');
                                    }
                                  }}
                                  className="px-5 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 text-sm font-semibold transition"
                                >
                                  Bắt đầu giao hàng
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setShippingFormOrderId(order.id);
                                setCarrierName(order.shippingCarrier || 'Giao Hàng Tiết Kiệm (GHTK)');
                                setTrackingCode(order.shippingCode || '');
                                setShippingFeeInput(order.shippingFee ? order.shippingFee.toString() : '15000');
                              }}
                              className="px-5 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition"
                            >
                              Chuẩn bị hàng & Giao đi
                            </button>
                          )}
                        </div>
                      )}

                      {isBuyer &&
                        order.status ===
                          'SHIPPING' && (

                        <div className="mt-6">

                          <button
                            onClick={() =>
                              confirmReceived(order.id)
                            }
                            className="px-5 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700"
                          >

                            Xác nhận đã nhận hàng

                          </button>

                        </div>
                      )}

                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}