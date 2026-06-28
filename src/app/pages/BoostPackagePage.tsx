import { useState, useEffect } from 'react';
import { Check, Zap, TrendingUp, Eye, Star, Crown, Laptop, AlertTriangle, ArrowRight } from 'lucide-react';
import { BOOST_PACKAGES } from '../../utils/constants';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { listingService } from '../../services/listingService';
import { Listing } from '../../types';

export default function BoostPackagePage() {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useApp();

  const urlListingId = searchParams.get('listingId');
  const [myListings, setMyListings] = useState<Listing[]>([]);
  const [selectedListingId, setSelectedListingId] = useState<string>('');
  const [dbPackages, setDbPackages] = useState<any[]>([]);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [targetListingDetail, setTargetListingDetail] = useState<Listing | null>(null);

  const benefits = [
    { icon: TrendingUp, text: 'Hiển thị ưu tiên trên trang chủ' },
    { icon: Eye, text: 'Tăng lượt xem lên đến 10 lần' },
    { icon: Star, text: 'Đánh dấu VIP nổi bật' },
    { icon: Zap, text: 'Bán nhanh hơn 3-5 lần' }
  ];

  // Fetch db packages
  useEffect(() => {
    const fetchDbPackages = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/boost-packages');
        if (response.ok) {
          const data = await response.json();
          setDbPackages(data);
        }
      } catch (err) {
        console.error('Failed to fetch boost packages from DB', err);
      }
    };
    fetchDbPackages();
  }, []);

  // Fetch user's listings for selection if no URL listingId is provided
  useEffect(() => {
    if (user && user.id && !urlListingId) {
      listingService.getMyListings(user.id, 0, 100).then((data) => {
        if (data && data.content) {
          const approvedNonBoosted = data.content.filter(
            (l: any) => l.status === 'APPROVED' && !l.isBoosted
          );
          setMyListings(approvedNonBoosted);
          if (approvedNonBoosted.length > 0) {
            setSelectedListingId(approvedNonBoosted[0].id.toString());
          }
        }
      }).catch(err => console.error(err));
    }
  }, [user, urlListingId]);

  // Fetch details of target listing if listingId is in URL
  useEffect(() => {
    if (urlListingId) {
      fetch(`http://localhost:8080/api/listings/${urlListingId}`)
        .then(res => {
          if (res.ok) return res.json();
          throw new Error('Not found');
        })
        .then(data => {
          setTargetListingDetail(data);
        })
        .catch(err => console.error('Error fetching listing details:', err));
    }
  }, [urlListingId]);

  const activeListingId = urlListingId || selectedListingId;

  const getDbPackageId = (pkgId: string) => {
    let nameToMatch = 'Gói Cơ Bản';
    if (pkgId === 'premium') nameToMatch = 'Gói Premium';
    if (pkgId === 'vip') nameToMatch = 'Gói VIP';
    
    const matched = dbPackages.find(p => p.name === nameToMatch);
    if (matched) return matched.id;

    // Fallback nếu API chưa load kịp hoặc db chưa kịp khởi tạo
    if (pkgId === 'basic') return 1;
    if (pkgId === 'premium') return 2;
    if (pkgId === 'vip') return 3;
    return null;
  };


  const handlePayment = async () => {
    if (!user) {
      alert('Vui lòng đăng nhập để thực hiện thanh toán!');
      navigate('/login');
      return;
    }

    if (!activeListingId) {
      alert('Vui lòng chọn tin đăng cần đẩy tin!');
      return;
    }

    const dbPkgId = getDbPackageId(selectedPackage!);
    if (!dbPkgId) {
      alert('Gói đẩy tin không hợp lệ hoặc chưa được tải từ cơ sở dữ liệu!');
      return;
    }

    try {
      setLoadingPayment(true);
      const response = await fetch(`http://localhost:8080/api/payment/create-boost?userId=${user.id}&listingId=${activeListingId}&packageId=${dbPkgId}`, {
        method: 'POST'
      });

      if (!response.ok) {
        throw new Error('Tạo liên kết thanh toán VNPAY thất bại');
      }

      const paymentUrl = await response.text();
      // Redirect to VNPay
      window.location.href = paymentUrl;
    } catch (err: any) {
      alert('Lỗi khi thanh toán: ' + err.message);
    } finally {
      setLoadingPayment(false);
    }
  };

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

        {/* Listing Selection Area */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-12 max-w-4xl mx-auto border border-blue-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Laptop className="w-5 h-5 text-blue-600" />
            Chọn tin đăng cần đẩy (Boost)
          </h2>
          
          {urlListingId ? (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-sm text-blue-700 font-medium">Bạn đang thực hiện đẩy tin cho bài đăng:</p>
                <h3 className="font-bold text-gray-900 mt-1 text-lg">
                  {targetListingDetail ? targetListingDetail.title : `Tin đăng #${urlListingId}`}
                </h3>
                {targetListingDetail && (
                  <p className="text-sm text-red-600 font-semibold mt-1">
                    Giá máy: {targetListingDetail.price.toLocaleString('vi-VN')} ₫
                  </p>
                )}
              </div>
              <Link to="/my-listings" className="text-sm text-blue-600 hover:underline font-semibold flex-shrink-0">
                Đổi tin khác
              </Link>
            </div>
          ) : (
            <div>
              {!user ? (
                <div className="p-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-xl text-center">
                  Vui lòng <Link to="/login" className="font-bold underline">Đăng nhập</Link> để chọn tin đăng và thực hiện đẩy tin.
                </div>
              ) : myListings.length > 0 ? (
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Danh sách bài đăng đã duyệt & chưa đẩy tin của bạn:
                  </label>
                  <select
                    value={selectedListingId}
                    onChange={(e) => setSelectedListingId(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {myListings.map(listing => (
                      <option key={listing.id} value={listing.id}>
                        {listing.title} ({listing.price.toLocaleString('vi-VN')} ₫)
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="p-6 bg-yellow-50/50 border border-yellow-200 rounded-xl text-center">
                  <AlertTriangle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                  <p className="font-medium text-yellow-800">Không tìm thấy bài đăng hợp lệ</p>
                  <p className="text-sm text-gray-600 mt-1 mb-4">
                    Bạn cần có bài đăng ở trạng thái ĐÃ DUYỆT và CHƯA ĐẨY TIN để áp dụng gói dịch vụ.
                  </p>
                  <Link
                    to="/create-listing"
                    className="inline-flex px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-sm transition-all"
                  >
                    Đăng tin mới ngay
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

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
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handlePayment}
                disabled={loadingPayment || !activeListingId}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold disabled:opacity-50"
              >
                {loadingPayment ? 'Đang kết nối VNPAY...' : 'Thanh toán ngay'}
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
                Chúng tôi chấp nhận thanh toán qua ví điện tử và cổng thanh toán quốc tế VNPAY.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
