import React, { useState } from 'react';
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Laptop,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="min-h-screen flex">
      {/* LEFT */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-purple-700 via-indigo-700 to-blue-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />

        {/* Blur */}
        <div className="absolute top-16 left-16 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-16 right-16 w-72 h-72 bg-pink-400/20 rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md">
              <Laptop className="w-10 h-10" />
            </div>

            <div>
              <h1 className="text-3xl font-bold">
                C2C Laptop
              </h1>

              <p className="text-blue-100">
                Marketplace Platform
              </p>
            </div>
          </div>

          <h2 className="text-5xl font-bold leading-tight mb-6">
            Tham gia cộng đồng
            <br />
            mua bán laptop
          </h2>

          <p className="text-lg text-blue-100 leading-relaxed mb-10">
            Tạo tài khoản để đăng tin, trò chuyện và giao dịch
            laptop cũ an toàn trên toàn quốc.
          </p>

          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-white/10">
                <ShieldCheck className="w-5 h-5" />
              </div>

              <span className="text-blue-50">
                Đăng tin miễn phí nhanh chóng
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-white/10">
                <ShieldCheck className="w-5 h-5" />
              </div>

              <span className="text-blue-50">
                Hỗ trợ chat trực tiếp người bán
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-white/10">
                <ShieldCheck className="w-5 h-5" />
              </div>

              <span className="text-blue-50">
                Hệ thống xác thực giao dịch an toàn
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT */}
      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* MOBILE LOGO */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <Laptop className="w-6 h-6" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                C2C Laptop
              </h1>

              <p className="text-gray-500 text-sm">
                Marketplace Platform
              </p>
            </div>
          </div>

          {/* CARD */}
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Tạo tài khoản
              </h2>

              <p className="text-gray-500">
                Bắt đầu mua bán laptop ngay hôm nay 🚀
              </p>
            </div>

            <form className="space-y-5">
              {/* NAME */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Họ và tên
                </label>

                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                  <input
                    type="text"
                    placeholder="Nguyễn Văn A"
                    className="w-full h-14 pl-12 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                  <input
                    type="email"
                    placeholder="example@email.com"
                    className="w-full h-14 pl-12 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mật khẩu
                </label>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Nhập mật khẩu"
                    className="w-full h-14 pl-12 pr-14 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* CONFIRM */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Xác nhận mật khẩu
                </label>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

                  <input
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Nhập lại mật khẩu"
                    className="w-full h-14 pl-12 pr-14 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirm ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* TERMS */}
              <label className="flex items-start gap-3 text-sm text-gray-600">
                <input type="checkbox" className="mt-1 rounded" />

                <span>
                  Tôi đồng ý với{' '}
                  <button
                    type="button"
                    className="text-purple-600 font-medium hover:text-purple-700"
                  >
                    điều khoản sử dụng
                  </button>{' '}
                  và{' '}
                  <button
                    type="button"
                    className="text-purple-600 font-medium hover:text-purple-700"
                  >
                    chính sách bảo mật
                  </button>
                </span>
              </label>

              {/* BUTTON */}
              <button
                type="submit"
                className="w-full h-14 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg"
              >
                Tạo tài khoản
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>

            {/* DIVIDER */}
            <div className="relative my-8">
              <div className="border-t border-gray-200" />

              <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-white px-4 text-sm text-gray-400">
                hoặc
              </span>
            </div>

            {/* GOOGLE */}
            <button className="w-full h-14 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all font-medium text-gray-700">
              Đăng ký với Google
            </button>

            {/* LOGIN */}
            <p className="text-center text-gray-500 mt-8">
              Đã có tài khoản?{' '}
              <Link
                to="/login"
                className="text-purple-600 font-semibold hover:text-purple-700"
              >
                Đăng nhập
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}