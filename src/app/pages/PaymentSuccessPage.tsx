import React from 'react';
import { Link } from 'react-router';

export default function PaymentSuccessPage() {

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-50">

      <div className="bg-white p-10 rounded-xl shadow text-center">

        <h1 className="text-3xl font-bold text-green-600 mb-4">

          Thanh toán thành công 🎉

        </h1>

        <p className="text-gray-600 mb-6">

          Hệ thống đang giữ tiền cho tới khi bạn xác nhận nhận hàng.

        </p>

        <Link
          to="/"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg"
        >

          Về trang chủ

        </Link>
      </div>
    </div>
  );
}