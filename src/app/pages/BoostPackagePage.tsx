import { useState, useEffect } from 'react';
import { Check, Zap, TrendingUp, Eye, Star, Crown } from 'lucide-react';
import { BOOST_PACKAGES } from '../../utils/constants';
import { Link, useSearchParams } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner';
import { Listing } from '../../types';

export default function BoostPackagePage() {
  const { user } = useApp();
  const [searchParams] = useSearchParams();
  const listingIdParam = searchParams.get('listingId');

  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(listingIdParam);
  const [targetListing, setTargetListing] = useState<Listing | null>(null);
  const [userListings, setUserListings] = useState<Listing[]>([]);
  const [loadingListings, setLoadingListings] = useState(false);
  const [loadingPayment, setLoadingPayment] = useState(false);

  useEffect(() => {
    if (listingIdParam) {
      // Tải chi tiết tin đăng được truyền qua query param
      fetch(`http://localhost:8080/api/listings/${listingIdParam}`)
        .then(res => res.json())
        .then(data => {
          setTargetListing(data);
          setSelectedListingId(listingIdParam);
        })
        .catch(err => console.error('Lỗi lấy thông tin tin đăng:', err));
    } else if (user) {
      // Tải danh sách tin đăng chưa được đẩy để chọn
      setLoadingListings(true);
      fetch(`http://localhost:8080/api/user-listings/${user.id}?page=0&size=50`)
        .then(res => res.json())
        .then(data => {
          const myList = data.content || [];
          const eligibleListings = myList.filter((l: any) => l.status === 'APPROVED' && !l.isBoosted);
          setUserListings(eligibleListings);
        })
        .catch(err => console.error('Lỗi lấy danh sách tin đăng:', err))
        .finally(() => setLoadingListings(false));
    }
  }, [listingIdParam, user]);

  const handleSelectListing = (id: string) => {
    setSelectedListingId(id);
    const found = userListings.find(l => l.id.toString() === id.toString());
    if (found) {
      setTargetListing(found);
    } else {
      setTargetListing(null);
    }
  };

  const handlePayment = async () => {
    if (!user) {
      toast.warning('Vui lòng đăng nhập để tiếp tục thanh toán');
      return;
    }
    if (!selectedListingId) {
      toast.warning('Vui lòng chọn tin đăng cần áp dụng đẩy tin');
      return;
    }
    if (!selectedPackage) {
      toast.warning('Vui lòng chọn gói đẩy tin');
      return;
    }

    try {
      setLoadingPayment(true);
      const response = await fetch(
        `http://localhost:8080/api/payment/boost/create?userId=${user.id}&listingId=${selectedListingId}&packageCode=${selectedPackage.toUpperCase()}`,
        {
          method: 'POST'
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Không thể tạo phiên thanh toán VNPay');
      }

      const data = await response.json();
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
      } else {
        toast.error('Tạo phiên thanh toán thất bại');
      }
    } catch (err: any) {
      toast.error(err.message || 'Lỗi thanh toán');
    } finally {
      setLoadingPayment(false);
    }
  };


  const benefits = [
    { icon: TrendingUp, text: 'Hiển thị ưu tiên trên trang chủ' },
    { icon: Eye, text: 'Tăng lượt xem lên đến 10 lần' },
    { icon: Star, text: 'Đánh dấu VIP nổi bật' },
    { icon: Zap, text: 'Bán nhanh hơn 3-5 lần' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full mb-4">
            <Zap className="w-4 h-4 fill-yellow-800" />
            <span className="font-semibold">Đẩy tin VIP</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Tăng tốc bán hàng với gói đẩy tin
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Tin của bạn sẽ hiển thị ưu tiên, thu hút nhiều người xem hơn và bán nhanh hơn
          </p>
        </div>

        {/* Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {benefits.map((benefit, index) => (
            <div key={index} className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                <benefit.icon className="w-6 h-6 text-white" />
              </div>
              <p className="font-medium text-gray-900">{benefit.text}</p>
            </div>
          ))}
        </div>

        {/* SELECT LISTING TO BOOST */}
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 mb-12 max-w-3xl mx-auto">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <span className="flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">1</span>
            Chọn tin đăng cần đẩy
          </h2>

          {listingIdParam ? (
            /* Case 1: listingId selected via URL query parameter */
            targetListing ? (
              <div className="flex gap-4 p-4 bg-blue-50/50 rounded-xl border border-blue-100">
                <img 
                  src={targetListing.images?.[0] || 'https://placehold.co/150x100?text=Laptop'} 
                  alt={targetListing.title}
                  className="w-24 h-20 object-cover rounded-lg bg-gray-100"
                />
                <div>
                  <h4 className="font-bold text-gray-900 line-clamp-1">{targetListing.title}</h4>
                  <p className="text-red-600 font-bold mt-1">{targetListing.price?.toLocaleString('vi-VN')} ₫</p>
                  <p className="text-xs text-gray-500 mt-1">Khu vực: {targetListing.location}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-500">Đang tải thông tin tin đăng...</p>
            )
          ) : (
            /* Case 2: no listingId parameter, select from user's listings */
            <div>
              {loadingListings ? (
                <p className="text-sm text-gray-500">Đang tải danh sách tin đăng của bạn...</p>
              ) : userListings.length > 0 ? (
                <div className="space-y-4">
                  <select
                    value={selectedListingId || ''}
                    onChange={(e) => handleSelectListing(e.target.value)}
                    className="w-full h-12 px-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-700 font-medium"
                  >
                    <option value="">-- Chọn tin đăng của bạn --</option>
                    {userListings.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title} ({l.price?.toLocaleString('vi-VN')} ₫)
                      </option>
                    ))}
                  </select>

                  {targetListing && (
                    <div className="flex gap-4 p-4 bg-green-50/40 rounded-xl border border-green-100 animate-fadeIn">
                      <img 
                        src={targetListing.images?.[0] || 'https://placehold.co/150x100?text=Laptop'} 
                        alt={targetListing.title}
                        className="w-24 h-20 object-cover rounded-lg bg-gray-100"
                      />
                      <div>
                        <h4 className="font-bold text-gray-900 line-clamp-1">{targetListing.title}</h4>
                        <p className="text-red-600 font-bold mt-1">{targetListing.price?.toLocaleString('vi-VN')} ₫</p>
                        <p className="text-xs text-gray-500 mt-1">Khu vực: {targetListing.location}</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                  <p className="text-sm text-yellow-800 font-medium">
                    Bạn hiện không có tin đăng nào đủ điều kiện đẩy tin!
                  </p>
                  <p className="text-xs text-yellow-700 mt-1">
                    (Tin đăng cần ở trạng thái ĐÃ DUYỆT bởi admin và chưa được áp dụng gói đẩy tin nào khác)
                  </p>
                  <div className="flex justify-center gap-3 mt-4">
                    <Link to="/create-listing" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg">Đăng tin mới</Link>
                    <Link to="/my-listings" className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-lg">Quản lý tin đăng</Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2 max-w-3xl mx-auto">
          <span className="flex items-center justify-center w-6 h-6 bg-blue-100 text-blue-600 rounded-full text-sm font-semibold">2</span>
          Chọn gói đẩy tin phù hợp
        </h2>

        {/* Packages */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">

          {BOOST_PACKAGES.map((pkg, index) => {
            const isPopular = index === 1;
            const isSelected = selectedPackage === pkg.id;

            return (
              <div
                key={pkg.id}
                className={`relative bg-white rounded-2xl overflow-hidden transition-all ${
                  isSelected
                    ? 'ring-4 ring-blue-500 shadow-2xl scale-105'
                    : 'shadow-lg hover:shadow-xl hover:scale-102'
                }`}
              >
                {/* Popular Badge */}
                {isPopular && (
                  <div className="absolute top-0 right-0 bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-4 py-1 rounded-bl-lg font-semibold text-sm flex items-center gap-1">
                    <Crown className="w-4 h-4 fill-white" />
                    Phổ biến nhất
                  </div>
                )}

                {/* Header */}
                <div className={`bg-gradient-to-r ${pkg.color} p-6 text-white`}>
                  <h3 className="text-2xl font-bold mb-2">{pkg.name}</h3>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-4xl font-bold">
                      {(pkg.price / 1000).toLocaleString('vi-VN')}k
                    </span>
                    <span className="text-white/80">₫</span>
                  </div>
                  <p className="text-white/90">Hiệu lực {pkg.duration} ngày</p>
                </div>

                {/* Features */}
                <div className="p-6">
                  <ul className="space-y-3 mb-6">
                    {pkg.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                          <Check className="w-3 h-3 text-green-600" />
                        </div>
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => setSelectedPackage(pkg.id)}
                    className={`w-full py-3 rounded-lg font-semibold transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                        : `bg-gradient-to-r ${pkg.color} text-white hover:opacity-90`
                    }`}
                  >
                    {isSelected ? '✓ Đã chọn' : 'Chọn gói này'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Package Action */}
        {selectedPackage && (
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl mx-auto">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                Xác nhận đặt gói
              </h3>
              <p className="text-gray-600">
                Bạn đã chọn{' '}
                <span className="font-semibold text-blue-600">
                  {BOOST_PACKAGES.find(p => p.id === selectedPackage)?.name}
                </span>
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-700">Gói đã chọn:</span>
                <span className="font-semibold text-gray-900">
                  {BOOST_PACKAGES.find(p => p.id === selectedPackage)?.name}
                </span>
              </div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-gray-700">Thời hạn:</span>
                <span className="font-semibold text-gray-900">
                  {BOOST_PACKAGES.find(p => p.id === selectedPackage)?.duration} ngày
                </span>
              </div>
              <div className="flex items-center justify-between pt-4 border-t">
                <span className="text-lg font-semibold text-gray-900">Tổng thanh toán:</span>
                <span className="text-2xl font-bold text-red-600">
                  {BOOST_PACKAGES.find(p => p.id === selectedPackage)?.price.toLocaleString('vi-VN')} ₫
                </span>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setSelectedPackage(null)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                disabled={loadingPayment}
              >
                Hủy
              </button>
              <button
                onClick={handlePayment}
                disabled={loadingPayment}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold disabled:opacity-50 cursor-pointer"
              >
                {loadingPayment ? 'Đang kết nối...' : 'Thanh toán ngay'}
              </button>
            </div>

          </div>
        )}

        {/* FAQ */}
        <div className="mt-12 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Câu hỏi thường gặp
          </h2>
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-2">
                Gói đẩy tin hoạt động như thế nào?
              </h3>
              <p className="text-gray-600">
                Tin đăng của bạn sẽ được hiển thị ưu tiên ở đầu danh sách, có badge VIP nổi bật,
                và xuất hiện nhiều hơn trong kết quả tìm kiếm.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-2">
                Tôi có thể đẩy nhiều tin cùng lúc không?
              </h3>
              <p className="text-gray-600">
                Có, bạn có thể mua gói cho từng tin đăng riêng biệt.
              </p>
            </div>
            <div className="bg-white rounded-lg p-6 shadow-sm">
              <h3 className="font-semibold text-gray-900 mb-2">
                Phương thức thanh toán nào được chấp nhận?
              </h3>
              <p className="text-gray-600">
                Chúng tôi chấp nhận thanh toán qua chuyển khoản ngân hàng, ví điện tử (Momo, ZaloPay),
                và thẻ tín dụng/ghi nợ.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
