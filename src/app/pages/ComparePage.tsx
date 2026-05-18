import { Link } from 'react-router';
import { X, ArrowLeft, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import React from 'react';

export default function ComparePage() {
  const { listings, compareIds, removeFromCompare, clearCompare } = useApp();

  const compareListings = listings.filter(l => compareIds.includes(l.id));

  if (compareListings.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚖️</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Chưa có sản phẩm để so sánh
          </h2>
          <p className="text-gray-600 mb-6">
            Thêm sản phẩm vào danh sách so sánh từ trang chủ
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Quay lại trang chủ
          </Link>
        </div>
      </div>
    );
  }

  const specs = [
    { key: 'price', label: 'Giá', format: (val: number) => `${val.toLocaleString('vi-VN')} ₫` },
    { key: 'brand', label: 'Hãng' },
    { key: 'model', label: 'Model' },
    { key: 'condition', label: 'Tình trạng' },
    { key: 'cpu', label: 'CPU' },
    { key: 'ram', label: 'RAM' },
    { key: 'storage', label: 'Ổ cứng' },
    { key: 'gpu', label: 'GPU' },
    { key: 'screen', label: 'Màn hình' },
    { key: 'location', label: 'Địa điểm' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4">
            <ArrowLeft className="w-5 h-5" />
            Quay lại trang chủ
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">So sánh sản phẩm</h1>
              <p className="text-gray-600">
                Đang so sánh {compareListings.length} sản phẩm
              </p>
            </div>
            {compareListings.length > 0 && (
              <button
                onClick={clearCompare}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                Xóa tất cả
              </button>
            )}
          </div>
        </div>

        {/* Comparison Table */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="sticky left-0 bg-gray-50 p-4 text-left font-semibold text-gray-900 w-48">
                    Thông số
                  </th>
                  {compareListings.map((listing) => (
                    <th key={listing.id} className="p-4 bg-gray-50 min-w-[280px]">
                      <div className="relative">
                        <button
                          onClick={() => removeFromCompare(listing.id)}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <Link to={`/listing/${listing.id}`}>
                          <img
                            src={listing.images[0]}
                            alt={listing.title}
                            className="w-full h-40 object-cover rounded-lg mb-3 hover:opacity-90 transition-opacity"
                          />
                          <h3 className="font-semibold text-gray-900 line-clamp-2 text-left hover:text-blue-600 transition-colors">
                            {listing.title}
                          </h3>
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {specs.map((spec, index) => {
                  const values = compareListings.map(l => (l as any)[spec.key]);
                  const allSame = values.every(v => v === values[0]);

                  return (
                    <tr key={spec.key} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      <td className="sticky left-0 p-4 font-medium text-gray-900 bg-inherit border-r">
                        {spec.label}
                      </td>
                      {compareListings.map((listing) => {
                        const value = (listing as any)[spec.key];
                        const displayValue = spec.format ? spec.format(value) : value || '-';

                        // Highlight best value for numeric fields
                        let isHighlight = false;
                        if (spec.key === 'price') {
                          isHighlight = listing.price === Math.min(...compareListings.map(l => l.price));
                        }

                        return (
                          <td
                            key={listing.id}
                            className={`p-4 ${
                              !allSame && isHighlight
                                ? 'bg-green-50 font-semibold text-green-700'
                                : ''
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {!allSame && isHighlight && (
                                <Check className="w-4 h-4 text-green-600" />
                              )}
                              <span>{displayValue}</span>
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}

                {/* Actions Row */}
                <tr className="border-t bg-gray-50">
                  <td className="sticky left-0 p-4 font-medium text-gray-900 bg-gray-50 border-r">
                    Hành động
                  </td>
                  {compareListings.map((listing) => (
                    <td key={listing.id} className="p-4">
                      <Link
                        to={`/listing/${listing.id}`}
                        className="block w-full px-4 py-2 bg-blue-600 text-white text-center rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Xem chi tiết
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Add More */}
        {compareListings.length < 4 && (
          <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-lg text-center">
            <p className="text-gray-700 mb-4">
              Bạn có thể so sánh tối đa 4 sản phẩm. Còn {4 - compareListings.length} vị trí trống.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Thêm sản phẩm khác
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
