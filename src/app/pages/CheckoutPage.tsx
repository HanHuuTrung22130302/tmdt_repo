import React, { useEffect, useState } from 'react';

import {
  CreditCard,
  ShieldCheck,
  Truck,
  MapPin,
  User,
  Phone,
  StickyNote,
  Clock,
  AlertCircle
} from 'lucide-react';

import { useNavigate, useParams } from 'react-router';

import { useApp } from '../../context/AppContext';

export default function CheckoutPage() {

  const { id } = useParams();

  const navigate = useNavigate();

  const { user } = useApp();

  const [listing, setListing] =
    useState<any>(null);

  const [receiverName, setReceiverName] =
    useState('');

  const [receiverPhone, setReceiverPhone] =
    useState('');

  const [shippingAddress, setShippingAddress] =
    useState('');

  const [note, setNote] =
    useState('');

  const [paymentMethod, setPaymentMethod] =
    useState('VNPAY');

  const [loading, setLoading] =
    useState(false);

  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [wards, setWards] = useState<any[]>([]);

  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedWard, setSelectedWard] = useState('');

  const [selectedProvinceName, setSelectedProvinceName] = useState('');
  const [selectedDistrictName, setSelectedDistrictName] = useState('');
  const [selectedWardName, setSelectedWardName] = useState('');

  const [detailAddress, setDetailAddress] = useState('');
  const [ghnShippingFee, setGhnShippingFee] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState('');

  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [voucherMessage, setVoucherMessage] = useState('');

  useEffect(() => {
    if (receiverName || receiverPhone || detailAddress || selectedProvince || selectedDistrict || selectedWard) {
      setErrorMessage('');
    }
  }, [receiverName, receiverPhone, detailAddress, selectedProvince, selectedDistrict, selectedWard]);

  useEffect(() => {
    if (!localStorage.getItem('userId')) {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    fetch(`http://localhost:8080/api/listings/${id}`)
      .then(res => {
        if (!res.ok) {
          throw new Error('Listing not found or already sold');
        }
        return res.json();
      })
      .then(data => setListing(data))
      .catch(err => {
        console.error(err);
        setErrorMessage('Sản phẩm không tồn tại hoặc đã được bán.');
      });

    fetch('http://localhost:8080/api/ghn/provinces')
      .then(res => res.json())
      .then(data => {
        if (data.code === 200 && data.data) {
          const filtered = data.data.filter((p: any) => {
            const name = p.ProvinceName ? String(p.ProvinceName).toLowerCase() : '';
            return !name.includes('test') && !name.includes('alert') && !name.includes('02');
          });
          setProvinces(filtered);
        }
      })
      .catch(err => console.error(err));
  }, [id]);

  const handleProvinceChange = (provinceId: string) => {
    setSelectedProvince(provinceId);
    const name = provinces?.find(p => String(p.ProvinceID) === String(provinceId))?.ProvinceName || '';
    setSelectedProvinceName(name);

    setDistricts([]);
    setWards([]);
    setSelectedDistrict('');
    setSelectedWard('');
    setGhnShippingFee(0);
    setAppliedVoucher(null);
    setDiscountAmount(0);
    setVoucherMessage('');

    if (provinceId) {
      fetch(`http://localhost:8080/api/ghn/districts?provinceId=${provinceId}`)
        .then(res => res.json())
        .then(data => {
          if (data.code === 200 && data.data) {
            const filtered = data.data.filter((d: any) => {
              const name = d.DistrictName ? String(d.DistrictName).toLowerCase() : '';
              return !name.includes('test') && !name.includes('alert') && !name.includes('02');
            });
            setDistricts(filtered);
          }
        })
        .catch(err => console.error(err));
    }
  };

  const handleDistrictChange = (districtId: string) => {
    setSelectedDistrict(districtId);
    const name = districts?.find(d => String(d.DistrictID) === String(districtId))?.DistrictName || '';
    setSelectedDistrictName(name);

    setWards([]);
    setSelectedWard('');
    setGhnShippingFee(0);
    setAppliedVoucher(null);
    setDiscountAmount(0);
    setVoucherMessage('');

    if (districtId) {
      fetch(`http://localhost:8080/api/ghn/wards?districtId=${districtId}`)
        .then(res => res.json())
        .then(data => {
          if (data.code === 200 && data.data) {
            const filtered = data.data.filter((w: any) => {
              const name = w.WardName ? String(w.WardName).toLowerCase() : '';
              return !name.includes('test') && !name.includes('alert') && !name.includes('02');
            });
            setWards(filtered);
          }
        })
        .catch(err => console.error(err));
    }
  };

  const handleWardChange = (wardCode: string) => {
    setSelectedWard(wardCode);
    const name = wards?.find(w => String(w.WardCode) === String(wardCode))?.WardName || '';
    setSelectedWardName(name);
    setAppliedVoucher(null);
    setDiscountAmount(0);
    setVoucherMessage('');

    if (selectedDistrict && wardCode) {
      fetch(`http://localhost:8080/api/ghn/fee?listingId=${id}&toDistrictId=${selectedDistrict}&toWardCode=${wardCode}`)
        .then(res => res.json())
        .then(data => {
          if (data.code === 200 && data.data) {
            setGhnShippingFee(data.data.total);
          }
        })
        .catch(err => console.error(err));
    }

  };

  const handleApplyVoucher = () => {
    if (!voucherInput.trim()) return;
    fetch(`http://localhost:8080/api/vouchers/validate?code=${voucherInput.trim()}&shippingFee=${ghnShippingFee}`)
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) {
          setAppliedVoucher(data.voucher);
          setDiscountAmount(data.discountAmount);
          setVoucherMessage(`Áp dụng thành công: Giảm ${data.discountAmount.toLocaleString('vi-VN')} ₫`);
        } else {
          setAppliedVoucher(null);
          setDiscountAmount(0);
          setVoucherMessage(data.message || 'Mã giảm giá không hợp lệ.');
        }
      })
      .catch((err) => {
        console.error(err);
        setVoucherMessage('Lỗi kết nối đến máy chủ.');
      });
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setDiscountAmount(0);
    setVoucherInput('');
    setVoucherMessage('');
  };

  const handleCheckout = async () => {
    const trimmedName = receiverName.trim();
    const trimmedPhone = receiverPhone.trim();
    const trimmedDetailAddress = detailAddress.trim();

    if (
      !trimmedName ||
      !trimmedPhone ||
      !trimmedDetailAddress ||
      !selectedProvince ||
      !selectedDistrict ||
      !selectedWard
    ) {
      setErrorMessage('Vui lòng điền đầy đủ thông tin nhận hàng và chọn địa chỉ giao hàng.');
      return;
    }

    const phoneRegex = /^(0[3|5|7|8|9])[0-9]{8}$/;
    if (!phoneRegex.test(trimmedPhone)) {
      setErrorMessage('Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại Việt Nam gồm 10 chữ số (ví dụ: 0987654321).');
      return;
    }

    const fullAddress = `${trimmedDetailAddress}, ${selectedWardName}, ${selectedDistrictName}, ${selectedProvinceName}`;

    try {
      setLoading(true);
      setErrorMessage('');

      const response = await fetch(
        'http://localhost:8080/api/orders/create',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            buyerId: user?.id,
            listingId: listing?.id,
            receiverName: trimmedName,
            receiverPhone: trimmedPhone,
            shippingAddress: fullAddress,
            toDistrictId: selectedDistrict,
            toWardCode: selectedWard,
            note,
            paymentMethod,
            shippingCarrier: 'Giao Hàng Nhanh (GHN)',
            shippingFee: ghnShippingFee.toString(),
            voucherCode: appliedVoucher ? appliedVoucher.code : ''
          })
        }
      );

      if (!response.ok) {
        throw new Error('Server returned an error status');
      }

      const data = await response.json();

      if (
        paymentMethod === 'VNPAY'
      ) {

        window.location.href =
          data.paymentUrl;

        return;
      }

      navigate('/orders');

    } catch (error) {

      console.error(error);
      setErrorMessage('Thanh toán thất bại. Vui lòng kiểm tra kết nối mạng và thông tin đơn hàng rồi thử lại.');

    } finally {

      setLoading(false);
    }
  };

  if (!listing) {

    return (

      <div className="min-h-screen flex items-center justify-center">

        Loading...

      </div>
    );
  }

  const imageUrl =

    listing.images?.[0]?.imageUrl ||

    'https://placehold.co/600x400';

  return (

    <div className="min-h-screen bg-gray-100 py-10">

      <div className="max-w-7xl mx-auto px-4">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* LEFT */}

          <div className="lg:col-span-2 space-y-6">

            {/* SHIPPING */}

            <div className="bg-white rounded-2xl shadow-sm p-6">

              <div className="flex items-center gap-2 mb-6">
                <Truck className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl font-bold">
                  Thông tin giao hàng
                </h2>
              </div>

              {/* SELLER SOURCE LOCATION CARD */}
              <div className="p-4 bg-blue-50/40 border border-blue-100 rounded-xl mb-6 space-y-2">
                <div className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                  Địa điểm gửi hàng (Người bán)
                </div>
                <div className="text-sm font-bold text-gray-800">
                  {listing.seller?.fullName || 'Người bán laptop'}
                </div>
                <div className="text-xs text-gray-600 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-gray-400" /> {listing.contactPhone || listing.seller?.phone || 'N/A'}
                </div>
                <div className="text-xs text-gray-600 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" /> {listing.location || listing.seller?.address || 'N/A'}
                </div>
              </div>

              <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 border-t pt-4">
                Địa điểm nhận hàng (Người mua)
              </div>

              <div className="space-y-4">


                <div>

                  <label className="text-sm font-medium text-gray-700">

                    Người nhận

                  </label>

                  <div className="relative mt-1">

                    <User className="w-5 h-5 absolute left-3 top-3 text-gray-400" />

                    <input
                      value={receiverName}
                      onChange={(e) =>
                        setReceiverName(e.target.value)
                      }
                      placeholder="Nhập họ tên"
                      className="w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                  </div>
                </div>

                <div>

                  <label className="text-sm font-medium text-gray-700">

                    Số điện thoại

                  </label>

                  <div className="relative mt-1">

                    <Phone className="w-5 h-5 absolute left-3 top-3 text-gray-400" />

                    <input
                      value={receiverPhone}
                      onChange={(e) =>
                        setReceiverPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                      }
                      placeholder="Nhập số điện thoại"
                      className="w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                  </div>
                </div>

                {/* 3-TIER ADDRESS SELECTION */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">
                      TỈNH / THÀNH PHỐ
                    </label>
                    <select
                      value={selectedProvince}
                      onChange={(e) => handleProvinceChange(e.target.value)}
                      className="w-full border rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    >
                      <option value="">Chọn Tỉnh/Thành</option>
                      {provinces?.map((p) => (
                        <option key={p.ProvinceID} value={p.ProvinceID}>
                          {p.ProvinceName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">
                      QUẬN / HUYỆN
                    </label>
                    <select
                      value={selectedDistrict}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      disabled={!selectedProvince}
                      className="w-full border rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-400"
                    >
                      <option value="">Chọn Quận/Huyện</option>
                      {districts?.map((d) => (
                        <option key={d.DistrictID} value={d.DistrictID}>
                          {d.DistrictName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500 block mb-1">
                      PHƯỜNG / XÃ
                    </label>
                    <select
                      value={selectedWard}
                      onChange={(e) => handleWardChange(e.target.value)}
                      disabled={!selectedDistrict}
                      className="w-full border rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-400"
                    >
                      <option value="">Chọn Phường/Xã</option>
                      {wards?.map((w) => (
                        <option key={w.WardCode} value={w.WardCode}>
                          {w.WardName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">
                    Địa chỉ chi tiết (Số nhà, tên đường...)
                  </label>
                  <div className="relative mt-1">
                    <MapPin className="w-5 h-5 absolute left-3 top-3 text-gray-400" />
                    <input
                      value={detailAddress}
                      onChange={(e) => setDetailAddress(e.target.value)}
                      placeholder="Nhập số nhà, tên đường"
                      className="w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>

                  <label className="text-sm font-medium text-gray-700">

                    Ghi chú

                  </label>

                  <div className="relative mt-1">

                    <StickyNote className="w-5 h-5 absolute left-3 top-3 text-gray-400" />

                    <textarea
                      value={note}
                      onChange={(e) =>
                        setNote(e.target.value)
                      }
                      placeholder="Ví dụ: giao giờ hành chính..."
                      rows={3}
                      className="w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                  </div>
                </div>

              </div>
            </div>

            {/* CARRIER INFO */}
            <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Truck className="w-6 h-6 text-blue-600" />
                <h2 className="text-2xl font-bold">Phương thức vận chuyển</h2>
              </div>
              <div className="border border-blue-600 bg-blue-50/50 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="font-semibold text-gray-900">Giao Hàng Nhanh (GHN)</div>
                  <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-gray-400" /> Dự kiến: 2 - 3 ngày
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-blue-600 text-lg">
                    {ghnShippingFee > 0 ? `${ghnShippingFee.toLocaleString('vi-VN')} ₫` : 'Đang tính phí...'}
                  </div>
                </div>
              </div>
            </div>

            {/* PAYMENT */}

            <div className="bg-white rounded-2xl shadow-sm p-6">

              <div className="flex items-center gap-2 mb-6">

                <CreditCard className="w-6 h-6 text-blue-600" />

                <h2 className="text-2xl font-bold">

                  Phương thức thanh toán

                </h2>

              </div>

              <div className="space-y-4">

                <label
                  className={`border rounded-2xl p-4 flex items-center justify-between cursor-pointer transition ${paymentMethod === 'VNPAY'
                    ? 'border-blue-600 bg-blue-50'
                    : ''
                    }`}
                >

                  <div>

                    <div className="font-semibold">
                      Thanh toán qua VNPay
                    </div>

                    <div className="text-sm text-gray-500">
                      Hệ thống giữ tiền tới khi nhận hàng
                    </div>

                  </div>

                  <input
                    type="radio"
                    checked={
                      paymentMethod === 'VNPAY'
                    }
                    onChange={() =>
                      setPaymentMethod('VNPAY')
                    }
                  />

                </label>

                <label
                  className={`border rounded-2xl p-4 flex items-center justify-between cursor-pointer transition ${paymentMethod === 'COD'
                    ? 'border-blue-600 bg-blue-50'
                    : ''
                    }`}
                >

                  <div>

                    <div className="font-semibold">
                      Thanh toán khi nhận hàng
                    </div>

                    <div className="text-sm text-gray-500">
                      Thanh toán trực tiếp cho seller
                    </div>

                  </div>

                  <input
                    type="radio"
                    checked={
                      paymentMethod === 'COD'
                    }
                    onChange={() =>
                      setPaymentMethod('COD')
                    }
                  />

                </label>

              </div>
            </div>
          </div>

          {/* RIGHT */}

          <div>

            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-24">

              <h2 className="text-2xl font-bold mb-6">

                Đơn hàng

              </h2>

              <div className="flex gap-4 mb-6">

                <img
                  src={imageUrl}
                  onError={(e) => {

                    e.currentTarget.src =
                      'https://placehold.co/600x400';
                  }}
                  className="w-28 h-28 rounded-xl object-cover"
                />

                <div className="flex-1">

                  <h3 className="font-semibold text-gray-900 line-clamp-2">

                    {listing.title}

                  </h3>

                  <div className="mt-2 text-red-600 text-2xl font-bold">

                    {listing.price?.toLocaleString('vi-VN')} ₫

                  </div>

                </div>
              </div>

              <div className="mb-6 pt-4 border-t">
                <label className="text-sm font-semibold text-gray-700 block mb-2">
                  Mã giảm giá vận chuyển
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    disabled={!!appliedVoucher || ghnShippingFee === 0}
                    placeholder={ghnShippingFee === 0 ? "Vui lòng chọn địa chỉ trước" : "Nhập mã (ví dụ: FREESHIP)"}
                    className="flex-1 border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase disabled:bg-gray-100 disabled:text-gray-400 font-mono"
                  />
                  {appliedVoucher ? (
                    <button
                      type="button"
                      onClick={handleRemoveVoucher}
                      className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-600 font-semibold rounded-xl text-sm transition"
                    >
                      Hủy
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyVoucher}
                      disabled={!voucherInput.trim() || ghnShippingFee === 0}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold rounded-xl text-sm transition"
                    >
                      Áp dụng
                    </button>
                  )}
                </div>
                {voucherMessage && (
                  <div className={`mt-2 text-xs font-semibold ${appliedVoucher ? 'text-green-600' : 'text-red-500'}`}>
                    {voucherMessage}
                  </div>
                )}
              </div>

              <div className="border-t pt-4 space-y-3 text-sm">

                <div className="flex justify-between">

                  <span className="text-gray-500">
                    Tạm tính
                  </span>

                  <span>
                    {listing.price?.toLocaleString('vi-VN')} ₫
                  </span>

                </div>

                <div className="flex justify-between">

                  <span className="text-gray-500">
                    Phí nền tảng
                  </span>

                  <span>0 ₫</span>

                </div>

                <div className="flex justify-between">

                  <span className="text-gray-500">
                    Phí vận chuyển
                  </span>

                  <span className="font-semibold text-blue-600">
                    {ghnShippingFee > 0 ? `${ghnShippingFee.toLocaleString('vi-VN')} ₫` : 'Đang tính...'}
                  </span>

                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span>Giảm phí vận chuyển</span>
                    <span>-{discountAmount.toLocaleString('vi-VN')} ₫</span>
                  </div>
                )}

                <div className="flex justify-between text-lg font-bold pt-4 border-t">

                  <span>Tổng cộng</span>

                  <span className="text-red-600">

                    {(listing.price + ghnShippingFee - discountAmount)?.toLocaleString('vi-VN')} ₫

                  </span>

                </div>

              </div>

              <div className="mt-6 p-4 bg-green-50 rounded-2xl">

                <div className="flex gap-3">

                  <ShieldCheck className="w-6 h-6 text-green-600 flex-shrink-0" />

                  <div>

                    <div className="font-semibold text-green-700">

                      Giao dịch được bảo vệ

                    </div>

                    <div className="text-sm text-green-600 mt-1">

                      Hệ thống chỉ chuyển tiền cho seller
                      sau khi bạn xác nhận đã nhận hàng.

                    </div>

                  </div>
                </div>
              </div>

              {errorMessage && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex gap-3 items-center">
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                  <span className="text-sm font-semibold text-red-700">{errorMessage}</span>
                </div>
              )}

              <button
                onClick={handleCheckout}
                disabled={loading}
                className="w-full mt-6 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold text-lg hover:opacity-90 transition"
              >

                {loading
                  ? 'Đang xử lý...'
                  : 'Thanh toán ngay'}

              </button>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}