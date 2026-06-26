import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

export default function PaymentFailedPage() {
  const [searchParams] = useSearchParams();
  const isBoost = searchParams.get('type') === 'boost';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-10 rounded-xl shadow text-center max-w-md">
        <h1 className="text-3xl font-bold text-red-600 mb-4">
          Thanh toán thất bại
        </h1>

        <p className="text-gray-600 mb-6">
          {isBoost
            ? 'Quá trình thanh toán gói đẩy tin đã bị hủy hoặc gặp sự cố. Vui lòng thử lại.'
            : 'Vui lòng thử lại sau.'}
        </p>

        <Link
          to={isBoost ? '/pricing' : '/'}
          className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
        >
          {isBoost ? 'Quay lại chọn gói đẩy tin' : 'Về trang chủ'}
        </Link>
      </div>
    </div>
  );
}