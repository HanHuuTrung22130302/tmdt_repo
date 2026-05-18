import React, { useState, useEffect } from 'react';
import { Check, X, Eye, Flag, Trash2, X as CloseIcon } from 'lucide-react';
import { adminService, ReportResponse } from '../../services/adminService';
import { Listing } from '../../types';
import { CONDITIONS } from '../../utils/constants';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'pending' | 'reported'>('pending');
  const [pendingListings, setPendingListings] = useState<Listing[]>([]);
  const [pendingReports, setPendingReports] = useState<ReportResponse[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [loadingListing, setLoadingListing] = useState(false);

  // Get adminId from localStorage
  const adminIdStr = localStorage.getItem('userId');
  const adminId = adminIdStr ? parseInt(adminIdStr, 10) : 1; 

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'pending') {
        const data = await adminService.getPendingListings();
        setPendingListings(data);
      } else {
        const data = await adminService.getPendingReports();
        setPendingReports(data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (listingId: string | number) => {
    try {
      await adminService.approveListing(listingId, adminId);
      alert('Tin đăng đã được duyệt!');
      setPendingListings(prev => prev.filter(l => l.id !== String(listingId) && l.id !== listingId));
    } catch (error) {
      alert('Duyệt tin thất bại!');
    }
  };

  const handleReject = async (listingId: string | number) => {
    const reason = prompt('Lý do từ chối:');
    if (reason) {
      try {
        await adminService.rejectListing(listingId, adminId, reason);
        alert('Tin đăng đã bị từ chối!');
        setPendingListings(prev => prev.filter(l => l.id !== String(listingId) && l.id !== listingId));
      } catch (error) {
        alert('Từ chối tin thất bại!');
      }
    }
  };

  const handleResolveReport = async (reportId: number) => {
    if (window.confirm('Xác nhận báo cáo đúng và GỠ BỎ tin đăng này?')) {
      try {
        await adminService.resolveReport(reportId, adminId);
        alert('Đã gỡ bài và xử lý báo cáo!');
        setPendingReports(prev => prev.filter(r => r.id !== reportId));
      } catch (error) {
        alert('Xử lý báo cáo thất bại!');
      }
    }
  };

  const handleDismissReport = async (reportId: number) => {
    if (window.confirm('Xác nhận bỏ qua báo cáo này (báo cáo sai)?')) {
      try {
        await adminService.dismissReport(reportId, adminId);
        alert('Đã bỏ qua báo cáo!');
        setPendingReports(prev => prev.filter(r => r.id !== reportId));
      } catch (error) {
        alert('Bỏ qua báo cáo thất bại!');
      }
    }
  };

  const openListingDetail = async (listingId: string | number) => {
    try {
      setLoadingListing(true);
      const detail = await adminService.getListingDetail(listingId);
      setSelectedListing(detail);
    } catch (error) {
      alert('Không thể tải chi tiết tin đăng');
    } finally {
      setLoadingListing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 relative">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản trị hệ thống</h1>
          <p className="text-gray-600">Kiểm duyệt và quản lý tin đăng</p>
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
                Chờ duyệt
              </button>
              <button
                onClick={() => setActiveTab('reported')}
                className={`px-6 py-3 font-medium border-b-2 transition-colors ${
                  activeTab === 'reported'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Tin bị báo cáo
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {loading ? (
              <div className="text-center py-12 text-gray-500">Đang tải dữ liệu...</div>
            ) : (
              <>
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
                                  src={listing.images && listing.images.length > 0 ? listing.images[0] : (listing.thumbnailUrl || 'https://placehold.co/150')}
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
                                      {conditionInfo && (
                                        <span className={`px-2 py-1 ${conditionInfo.color} text-xs rounded-full`}>
                                          {conditionInfo.label}
                                        </span>
                                      )}
                                      <span className="text-sm text-gray-600">
                                        {listing.brandName} {listing.model}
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
                                  <button
                                    onClick={() => {
                                      setSelectedListing(listing);
                                    }}
                                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                  >
                                    <Eye className="w-4 h-4" />
                                    Xem chi tiết
                                  </button>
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
                    {pendingReports.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <div className="text-6xl mb-4">🎉</div>
                        <p>Không có báo cáo nào chờ xử lý</p>
                      </div>
                    ) : (
                      pendingReports.map(report => (
                        <div key={report.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                          <div className="flex items-start gap-3 mb-3">
                            <Flag className="w-5 h-5 text-red-600 mt-0.5" />
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 mb-1">
                                {report.listingTitle} - Bị báo cáo
                              </h3>
                              <p className="text-sm text-gray-700 mb-2">
                                <strong>Lý do:</strong> {report.reason}
                              </p>
                              {report.description && (
                                <p className="text-sm text-gray-700 mb-2">
                                  <strong>Mô tả:</strong> {report.description}
                                </p>
                              )}
                              <p className="text-sm text-gray-600">
                                <strong>Người báo cáo:</strong> {report.reporterName} • {new Date(report.createdAt).toLocaleString('vi-VN')}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2 ml-8">
                            <button
                              onClick={() => handleResolveReport(report.id)}
                              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                              Xóa tin đăng
                            </button>
                            <button
                              onClick={() => handleDismissReport(report.id)}
                              className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                            >
                              Bỏ qua báo cáo
                            </button>
                            <button
                              onClick={() => openListingDetail(report.listingId)}
                              disabled={loadingListing}
                              className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                              <Eye className="w-4 h-4" />
                              Xem tin đăng
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Listing Detail Modal */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 p-4 flex items-center justify-between z-10">
              <h2 className="text-xl font-bold text-gray-900">Chi tiết tin đăng</h2>
              <button 
                onClick={() => setSelectedListing(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <CloseIcon className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left: Images */}
                <div className="space-y-4">
                  <div className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                    <img 
                      src={selectedListing.images && selectedListing.images.length > 0 ? selectedListing.images[0] : (selectedListing.thumbnailUrl || 'https://placehold.co/400')} 
                      alt="Thumbnail" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {selectedListing.images && selectedListing.images.length > 1 && (
                    <div className="grid grid-cols-4 gap-2">
                      {selectedListing.images.slice(1).map((img, idx) => (
                        <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                          <img src={img} className="w-full h-full object-cover" alt="Gallery item" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Info */}
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{selectedListing.title}</h3>
                  <div className="text-3xl font-bold text-red-600 mb-6">
                    {selectedListing.price.toLocaleString('vi-VN')} ₫
                  </div>

                  <div className="space-y-4 mb-8">
                    <div className="grid grid-cols-2 gap-y-3 text-sm">
                      <div className="text-gray-500">Thương hiệu</div>
                      <div className="font-medium text-gray-900">{selectedListing.brandName}</div>
                      
                      <div className="text-gray-500">Tình trạng</div>
                      <div className="font-medium text-gray-900">
                        {CONDITIONS.find(c => c.value === selectedListing.condition)?.label || selectedListing.condition}
                      </div>

                      <div className="text-gray-500">CPU</div>
                      <div className="font-medium text-gray-900">{selectedListing.cpu}</div>

                      <div className="text-gray-500">RAM</div>
                      <div className="font-medium text-gray-900">{selectedListing.ram}</div>

                      <div className="text-gray-500">Ổ cứng</div>
                      <div className="font-medium text-gray-900">{selectedListing.storage}</div>
                    </div>
                  </div>

                  <div className="mb-8">
                    <h4 className="font-semibold text-gray-900 mb-2">Mô tả chi tiết</h4>
                    <p className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed bg-gray-50 p-4 rounded-xl">
                      {selectedListing.description}
                    </p>
                  </div>

                  <div className="border-t border-gray-100 pt-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Thông tin người bán</h4>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-lg">
                        {selectedListing.seller?.fullName?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{selectedListing.seller?.fullName}</div>
                        <div className="text-sm text-gray-500">SĐT: {selectedListing.contactPhone}</div>
                        <div className="text-sm text-gray-500">Khu vực: {selectedListing.location}</div>
                      </div>
                    </div>
                  </div>
                  
                  {activeTab === 'pending' && (
                    <div className="flex gap-4 mt-8">
                      <button
                        onClick={() => {
                          handleApprove(selectedListing.id);
                          setSelectedListing(null);
                        }}
                        className="flex-1 bg-green-600 text-white font-medium py-3 rounded-xl hover:bg-green-700 transition-colors"
                      >
                        Duyệt tin này
                      </button>
                      <button
                        onClick={() => {
                          handleReject(selectedListing.id);
                          setSelectedListing(null);
                        }}
                        className="flex-1 bg-red-600 text-white font-medium py-3 rounded-xl hover:bg-red-700 transition-colors"
                      >
                        Từ chối tin này
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
