import React from 'react';
import { Link } from 'react-router';

export default function PaymentFailedPage() {

  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-50">

      <div className="bg-white p-10 rounded-xl shadow text-center">

        <h1 className="text-3xl font-bold text-red-600 mb-4">

          Thanh toán thất bại

        </h1>

        <p className="text-gray-600 mb-6">

          Vui lòng thử lại sau.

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