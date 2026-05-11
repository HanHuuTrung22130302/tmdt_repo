import React from 'react';

import {
  Search,
  MessageCircle,
  ShieldCheck,
  CreditCard,
  Laptop,
  ArrowRight,
  CheckCircle2,
  Star
} from 'lucide-react';

import { Link } from 'react-router-dom';

export default function HowItWorksPage() {

  const steps = [
    {
      icon: Search,
      title: 'Tìm kiếm laptop',
      description:
        'Duyệt hàng ngàn laptop cũ từ người bán trên toàn quốc với bộ lọc thông minh.'
    },
    {
      icon: MessageCircle,
      title: 'Liên hệ người bán',
      description:
        'Chat trực tiếp để trao đổi thông tin, thương lượng giá và kiểm tra sản phẩm.'
    },
    {
      icon: ShieldCheck,
      title: 'Kiểm tra & xác minh',
      description:
        'Hệ thống hỗ trợ xác minh người bán và đánh giá độ uy tín trước giao dịch.'
    },
    {
      icon: CreditCard,
      title: 'Giao dịch an toàn',
      description:
        'Hoàn tất giao dịch nhanh chóng với lịch sử và đánh giá minh bạch.'
    }
  ];

  const features = [
    'Hệ thống xác minh người bán',
    'Đánh giá và phản hồi minh bạch',
    'Bộ lọc laptop thông minh',
    'Chat trực tiếp thời gian thực',
    'Đẩy tin VIP tăng lượt xem',
    'Theo dõi sản phẩm yêu thích'
  ];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* HERO */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white">

        <div className="max-w-7xl mx-auto px-4 py-20">

          <div className="text-center max-w-4xl mx-auto">

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md mb-6">

              <Laptop className="w-5 h-5" />

              <span className="text-sm font-medium">
                C2C Laptop Marketplace
              </span>
            </div>

            <h1 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Cách hoạt động
            </h1>

            <p className="text-xl text-blue-100 leading-relaxed mb-10">
              Nền tảng kết nối người mua và người bán laptop cũ
              nhanh chóng, minh bạch và an toàn trên toàn quốc.
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4">

              <Link
                to="/"
                className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-semibold hover:bg-gray-100 transition-all"
              >
                Khám phá sản phẩm
              </Link>

              <Link
                to="/register"
                className="px-8 py-4 border-2 border-white rounded-2xl font-semibold hover:bg-white/10 transition-all"
              >
                Tạo tài khoản
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* STEPS */}
      <div className="max-w-7xl mx-auto px-4 py-20">

        <div className="text-center mb-16">

          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Quy trình giao dịch
          </h2>

          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Chỉ với vài bước đơn giản, bạn có thể mua hoặc bán laptop cũ dễ dàng.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

          {
            steps.map((step, index) => {

              const Icon = step.icon;

              return (
                <div
                  key={index}
                  className="relative bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300"
                >

                  {/* NUMBER */}
                  <div className="absolute top-6 right-6 text-5xl font-bold text-gray-100">
                    0{index + 1}
                  </div>

                  {/* ICON */}
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 flex items-center justify-center text-white mb-6 shadow-lg">

                    <Icon className="w-8 h-8" />
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {step.title}
                  </h3>

                  <p className="text-gray-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              );
            })
          }
        </div>
      </div>

      {/* FEATURES */}
      <div className="bg-white border-y border-gray-100">

        <div className="max-w-7xl mx-auto px-4 py-20">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

            {/* LEFT */}
            <div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-600 font-medium mb-6">

                <ShieldCheck className="w-5 h-5" />

                Tại sao chọn chúng tôi
              </div>

              <h2 className="text-4xl font-bold text-gray-900 leading-tight mb-6">
                Nền tảng mua bán laptop cũ hiện đại và an toàn
              </h2>

              <p className="text-gray-600 text-lg leading-relaxed mb-10">
                Chúng tôi giúp kết nối cộng đồng yêu công nghệ
                với hệ thống xác minh minh bạch và trải nghiệm giao dịch tối ưu.
              </p>

              <div className="space-y-5">

                {
                  features.map((feature, index) => (

                    <div
                      key={index}
                      className="flex items-center gap-4"
                    >

                      <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">

                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      </div>

                      <span className="text-gray-800 font-medium">
                        {feature}
                      </span>
                    </div>
                  ))
                }
              </div>
            </div>

            {/* RIGHT */}
            <div className="relative">

              <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-[32px] p-10 text-white shadow-2xl">

                <div className="flex items-center gap-3 mb-8">

                  <Star className="w-8 h-8 fill-yellow-400 text-yellow-400" />

                  <div>
                    <h3 className="text-2xl font-bold">
                      4.9/5 đánh giá
                    </h3>

                    <p className="text-blue-100">
                      Từ cộng đồng người dùng
                    </p>
                  </div>
                </div>

                <div className="space-y-6">

                  <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md">

                    <p className="text-lg leading-relaxed">
                      “Mình tìm được MacBook đúng nhu cầu với giá rất tốt,
                      giao diện dễ dùng và chat với người bán cực tiện.”
                    </p>

                    <div className="mt-4 text-blue-100">
                      — Nguyễn Minh Khoa
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-white/10 backdrop-blur-md">

                    <p className="text-lg leading-relaxed">
                      “Đăng tin rất nhanh, lượt tiếp cận cao và bán được laptop
                      chỉ sau 2 ngày.”
                    </p>

                    <div className="mt-4 text-blue-100">
                      — Trần Quốc Huy
                    </div>
                  </div>
                </div>
              </div>

              {/* FLOATING */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-5 border border-gray-100">

                <div className="text-3xl font-bold text-gray-900">
                  10,000+
                </div>

                <div className="text-gray-500">
                  Người dùng hoạt động
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-7xl mx-auto px-4 py-20">

        <div className="bg-gradient-to-r from-blue-600 to-purple-700 rounded-[32px] text-white p-12 text-center shadow-2xl">

          <h2 className="text-4xl font-bold mb-6">
            Bắt đầu mua bán laptop ngay hôm nay
          </h2>

          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            Tham gia cộng đồng mua bán laptop cũ uy tín lớn nhất dành cho sinh viên và dân công nghệ.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">

            <Link
              to="/register"
              className="px-8 py-4 bg-white text-blue-600 rounded-2xl font-semibold hover:bg-gray-100 transition-all flex items-center justify-center gap-2"
            >
              Tạo tài khoản

              <ArrowRight className="w-5 h-5" />
            </Link>

            <Link
              to="/create-listing"
              className="px-8 py-4 border-2 border-white rounded-2xl font-semibold hover:bg-white/10 transition-all"
            >
              Đăng tin ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}