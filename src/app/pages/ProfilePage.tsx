import React, { useEffect, useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Calendar,
  ShieldCheck,
  Edit,
  Package,
  Heart,
  MessageCircle,
  Star,
  Bell,
  Wallet
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useNavigate } from 'react-router';
import { notificationService, Notification } from '../../services/notificationService';

interface UserStats {
  totalListings: number;
  totalFavorites: number;
  totalMessages: number;
  rating: number;
}

export default function ProfilePage() {
  const { user, isAuthenticated } = useApp();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<UserStats>({
    totalListings: 0,
    totalFavorites: 0,
    totalMessages: 0,
    rating: 0
  });
  const [loading, setLoading] = useState(true);

  // 🚀 STATE MỚI: Lưu thông tin cập nhật tức thời
  const [freshUser, setFreshUser] = useState(user);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      navigate('/login');
      return;
    }

    // Đảm bảo có dữ liệu mặc định lúc vừa load
    setFreshUser(user);

    // Hàm gọi API lấy thông tin Profile mới nhất từ Server
    const fetchFreshUserData = async () => {
      try {
        const token = localStorage.getItem('authToken') || '';
        const response = await fetch(`http://localhost:8080/api/auth/user/${user.id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          console.log("Dữ liệu User mới nhất từ Backend:", data); // Bạn có thể F12 xem log này để kiểm tra dữ liệu thực tế
          
          // 🚀 SỬA TẠI ĐÂY: Gán thẳng data từ backend trả về để tránh lệch tên biến
          setFreshUser(data);
        }
      } catch (error) {
        console.error('Không thể lấy thông tin user mới:', error);
      }
    };

    // Fetch user stats từ backend (code cũ của bạn)
    const fetchUserStats = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          `http://localhost:8080/api/user/${user.id}/stats`,
          {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('authToken') || ''}`
            }
          }
        );

        if (response.ok) {
          const data = await response.json();
          setStats(data);
        } else {
          console.warn('Stats API not available, using defaults');
        }
      } catch (error) {
        console.error('Error fetching user stats:', error);
      } finally {
        setLoading(false);
      }
    };

    // Kích hoạt gọi API
    fetchFreshUserData();
    fetchUserStats();

    // Lấy thông báo
    if (user?.id) {
      notificationService.getUserNotifications(user.id)
        .then(data => setNotifications(data))
        .catch(err => console.error("Error fetching notifications", err));
    }
  }, [user, isAuthenticated, navigate]);

  if (!isAuthenticated || !user || !freshUser) {
    return null;
  }

  const joinDate = freshUser.createdAt 
    ? new Date(freshUser.createdAt).toLocaleDateString('vi-VN', { year: 'numeric', month: '2-digit' })
    : 'N/A';

  return (
    <div className="min-h-screen bg-gray-50">

      {/* HERO */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white">

        <div className="max-w-7xl mx-auto px-4 py-12">

          <div className="flex flex-col lg:flex-row items-center lg:items-end gap-8">

            {/* AVATAR */}
            <div className="relative">

              <img
                src={freshUser.avatar || 'https://ui-avatars.com/api/?name=' + freshUser.fullName}
                alt="avatar"
                className="w-40 h-40 rounded-3xl border-4 border-white shadow-2xl bg-white object-cover"
              />

              <div className="absolute -bottom-3 -right-3 bg-green-500 border-4 border-white w-10 h-10 rounded-full" />
            </div>

            {/* INFO */}
            <div className="flex-1 text-center lg:text-left">

              <div className="flex items-center justify-center lg:justify-start gap-3 mb-4">

                <h1 className="text-4xl font-bold">
                  {freshUser.fullName}
                </h1>

                <div className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-sm font-medium">
                  Thành viên VIP
                </div>
              </div>

              <p className="text-blue-100 text-lg mb-6">
                Người dùng đáng tin cậy trên nền tảng C2C Laptop Marketplace
              </p>

              <div className="flex flex-wrap gap-6 justify-center lg:justify-start text-blue-50">

                <div className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  {freshUser.email}
                </div>

                <div className="flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  {freshUser.phone || 'Chưa cập nhật'}
                </div>

                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  {freshUser.address || 'Chưa cập nhật'}
                </div>
              </div>
            </div>

            {/* BUTTONS */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => navigate('/wallet')} 
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all flex items-center gap-2 shadow-lg"
              >
                <Wallet className="w-5 h-5" />
                Ví của tôi
              </button>

              <button 
                onClick={() => navigate('/edit-profile')} 
                className="px-6 py-3 bg-white text-blue-600 font-semibold rounded-xl hover:bg-gray-100 transition-all flex items-center gap-2 shadow-lg"
              >
                <Edit className="w-5 h-5" />
                Chỉnh sửa hồ sơ
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="max-w-7xl mx-auto px-4 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT */}
          <div className="space-y-6">

            {/* ABOUT */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">

              <h2 className="text-xl font-bold text-gray-900 mb-6">
                Thông tin cá nhân
              </h2>

              <div className="space-y-5">

                <div className="flex items-start gap-4">

                  <div className="p-3 rounded-xl bg-blue-50">
                    <Mail className="w-5 h-5 text-blue-600" />
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Email
                    </p>

                    <p className="font-medium text-gray-900">
                      {freshUser.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">

                  <div className="p-3 rounded-xl bg-green-50">
                    <Phone className="w-5 h-5 text-green-600" />
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Số điện thoại
                    </p>

                    <p className="font-medium text-gray-900">
                      {freshUser.phone || 'Chưa cập nhật'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">

                  <div className="p-3 rounded-xl bg-purple-50">
                    <MapPin className="w-5 h-5 text-purple-600" />
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Địa chỉ
                    </p>

                    <p className="font-medium text-gray-900">
                      {freshUser.address || 'Chưa cập nhật'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">

                  <div className="p-3 rounded-xl bg-orange-50">
                    <Calendar className="w-5 h-5 text-orange-600" />
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Tham gia
                    </p>

                    <p className="font-medium text-gray-900">
                      {joinDate}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* VERIFY */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-3xl text-white p-6 shadow-lg">

              <div className="flex items-center gap-3 mb-4">

                <ShieldCheck className="w-8 h-8" />

                <div>
                  <h3 className="font-bold text-xl">
                    Đã xác minh
                  </h3>

                  <p className="text-green-100">
                    Tài khoản đáng tin cậy
                  </p>
                </div>
              </div>

              <p className="text-green-50 leading-relaxed">
                Người dùng đã xác minh email và số điện thoại.
                Có lịch sử giao dịch tốt trên hệ thống.
              </p>
            </div>
          </div>

          {/* RIGHT */}
          <div className="lg:col-span-2 space-y-6">

            {/* STATS */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">

                <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 flex items-center justify-center mb-4">

                  <Package className="w-7 h-7 text-blue-600" />
                </div>

                <h3 className="text-3xl font-bold text-gray-900">
                  {loading ? '-' : stats.totalListings}
                </h3>

                <p className="text-gray-500 mt-1">
                  Tin đăng
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">

                <div className="w-14 h-14 mx-auto rounded-2xl bg-pink-50 flex items-center justify-center mb-4">

                  <Heart className="w-7 h-7 text-pink-600" />
                </div>

                <h3 className="text-3xl font-bold text-gray-900">
                  {loading ? '-' : stats.totalFavorites}
                </h3>

                <p className="text-gray-500 mt-1">
                  Yêu thích
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">

                <div className="w-14 h-14 mx-auto rounded-2xl bg-green-50 flex items-center justify-center mb-4">

                  <MessageCircle className="w-7 h-7 text-green-600" />
                </div>

                <h3 className="text-3xl font-bold text-gray-900">
                  {loading ? '-' : stats.totalMessages}
                </h3>

                <p className="text-gray-500 mt-1">
                  Tin nhắn
                </p>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">

                <div className="w-14 h-14 mx-auto rounded-2xl bg-yellow-50 flex items-center justify-center mb-4">

                  <Star className="w-7 h-7 text-yellow-600" />
                </div>

                <h3 className="text-3xl font-bold text-gray-900">
                  {loading ? '-' : stats.rating.toFixed(1)}
                </h3>

                <p className="text-gray-500 mt-1">
                  Đánh giá
                </p>
              </div>
            </div>

            {/* RECENT ACTIVITY */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">

              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Hoạt động gần đây
              </h2>

              <div className="space-y-5">

                {notifications.length > 0 ? notifications.map(notification => (
                  <div key={notification.id} className="flex items-start gap-4 p-4 rounded-2xl bg-gray-50">
                    <div className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${notification.type === 'SUCCESS' ? 'bg-green-500' : notification.type === 'DANGER' ? 'bg-red-500' : notification.type === 'WARNING' ? 'bg-orange-500' : 'bg-blue-500'}`} />
                    <div>
                      <p className="font-medium text-gray-900">
                        {notification.type === 'SUCCESS' ? 'Bài đăng đã được duyệt' : notification.type === 'DANGER' ? 'Bài đăng bị gỡ' : notification.type === 'WARNING' ? 'Cảnh cáo vi phạm' : 'Thông báo'}
                      </p>
                      <p className="text-gray-500 text-sm mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(notification.createdAt).toLocaleString('vi-VN')}
                      </p>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-6 text-gray-500">
                    Chưa có hoạt động nào gần đây
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}