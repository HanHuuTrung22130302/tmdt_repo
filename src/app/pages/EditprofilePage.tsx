import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Camera, Save, X, User, Phone, MapPin, Mail, AlertCircle, Lock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner';

export default function EditProfilePage() {
  const { user, isAuthenticated } = useApp();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    address: '',
    avatar: ''
  });

  // Quản lý thông báo lỗi hiển thị ngay tại các trường nhập liệu
  const [errors, setErrors] = useState({
    phone: '',
    server: ''
  });

  // Change password states
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({
    newPassword: '',
    confirmNewPassword: '',
    server: ''
  });
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const handlePasswordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
    // Clear errors when typing
    setPasswordErrors({
      newPassword: '',
      confirmNewPassword: '',
      server: ''
    });
    setPasswordSuccess('');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword.length < 6) {
      setPasswordErrors(prev => ({
        ...prev,
        newPassword: 'Mật khẩu mới phải từ 6 ký tự trở lên'
      }));
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmNewPassword) {
      setPasswordErrors(prev => ({
        ...prev,
        confirmNewPassword: 'Mật khẩu xác nhận không khớp!'
      }));
      return;
    }

    setPasswordLoading(true);
    setPasswordErrors({ newPassword: '', confirmNewPassword: '', server: '' });
    setPasswordSuccess('');

    try {
      const response = await fetch(`http://localhost:8080/api/auth/user/${user?.id}/change-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
        },
        body: JSON.stringify({
          oldPassword: passwordData.oldPassword,
          newPassword: passwordData.newPassword
        })
      });

      if (!response.ok) {
        let msg = 'Lỗi khi đổi mật khẩu!';
        try {
          const data = await response.json();
          msg = data.message || msg;
        } catch (_) {
          const txt = await response.text();
          if (txt) msg = txt;
        }
        throw new Error(msg);
      }

      setPasswordSuccess('Đổi mật khẩu thành công!');
      setPasswordData({
        oldPassword: '',
        newPassword: '',
        confirmNewPassword: ''
      });
      toast.success('Đổi mật khẩu thành công!');
    } catch (err: any) {
      setPasswordErrors(prev => ({
        ...prev,
        server: err.message || 'Lỗi hệ thống khi đổi mật khẩu!'
      }));
    } finally {
      setPasswordLoading(false);
    }
  };

  // Đổ dữ liệu từ AppContext vào Form khi vừa mở trang
useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }

    const loadFormData = async () => {
      try {
        const token = localStorage.getItem('authToken') || '';
        const response = await fetch(`http://localhost:8080/api/auth/user/${user.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          // Đổ thẳng dữ liệu chuẩn từ Spring Boot trả về vào ô input
          setFormData({
            fullName: data.fullName || user.fullName || '',
            phone: data.phone || '',       // Lấy phone từ DB
            address: data.address || '',   // Lấy address từ DB
            avatar: data.avatar || data.image || '' // Đề phòng biến ảnh ở DB đặt tên là avatar hoặc image
          });
        }
      } catch (error) {
        console.error("Lỗi nạp dữ liệu chỉnh sửa hồ sơ:", error);
        // Nếu API lỗi, dùng tạm dữ liệu cũ từ Context làm phương án dự phòng
        setFormData({
          fullName: user.fullName || '',
          phone: user.phone || '',
          address: user.address || '',
          avatar: user.avatar || ''
        });
      }
    };

    loadFormData();
  }, [user, isAuthenticated, navigate]);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Xóa thông báo lỗi khi người dùng có hành động gõ lại dữ liệu
    if (errors.phone || errors.server) {
      setErrors({ phone: '', server: '' });
    }
  };

  // Hàm kiểm tra định dạng số điện thoại Việt Nam (10 số, bắt đầu bằng đầu số 03,05,07,08,09)
  const validatePhone = (phone: string) => {
    if (!phone) return true; 
    const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
    return phoneRegex.test(phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Kiểm tra số điện thoại trên Frontend trước khi tốn tài nguyên gọi API
    if (formData.phone && !validatePhone(formData.phone)) {
      setErrors({ ...errors, phone: 'Số điện thoại không hợp lệ (Phải gồm 10 số, bắt đầu bằng 03, 05, 07, 08, 09)' });
      return;
    }

    setLoading(true);

    try {
      // Gọi API gửi cục DTO lên Spring Boot để lưu vào Database MySQL
      const response = await fetch(`http://localhost:8080/api/auth/user/${user?.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorText = await response.text(); 
        throw new Error(errorText || response.statusText);
      }

      toast.success('Cập nhật hồ sơ thành công!');
      
      // Chuyển hướng SPA chuẩn React Router. 
      // Khi sang trang Profile, hàm useEffect bên đó sẽ tự động fetch lại dữ liệu mới nhất.
      navigate('/profile');
      
    } catch (error: any) {
      // Nếu Backend Spring Boot ném về lỗi validate, bắt lỗi và hiển thị lên UI
      setErrors({ ...errors, server: `Lỗi từ Server: ${error.message}` });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        
        {/* Nút hủy quay lại */}
        <button 
          type="button"
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2 text-gray-600 hover:text-blue-600 font-medium mb-6 transition-colors"
        >
          <X className="w-5 h-5" /> Hủy chỉnh sửa
        </button>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-8 text-center">
            <div className="relative inline-block">
              <img
                src={formData.avatar || 'https://ui-avatars.com/api/?name=' + user.fullName}
                alt="avatar"
                className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover bg-white"
              />
              <button type="button" className="absolute bottom-0 right-0 p-3 bg-white text-blue-600 rounded-full shadow-lg hover:bg-gray-50 transition-colors">
                <Camera className="w-5 h-5" />
              </button>
            </div>
            <h1 className="text-2xl font-bold text-white mt-4">Chỉnh sửa hồ sơ</h1>
          </div>

          {/* Form nhập liệu chính */}
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            
            {/* Vùng hiển thị lỗi tổng quát từ Server */}
            {errors.server && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">{errors.server}</p>
              </div>
            )}

            {/* Email tài khoản (Disabled) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email tài khoản</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="pl-10 w-full rounded-xl border-gray-300 bg-gray-50 px-4 py-3 text-gray-500 cursor-not-allowed border outline-none"
                />
              </div>
            </div>

            {/* Họ và tên */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Họ và tên</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  className="pl-10 w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                  placeholder="Nhập họ và tên mới"
                />
              </div>
            </div>

            {/* Số điện thoại (Có kiểm tra lỗi) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Số điện thoại</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className={`h-5 w-5 ${errors.phone ? 'text-red-400' : 'text-gray-400'}`} />
                </div>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={`pl-10 w-full rounded-xl border px-4 py-3 text-gray-900 outline-none transition-all
                    ${errors.phone 
                      ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                    }`}
                  placeholder="Nhập số điện thoại"
                />
              </div>
              {/* Thông báo lỗi hiển thị ngay dưới ô số điện thoại */}
              {errors.phone && (
                <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" /> {errors.phone}
                </p>
              )}
            </div>

            {/* Địa chỉ */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Địa chỉ</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="pl-10 w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                  placeholder="Nhập địa chỉ của bạn"
                />
              </div>
            </div>

            {/* Ảnh đại diện (URL) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Đường dẫn liên kết ảnh đại diện (URL)</label>
              <input
                type="text"
                name="avatar"
                value={formData.avatar}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                placeholder="https://images.unsplash.com/... hoặc link ảnh bất kỳ"
              />
            </div>

            {/* Nút lưu dữ liệu */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors shadow-lg disabled:opacity-50"
            >
              {loading ? 'Đang cập nhật lên cơ sở dữ liệu...' : (
                <>
                  <Save className="w-5 h-5" />
                  Lưu thay đổi hồ sơ
                </>
              )}
            </button>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden mt-8">
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white flex items-center gap-2">
            <Lock className="w-6 h-6" />
            <h2 className="text-xl font-bold">Đổi mật khẩu</h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="p-8 space-y-6">
            {passwordErrors.server && (
              <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">{passwordErrors.server}</p>
              </div>
            )}
            {passwordSuccess && (
              <div className="p-4 bg-green-50 text-green-700 rounded-xl border border-green-100 flex items-center gap-3">
                <p className="text-sm font-medium">{passwordSuccess}</p>
              </div>
            )}

            {/* Old Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mật khẩu hiện tại</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  name="oldPassword"
                  value={passwordData.oldPassword}
                  onChange={handlePasswordInputChange}
                  required
                  className="pl-10 w-full rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                  placeholder="Nhập mật khẩu hiện tại"
                />
              </div>
            </div>

            {/* New Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mật khẩu mới</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handlePasswordInputChange}
                  required
                  className={`pl-10 w-full rounded-xl border px-4 py-3 text-gray-900 outline-none transition-all
                    ${passwordErrors.newPassword 
                      ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                    }`}
                  placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                />
              </div>
              {passwordErrors.newPassword && (
                <p className="mt-2 text-sm text-red-500">{passwordErrors.newPassword}</p>
              )}
            </div>

            {/* Confirm New Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Xác nhận mật khẩu mới</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  name="confirmNewPassword"
                  value={passwordData.confirmNewPassword}
                  onChange={handlePasswordInputChange}
                  required
                  className={`pl-10 w-full rounded-xl border px-4 py-3 text-gray-900 outline-none transition-all
                    ${passwordErrors.confirmNewPassword 
                      ? 'border-red-500 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
                      : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200'
                    }`}
                  placeholder="Xác nhận mật khẩu mới"
                />
              </div>
              {passwordErrors.confirmNewPassword && (
                <p className="mt-2 text-sm text-red-500">{passwordErrors.confirmNewPassword}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={passwordLoading}
              className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-90 text-white rounded-xl font-bold transition-all shadow-lg disabled:opacity-50"
            >
              {passwordLoading ? 'Đang xử lý...' : (
                <>
                  <Save className="w-5 h-5" />
                  Cập nhật mật khẩu mới
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}