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

      case 'PAID_HOLDING':
        return {
          text: 'Hệ thống đang giữ tiền',
          color: 'bg-yellow-100 text-yellow-700'
        };

      case 'SHIPPING':
        return {
          text: 'Đang giao hàng',
          color: 'bg-blue-100 text-blue-700'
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

                      {/* FLOW */}

                      <div className="mt-6">

                        <div className="flex items-center gap-3 text-sm">

                          <CheckCircle className="w-5 h-5 text-green-500" />

                          Buyer đã thanh toán

                        </div>

                        <div className="ml-2 border-l-2 border-dashed border-gray-300 h-6" />

                        <div className="flex items-center gap-3 text-sm">

                          <Clock className="w-5 h-5 text-yellow-500" />

                          Hệ thống đang giữ tiền

                        </div>

                        {order.status === 'SHIPPING' ||
                        order.status === 'COMPLETED' ? (
                          <>
                            <div className="ml-2 border-l-2 border-dashed border-gray-300 h-6" />

                            <div className="flex items-center gap-3 text-sm">

                              <Truck className="w-5 h-5 text-blue-500" />

                              Seller đang giao hàng

                            </div>
                          </>
                        ) : null}

                        {order.status === 'COMPLETED' && (
                          <>
                            <div className="ml-2 border-l-2 border-dashed border-gray-300 h-6" />

                            <div className="flex items-center gap-3 text-sm">

                              <CheckCircle className="w-5 h-5 text-green-600" />

                              Seller đã nhận tiền

                            </div>
                          </>
                        )}

                      </div>

                      {/* ACTIONS */}

                      {!isBuyer &&
                        order.status ===
                          'PAID_HOLDING' && (

                        <div className="mt-6">

                          <button
                            onClick={async () => {

                              await axios.post(
                                `http://localhost:8080/api/orders/shipping/${order.id}`
                              );

                              loadOrders();
                            }}
                            className="px-5 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                          >

                            Đánh dấu đang giao hàng

                          </button>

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