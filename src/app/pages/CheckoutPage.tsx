import React, { useEffect, useState } from 'react';

import {
  CreditCard,
  ShieldCheck,
  Truck,
  MapPin,
  User,
  Phone,
  StickyNote
} from 'lucide-react';

import { useNavigate, useParams } from 'react-router';

import { useApp } from '../../context/AppContext';

export default function CheckoutPage() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { user } = useApp();

  const [listing, setListing] =
    useState<any>(null);

  const [receiverName, setReceiverName] =
    useState('');

  const [receiverPhone, setReceiverPhone] =
    useState('');

  const [shippingAddress, setShippingAddress] =
    useState('');

  const [note, setNote] =
    useState('');

  const [paymentMethod, setPaymentMethod] =
    useState('VNPAY');

  const [loading, setLoading] =
    useState(false);

  useEffect(() => {

    fetch(
      `http://localhost:8080/api/listings/${id}`
    )
      .then(res => res.json())
      .then(data => setListing(data));

  }, [id]);

  const handleCheckout = async () => {

    if (
      !receiverName ||
      !receiverPhone ||
      !shippingAddress
    ) {

      alert('Vui lòng nhập đầy đủ thông tin');

      return;
    }

    try {

      setLoading(true);

      const response = await fetch(
        'http://localhost:8080/api/orders/create',
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json'
          },

          body: JSON.stringify({

            buyerId: user?.id,

            listingId: listing.id,

            receiverName,

            receiverPhone,

            shippingAddress,

            note,

            paymentMethod
          })
        }
      );

      const data = await response.json();

      if (
        paymentMethod === 'VNPAY'
      ) {

        window.location.href =
          data.paymentUrl;

        return;
      }

      navigate('/orders');

    } catch (error) {

      console.error(error);

      alert('Checkout thất bại');

    } finally {

      setLoading(false);
    }
  };

  if (!listing) {

    return (

      <div className="min-h-screen flex items-center justify-center">

        Loading...

      </div>
    );
  }

  const imageUrl =

    listing.images?.[0]?.imageUrl ||

    'https://placehold.co/600x400';

  return (

    <div className="min-h-screen bg-gray-100 py-10">

      <div className="max-w-7xl mx-auto px-4">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT */}

          <div className="lg:col-span-2 space-y-6">

            {/* SHIPPING */}

            <div className="bg-white rounded-2xl shadow-sm p-6">

              <div className="flex items-center gap-2 mb-6">

                <Truck className="w-6 h-6 text-blue-600" />

                <h2 className="text-2xl font-bold">

                  Thông tin giao hàng

                </h2>
              </div>

              <div className="space-y-4">

                <div>

                  <label className="text-sm font-medium text-gray-700">

                    Người nhận

                  </label>

                  <div className="relative mt-1">

                    <User className="w-5 h-5 absolute left-3 top-3 text-gray-400" />

                    <input
                      value={receiverName}
                      onChange={(e) =>
                        setReceiverName(e.target.value)
                      }
                      placeholder="Nhập họ tên"
                      className="w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                  </div>
                </div>

                <div>

                  <label className="text-sm font-medium text-gray-700">

                    Số điện thoại

                  </label>

                  <div className="relative mt-1">

                    <Phone className="w-5 h-5 absolute left-3 top-3 text-gray-400" />

                    <input
                      value={receiverPhone}
                      onChange={(e) =>
                        setReceiverPhone(e.target.value)
                      }
                      placeholder="Nhập số điện thoại"
                      className="w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                  </div>
                </div>

                <div>

                  <label className="text-sm font-medium text-gray-700">

                    Địa chỉ nhận hàng

                  </label>

                  <div className="relative mt-1">

                    <MapPin className="w-5 h-5 absolute left-3 top-3 text-gray-400" />

                    <textarea
                      value={shippingAddress}
                      onChange={(e) =>
                        setShippingAddress(e.target.value)
                      }
                      placeholder="Nhập địa chỉ"
                      rows={3}
                      className="w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                  </div>
                </div>

                <div>

                  <label className="text-sm font-medium text-gray-700">

                    Ghi chú

                  </label>

                  <div className="relative mt-1">

                    <StickyNote className="w-5 h-5 absolute left-3 top-3 text-gray-400" />

                    <textarea
                      value={note}
                      onChange={(e) =>
                        setNote(e.target.value)
                      }
                      placeholder="Ví dụ: giao giờ hành chính..."
                      rows={3}
                      className="w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                  </div>
                </div>

              </div>
            </div>

            {/* PAYMENT */}

            <div className="bg-white rounded-2xl shadow-sm p-6">

              <div className="flex items-center gap-2 mb-6">

                <CreditCard className="w-6 h-6 text-blue-600" />

                <h2 className="text-2xl font-bold">

                  Phương thức thanh toán

                </h2>

              </div>

              <div className="space-y-4">

                <label
                  className={`border rounded-2xl p-4 flex items-center justify-between cursor-pointer transition ${
                    paymentMethod === 'VNPAY'
                      ? 'border-blue-600 bg-blue-50'
                      : ''
                  }`}
                >

                  <div>

                    <div className="font-semibold">
                      Thanh toán qua VNPay
                    </div>

                    <div className="text-sm text-gray-500">
                      Hệ thống giữ tiền tới khi nhận hàng
                    </div>

                  </div>

                  <input
                    type="radio"
                    checked={
                      paymentMethod === 'VNPAY'
                    }
                    onChange={() =>
                      setPaymentMethod('VNPAY')
                    }
                  />

                </label>

                <label
                  className={`border rounded-2xl p-4 flex items-center justify-between cursor-pointer transition ${
                    paymentMethod === 'COD'
                      ? 'border-blue-600 bg-blue-50'
                      : ''
                  }`}
                >

                  <div>

                    <div className="font-semibold">
                      Thanh toán khi nhận hàng
                    </div>

                    <div className="text-sm text-gray-500">
                      Thanh toán trực tiếp cho seller
                    </div>

                  </div>

                  <input
                    type="radio"
                    checked={
                      paymentMethod === 'COD'
                    }
                    onChange={() =>
                      setPaymentMethod('COD')
                    }
                  />

                </label>

              </div>
            </div>
          </div>

          {/* RIGHT */}

          <div>

            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">

              <h2 className="text-2xl font-bold mb-6">

                Đơn hàng

              </h2>

              <div className="flex gap-4 mb-6">

                <img
                  src={imageUrl}
                  onError={(e) => {

                    e.currentTarget.src =
                      'https://placehold.co/600x400';
                  }}
                  className="w-28 h-28 rounded-xl object-cover"
                />

                <div className="flex-1">

                  <h3 className="font-semibold text-gray-900 line-clamp-2">

                    {listing.title}

                  </h3>

                  <div className="mt-2 text-red-600 text-2xl font-bold">

                    {listing.price?.toLocaleString('vi-VN')} ₫

                  </div>

                </div>
              </div>

              <div className="border-t pt-4 space-y-3 text-sm">

                <div className="flex justify-between">

                  <span className="text-gray-500">
                    Tạm tính
                  </span>

                  <span>
                    {listing.price?.toLocaleString('vi-VN')} ₫
                  </span>

                </div>

                <div className="flex justify-between">

                  <span className="text-gray-500">
                    Phí nền tảng
                  </span>

                  <span>0 ₫</span>

                </div>

                <div className="flex justify-between text-lg font-bold pt-4 border-t">

                  <span>Tổng cộng</span>

                  <span className="text-red-600">

                    {listing.price?.toLocaleString('vi-VN')} ₫

                  </span>

                </div>

              </div>

              <div className="mt-6 p-4 bg-green-50 rounded-2xl">

                <div className="flex gap-3">

                  <ShieldCheck className="w-6 h-6 text-green-600 flex-shrink-0" />

                  <div>

                    <div className="font-semibold text-green-700">

                      Giao dịch được bảo vệ

                    </div>

                    <div className="text-sm text-green-600 mt-1">

                      Hệ thống chỉ chuyển tiền cho seller
                      sau khi bạn xác nhận đã nhận hàng.

                    </div>

                  </div>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full mt-6 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg hover:opacity-90 transition"
              >

                {loading
                  ? 'Đang xử lý...'
                  : 'Thanh toán ngay'}

              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}