import React, { useState } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Laptop,
  ShieldCheck,
  ArrowRight,
  KeyRound,
  X,
  CheckCircle2
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import GoogleSignInButton from '../components/ui/GoogleSignInButton';
import { toast } from 'sonner';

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

  // Forgot password states
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState(1); // 1: email, 2: otp & password
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [forgotSuccess, setForgotSuccess] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);

  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    const val = element.value.replace(/[^0-9]/g, '');
    if (!val) {
      const nextDigits = [...otpDigits];
      nextDigits[index] = '';
      setOtpDigits(nextDigits);
      setForgotOtp(nextDigits.join(''));
      return;
    }

    const lastChar = val[val.length - 1];
    const nextDigits = [...otpDigits];
    nextDigits[index] = lastChar;
    setOtpDigits(nextDigits);
    setForgotOtp(nextDigits.join(''));

    // Auto-focus next input
    if (index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      if (nextInput) {
        (nextInput as HTMLInputElement).focus();
      }
    }
  };

  const handleOtpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && index > 0) {
      const target = e.target as HTMLInputElement;
      if (!target.value) {
        const prevInput = document.getElementById(`otp-input-${index - 1}`);
        if (prevInput) {
          (prevInput as HTMLInputElement).focus();
          const nextDigits = [...otpDigits];
          nextDigits[index - 1] = '';
          setOtpDigits(nextDigits);
          setForgotOtp(nextDigits.join(''));
        }
      }
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/[^0-9]/g, '');
    if (pastedData.length >= 6) {
      const targetDigits = pastedData.slice(0, 6).split('');
      setOtpDigits(targetDigits);
      setForgotOtp(targetDigits.join(''));

      // Auto-focus last input box
      const lastInput = document.getElementById('otp-input-5');
      if (lastInput) {
        (lastInput as HTMLInputElement).focus();
      }
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setForgotLoading(true);
      setForgotError('');
      setForgotSuccess('');

      const res = await fetch('http://localhost:8080/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Yêu cầu mã OTP thất bại!');
      }

      setForgotSuccess(data.message);
      if (data.otpSimulate) {
        setSimulatedOtp(data.otpSimulate);
      }
      setForgotStep(2);
    } catch (err: any) {
      setForgotError(err.message || 'Lỗi hệ thống khi gửi OTP!');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setForgotLoading(true);
      setForgotError('');
      setForgotSuccess('');

      const res = await fetch('http://localhost:8080/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail,
          otp: forgotOtp
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Mã xác thực không hợp lệ hoặc đã hết hạn!');
      }

      setForgotSuccess('Xác thực OTP thành công! Vui lòng thiết lập mật khẩu mới.');
      setForgotStep(3);
    } catch (err: any) {
      setForgotError(err.message || 'Lỗi xác thực OTP!');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setForgotLoading(true);
      setForgotError('');
      setForgotSuccess('');

      const res = await fetch('http://localhost:8080/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail,
          otp: forgotOtp,
          newPassword: forgotNewPassword
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Mã xác thực không hợp lệ hoặc đã hết hạn!');
      }

      toast.success('Đổi mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.');
      setShowForgotModal(false);
      // Reset form states
      setForgotStep(1);
      setForgotEmail('');
      setForgotOtp('');
      setForgotNewPassword('');
      setSimulatedOtp('');
    } catch (err: any) {
      setForgotError(err.message || 'Lỗi hệ thống khi đổi mật khẩu!');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError('');

      const userData = await login(formData.email, formData.password);

      console.log('Đăng nhập thành công, user data:', userData);
      toast.success('Đăng nhập thành công!');

      if (userData.role && userData.role.toUpperCase() === 'ADMIN' || userData.role === 'admin') {
        navigate('/admin'); // Tiến vào trang quản trị
      } else {
        navigate('/');      // Quay về trang chủ
      }

    } catch (err: any) {
      const errorMessage = err.message || 'Sai tài khoản hoặc mật khẩu!';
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
                <div className="flex justify-end mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotModal(true);
                      setForgotStep(1);
                      setForgotEmail('');
                      setForgotOtp('');
                      setForgotNewPassword('');
                      setForgotError('');
                      setForgotSuccess('');
                      setSimulatedOtp('');
                      setOtpDigits(['', '', '', '', '', '']);
                    }}
                    className="text-sm text-blue-600 font-semibold hover:underline"
                  >
                    Quên mật khẩu?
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
        {/* FORGOT PASSWORD MODAL */}
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <KeyRound className="w-6 h-6" />
                  <h3 className="text-xl font-bold">Quên mật khẩu</h3>
                </div>
                <button
                  onClick={() => {
                    setShowForgotModal(false);
                    setOtpDigits(['', '', '', '', '', '']);
                    setForgotOtp('');
                  }}
                  className="p-1 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-8 space-y-6">
                {forgotError && (
                  <div className="bg-red-50 border border-red-200 text-red-500 text-sm px-4 py-3 rounded-xl animate-shake">
                    {forgotError}
                  </div>
                )}
                {forgotSuccess && (
                  <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl flex items-start gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>{forgotSuccess}</span>
                  </div>
                )}

                {forgotStep === 1 && (
                  <form onSubmit={handleRequestOtp} className="space-y-5">
                    <p className="text-sm text-gray-500 leading-relaxed">
                      Vui lòng nhập email đăng ký tài khoản của bạn. Chúng tôi sẽ gửi một mã OTP gồm 6 chữ số để xác thực đổi mật khẩu.
                    </p>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={e => setForgotEmail(e.target.value)}
                          placeholder="example@email.com"
                          className="w-full h-14 pl-12 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="w-full h-14 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50 shadow-lg shadow-blue-500/20"
                    >
                      {forgotLoading ? 'Đang gửi mã...' : 'Gửi mã xác thực'}
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </form>
                )}

                {forgotStep === 2 && (
                  <form onSubmit={handleVerifyOtp} className="space-y-6">
                    <p className="text-sm text-gray-500 leading-relaxed text-center">
                      Nhập mã OTP gồm 6 chữ số vừa nhận để xác minh tài khoản của bạn.
                    </p>

                    {/* OTP INPUTS */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-3 text-center">Mã xác thực OTP</label>
                      <div className="flex justify-center gap-3">
                        {otpDigits.map((digit, idx) => (
                          <input
                            key={idx}
                            id={`otp-input-${idx}`}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={e => handleOtpChange(e.target, idx)}
                            onKeyDown={e => handleOtpKeyDown(e, idx)}
                            onPaste={handleOtpPaste}
                            className="w-12 h-14 text-center font-bold text-2xl rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 focus:bg-white transition-all shadow-sm"
                            required
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="w-full h-14 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50 shadow-lg shadow-blue-500/20"
                    >
                      {forgotLoading ? 'Đang xác thực...' : 'Xác nhận mã OTP'}
                      <ArrowRight className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep(1);
                        setForgotSuccess('');
                        setForgotError('');
                      }}
                      className="w-full text-center text-sm text-gray-500 hover:underline pt-2"
                    >
                      Quay lại bước nhập Email
                    </button>
                  </form>
                )}

                {forgotStep === 3 && (
                  <form onSubmit={handleResetPassword} className="space-y-6">
                    <p className="text-sm text-gray-500 leading-relaxed text-center">
                      Thiết lập mật khẩu mới cho tài khoản của bạn.
                    </p>

                    {/* NEW PASSWORD INPUT */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Mật khẩu mới</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="password"
                          value={forgotNewPassword}
                          onChange={e => setForgotNewPassword(e.target.value)}
                          placeholder="Nhập mật khẩu mới"
                          className="w-full h-14 pl-12 pr-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="w-full h-14 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-50 shadow-lg shadow-purple-500/20"
                    >
                      {forgotLoading ? 'Đang cập nhật...' : 'Xác nhận đặt lại mật khẩu'}
                      <ArrowRight className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep(2);
                        setForgotSuccess('');
                        setForgotError('');
                      }}
                      className="w-full text-center text-sm text-gray-500 hover:underline pt-2"
                    >
                      Quay lại bước nhập OTP
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}