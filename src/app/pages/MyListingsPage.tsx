import { Link } from 'react-router';
import { Plus, Edit, Trash2, Eye, MessageSquare, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CONDITIONS } from '../../utils/constants';

export default function MyListingsPage() {
  const { user, listings } = useApp();

  const myListings = listings.filter(l => l.userId === user?.id);

  const stats = {
    total: myListings.length,
    approved: myListings.filter(l => l.status === 'approved').length,
    pending: myListings.filter(l => l.status === 'pending').length,
    sold: myListings.filter(l => l.status === 'sold').length
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Tin đăng của tôi</h1>
              <p className="text-gray-600">Quản lý các tin bán laptop của bạn</p>
            </div>
            <Link
              to="/create-listing"
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-semibold"
            >
              <Plus className="w-5 h-5" />
              Đăng tin mới
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 shadow-sm border">
              <div className="text-2xl font-bold text-gray-900 mb-1">{stats.total}</div>
              <div className="text-sm text-gray-600">Tổng tin đăng</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-green-200">
              <div className="text-2xl font-bold text-green-600 mb-1">{stats.approved}</div>
              <div className="text-sm text-gray-600">Đã duyệt</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-yellow-200">
              <div className="text-2xl font-bold text-yellow-600 mb-1">{stats.pending}</div>
              <div className="text-sm text-gray-600">Chờ duyệt</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-200">
              <div className="text-2xl font-bold text-gray-600 mb-1">{stats.sold}</div>
              <div className="text-sm text-gray-600">Đã bán</div>
            </div>
          </div>
        </div>

        {/* Listings */}
        {myListings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Bạn chưa có tin đăng nào
            </h3>
            <p className="text-gray-600 mb-6">
              Bắt đầu đăng tin để bán laptop của bạn
            </p>
            <Link
              to="/create-listing"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Đăng tin ngay
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {myListings.map(listing => {
              const conditionInfo = CONDITIONS.find(c => c.value === listing.condition);
              const statusColors = {
                approved: 'bg-green-100 text-green-800',
                pending: 'bg-yellow-100 text-yellow-800',
                rejected: 'bg-red-100 text-red-800',
                sold: 'bg-gray-100 text-gray-800'
              };

              const statusLabels = {
                approved: 'Đã duyệt',
                pending: 'Chờ duyệt',
                rejected: 'Bị từ chối',
                sold: 'Đã bán'
              };

              return (
                <div key={listing.id} className="bg-white rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4">
                    {/* Image */}
                    <div className="md:col-span-2">
                      <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={listing.images[0]}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        />
                        {listing.isBoosted && (
                          <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold rounded-full">
                            <Zap className="w-3 h-3 fill-white" />
                            VIP
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Info */}
                    <div className="md:col-span-6">
                      <Link
                        to={`/listing/${listing.id}`}
                        className="font-semibold text-gray-900 hover:text-blue-600 line-clamp-2 mb-2 block"
                      >
                        {listing.title}
                      </Link>
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className={`px-2 py-1 ${conditionInfo?.color} text-xs rounded-full`}>
                          {conditionInfo?.label}
                        </span>
                        <span className={`px-2 py-1 ${statusColors[listing.status]} text-xs rounded-full font-medium`}>
                          {statusLabels[listing.status]}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs text-gray-600">
                        <span className="px-2 py-1 bg-gray-100 rounded">{listing.cpu}</span>
                        <span className="px-2 py-1 bg-gray-100 rounded">{listing.ram}</span>
                        <span className="px-2 py-1 bg-gray-100 rounded">{listing.storage}</span>
                      </div>
                    </div>

                    {/* Stats & Price */}
                    <div className="md:col-span-2">
                      <div className="text-xl font-bold text-red-600 mb-3">
                        {listing.price.toLocaleString('vi-VN')} ₫
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Eye className="w-4 h-4" />
                          <span>{listing.viewsCount} lượt xem</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MessageSquare className="w-4 h-4" />
                          <span>3 tin nhắn</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="md:col-span-2 flex md:flex-col gap-2">
                      <Link
                        to={`/edit-listing/${listing.id}`}
                        className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        <span className="text-sm">Sửa</span>
                      </Link>
                      {!listing.isBoosted && listing.status === 'approved' && (
                        <Link
                          to="/pricing"
                          className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg hover:from-yellow-500 hover:to-orange-600 transition-all"
                        >
                          <Zap className="w-4 h-4" />
                          <span className="text-sm">Đẩy tin</span>
                        </Link>
                      )}
                      <button className="flex items-center justify-center gap-2 px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors">
                        <Trash2 className="w-4 h-4" />
                        <span className="text-sm">Xóa</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
