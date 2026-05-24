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
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import GoogleSignInButton from '../components/ui/GoogleSignInButton';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useApp();

  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 🚀 ĐÃ SỬA: Hàm handleLogin gọi API trực tiếp để bắt chuẩn xác trường ROLE
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError('');

      // 1. Gọi trực tiếp lên API login của Spring Boot
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Sai tài khoản hoặc mật khẩu!');
      }

      // 2. Nhận cục dữ liệu AuthResponse đầy đủ 10 trường từ Backend gửi về
      const data = await response.json();
      console.log('Dữ liệu đăng nhập thành công trả về:', data);

      // Giả lập lưu token nếu hệ thống của bạn yêu cầu (hoặc dùng tạm email làm token nếu chưa làm JWT)
      const fakeToken = data.email; 
      localStorage.setItem('authToken', fakeToken);

      // 3. Đồng bộ dữ liệu đăng nhập vào AppContext để các trang khác (Profile, Header) nhận biết
      if (typeof login === 'function') {
        login(data, fakeToken);
      }

      alert('Đăng nhập thành công!');
      
      // 4. PHÂN LUỒNG CHUẨN XÁC: Ép IN HOA để tránh lệch chữ "admin" và "ADMIN" trong DB
      if (data.role && data.role.toUpperCase() === 'ADMIN') {
        navigate('/admin'); // Admin thì tiến vào trang quản trị
      } else {
        navigate('/');      // Người dùng thường thì quay về trang chủ
      }

    } catch (err: any) {
      const errorMessage = err.message || 'Đăng nhập thất bại';
      console.error('Login error:', errorMessage);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* LEFT PANEL */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-4 rounded-2xl bg-white/10">
              <Laptop className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">C2C Laptop</h1>
              <p className="text-blue-100">Marketplace Platform</p>
            </div>
          </div>
          <h2 className="text-5xl font-bold leading-tight mb-6">
            Mua bán laptop cũ<br />an toàn & uy tín
          </h2>
          <p className="text-lg text-blue-100 leading-relaxed mb-10">
            Kết nối người mua và người bán laptop trên toàn quốc.
          </p>
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <ShieldCheck className="w-5 h-5" />
              <span>Kiểm duyệt tin đăng an toàn</span>
            </div>
            <div className="flex items-center gap-4">
              <ShieldCheck className="w-5 h-5" />
              <span>Chat trực tiếp với người bán</span>
            </div>
            <div className="flex items-center gap-4">
              <ShieldCheck className="w-5 h-5" />
              <span>Giao dịch minh bạch</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Đăng nhập</h2>
              <p className="text-gray-500">Chào mừng bạn quay trở lại 👋</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {/* EMAIL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    className="w-full h-14 pl-12 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Mật khẩu</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Nhập mật khẩu"
                    className="w-full h-14 pl-12 pr-14 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5 text-gray-400" />
                    ) : (
                      <Eye className="w-5 h-5 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              {/* ERROR BLOCK */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50"
              >
                {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>

            <div className="my-4 flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <div className="text-sm text-gray-400">hoặc</div>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <GoogleSignInButton mode="login" />

            <p className="text-center text-gray-500 mt-8">
              Chưa có tài khoản?{' '}
              <Link to="/register" className="text-blue-600 font-semibold hover:underline">
                Đăng ký ngay
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}