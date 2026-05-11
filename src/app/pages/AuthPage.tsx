import React, { useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Laptop,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function AuthPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex">
      {/* LEFT SIDE */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />

        {/* Glow */}
        <div className="absolute top-20 left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-72 h-72 bg-pink-400/20 rounded-full blur-3xl" />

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
            Mua bán laptop cũ
            <br />
            an toàn & uy tín
          </h2>

          <p className="text-lg text-blue-100 leading-relaxed mb-10">
            Kết nối người mua và người bán laptop trên toàn quốc
            với hệ thống xác thực và hỗ trợ giao dịch thông minh.
          </p>

          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-white/10">
                <ShieldCheck className="w-5 h-5" />
              </div>

              <span className="text-blue-50">
                Kiểm duyệt tin đăng an toàn
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-white/10">
                <ShieldCheck className="w-5 h-5" />
              </div>

              <span className="text-blue-50">
                Chat trực tiếp với người bán
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-white/10">
                <ShieldCheck className="w-5 h-5" />
              </div>

              <span className="text-blue-50">
                Hệ thống giao dịch minh bạch
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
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

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">
                Đăng nhập
              </h2>

              <p className="text-gray-500">
                Chào mừng bạn quay trở lại 👋
              </p>
            </div>

            <form className="space-y-5">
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
                    className="w-full h-14 pl-12 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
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
                    className="w-full h-14 pl-12 pr-14 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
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

              {/* OPTIONS */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-600">
                  <input type="checkbox" className="rounded" />
                  Ghi nhớ đăng nhập
                </label>

                <button
                  type="button"
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Quên mật khẩu?
                </button>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                className="w-full h-14 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-lg"
              >
                Đăng nhập
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-8">
              <div className="border-t border-gray-200" />

              <span className="absolute left-1/2 -translate-x-1/2 -top-3 bg-white px-4 text-sm text-gray-400">
                hoặc
              </span>
            </div>

            {/* GOOGLE */}
            <button
              className="w-full h-14 rounded-xl border border-gray-200 hover:bg-gray-50 transition-all font-medium text-gray-700"
            >
              Đăng nhập với Google
            </button>

            {/* REGISTER */}
            <p className="text-center text-gray-500 mt-8">
              Chưa có tài khoản?{' '}
              <Link
                to="/register"
                className="text-blue-600 font-semibold hover:text-blue-700"
              >
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}