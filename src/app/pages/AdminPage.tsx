
import { Check, X, Eye, Flag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CONDITIONS } from '../../utils/constants';

import React, { useState } from 'react';

export default function AdminPage() {
  const { listings } = useApp();
  const [activeTab, setActiveTab] = useState<'pending' | 'reported'>('pending');

  const pendingListings = listings.filter(l => l.status === 'pending');
  const reportedListings = listings.filter(l => l.id === '8'); // Mock reported

  const handleApprove = (listingId: string) => {
    console.log('Approving listing:', listingId);
    alert('Tin đăng đã được duyệt!');
  };

  const handleReject = (listingId: string) => {
    const reason = prompt('Lý do từ chối:');
    if (reason) {
      console.log('Rejecting listing:', listingId, reason);
      alert('Tin đăng đã bị từ chối!');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản trị hệ thống</h1>
          <p className="text-gray-600">Kiểm duyệt và quản lý tin đăng</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg p-4 shadow-sm">
            <div className="text-2xl font-bold text-gray-900 mb-1">{listings.length}</div>
            <div className="text-sm text-gray-600">Tổng tin đăng</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-yellow-200">
            <div className="text-2xl font-bold text-yellow-600 mb-1">{pendingListings.length}</div>
            <div className="text-sm text-gray-600">Chờ duyệt</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-green-200">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {listings.filter(l => l.status === 'approved').length}
            </div>
            <div className="text-sm text-gray-600">Đã duyệt</div>
          </div>
          <div className="bg-white rounded-lg p-4 shadow-sm border border-red-200">
            <div className="text-2xl font-bold text-red-600 mb-1">1</div>
            <div className="text-sm text-gray-600">Tin bị báo cáo</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b">
            <div className="flex">
              <button
                onClick={() => setActiveTab('pending')}
                className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                  activeTab === 'pending'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Chờ duyệt ({pendingListings.length})
              </button>
              <button
                onClick={() => setActiveTab('reported')}
                className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                  activeTab === 'reported'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Tin bị báo cáo (1)
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {activeTab === 'pending' && (
              <div className="space-y-4">
                {pendingListings.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-6xl mb-4">✅</div>
                    <p>Không có tin đăng nào chờ duyệt</p>
                  </div>
                ) : (
                  pendingListings.map(listing => {
                    const conditionInfo = CONDITIONS.find(c => c.value === listing.condition);

                    return (
                      <div key={listing.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex gap-4">
                          {/* Image */}
                          <div className="w-32 h-32 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                            <img
                              src={listing.images[0]}
                              alt={listing.title}
                              className="w-full h-full object-cover"
                            />
                          </div>

                          {/* Info */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <h3 className="font-semibold text-gray-900 mb-1">{listing.title}</h3>
                                <div className="flex items-center gap-2 mb-2">
                                  <span className={`px-2 py-1 ${conditionInfo?.color} text-xs rounded-full`}>
                                    {conditionInfo?.label}
                                  </span>
                                  <span className="text-sm text-gray-600">
                                    {listing.brand} {listing.model}
                                  </span>
                                </div>
                              </div>
                              <div className="text-xl font-bold text-red-600">
                                {listing.price.toLocaleString('vi-VN')} ₫
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2 mb-3 text-xs">
                              <span className="px-2 py-1 bg-gray-100 rounded">{listing.cpu}</span>
                              <span className="px-2 py-1 bg-gray-100 rounded">{listing.ram}</span>
                              <span className="px-2 py-1 bg-gray-100 rounded">{listing.storage}</span>
                            </div>

                            <p className="text-sm text-gray-700 line-clamp-2 mb-3">
                              {listing.description}
                            </p>

                            <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                              <img
                                src={listing.seller?.avatar}
                                alt={listing.seller?.fullName}
                                className="w-6 h-6 rounded-full"
                              />
                              <span>{listing.seller?.fullName}</span>
                              <span>•</span>
                              <span>{listing.location}</span>
                              <span>•</span>
                              <span>{listing.contactPhone}</span>
                            </div>

                            <div className="flex gap-2">
                              <button
                                onClick={() => handleApprove(listing.id)}
                                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                              >
                                <Check className="w-4 h-4" />
                                Duyệt
                              </button>
                              <button
                                onClick={() => handleReject(listing.id)}
                                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                              >
                                <X className="w-4 h-4" />
                                Từ chối
                              </button>
                              <a
                                href={`/listing/${listing.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                                Xem chi tiết
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'reported' && (
              <div className="space-y-4">
                <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                  <div className="flex items-start gap-3 mb-3">
                    <Flag className="w-5 h-5 text-red-600 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        Razer Blade 15 - Bị báo cáo là tin giả
                      </h3>
                      <p className="text-sm text-gray-700 mb-2">
                        <strong>Lý do:</strong> Giá quá rẻ so với thị trường, nghi vấn lừa đảo
                      </p>
                      <p className="text-sm text-gray-600">
                        <strong>Người báo cáo:</strong> Phạm Thị Lan • 10 phút trước
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-8">
                    <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                      Xóa tin đăng
                    </button>
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                      Bỏ qua báo cáo
                    </button>
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                      Xem tin đăng
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
