import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const isBoost = searchParams.get('type') === 'boost';

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-10 rounded-xl shadow text-center max-w-md">
        <h1 className="text-3xl font-bold text-green-600 mb-4">
          Thanh toán thành công 🎉
        </h1>

        <p className="text-gray-600 mb-6">
          {isBoost
            ? 'Tin đăng của bạn đã được đẩy lên vị trí ưu tiên nổi bật trên trang chủ thành công!'
            : 'Hệ thống đang giữ tiền cho tới khi bạn xác nhận nhận hàng.'}
        </p>

        <Link
          to={isBoost ? '/' : '/orders'}
          className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
        >
          {isBoost ? 'Quay lại trang chủ' : 'Xem đơn hàng của tôi'}
        </Link>
      </div>
    </div>
  );
}