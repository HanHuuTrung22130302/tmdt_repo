import React, { useState, useEffect } from 'react';
import { Check, X, Eye, Flag, Trash2, X as CloseIcon, LayoutDashboard, Users, FileText, AlertTriangle, Search, Ban, Unlock, LogOut, Ticket, Edit, List, DollarSign, ShoppingBag } from 'lucide-react';
import { adminService, ReportResponse, Voucher } from '../../services/adminService';
import { Listing, User, Order } from '../../types';
import { CONDITIONS } from '../../utils/constants';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import AdminOrdersTab from '../components/admin/AdminOrdersTab';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../components/ui/pagination';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'all_listings' | 'pending' | 'reported' | 'vouchers' | 'wallet' | 'orders'>('dashboard');
  const [allListings, setAllListings] = useState<Listing[]>([]);
  const [pendingListings, setPendingListings] = useState<Listing[]>([]);
  const [pendingReports, setPendingReports] = useState<ReportResponse[]>([]);
  const [pendingWalletTxs, setPendingWalletTxs] = useState<any[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Page and Pagination states (20 items per page limit)
  const [usersPage, setUsersPage] = useState(0);
  const [usersTotalPages, setUsersTotalPages] = useState(0);

  const [allListingsPage, setAllListingsPage] = useState(0);
  const [allListingsTotalPages, setAllListingsTotalPages] = useState(0);

  const [pendingPage, setPendingPage] = useState(0);
  const [pendingTotalPages, setPendingTotalPages] = useState(0);

  const [reportedPage, setReportedPage] = useState(0);
  const [reportedTotalPages, setReportedTotalPages] = useState(0);

  const [ordersPage, setOrdersPage] = useState(0);
  const [ordersTotalPages, setOrdersTotalPages] = useState(0);
  const [ordersTotalElements, setOrdersTotalElements] = useState(0);
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');

  // Voucher Modal State
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [voucherForm, setVoucherForm] = useState<Partial<Voucher>>({
    code: '',
    description: '',
    voucherType: 'SHIPPING',
    discountType: 'PERCENTAGE',
    discountValue: 0,
    maxDiscountAmount: 0,
    minOrderAmount: 0,
    startDate: '',
    endDate: '',
    usageLimit: 0,
    active: true
  });

  // Modal State
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [loadingListing, setLoadingListing] = useState(false);

  // Reject Modal State
  const [rejectListingId, setRejectListingId] = useState<string | number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);

  // Get adminId from localStorage
  const adminIdStr = localStorage.getItem('userId');
  const adminId = adminIdStr ? parseInt(adminIdStr, 10) : 1;

  useEffect(() => {
    fetchData();
  }, [activeTab, usersPage, allListingsPage, pendingPage, reportedPage, ordersPage, orderStatusFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'dashboard') {
        const data = await adminService.getStats();
        setStats(data);
      } else if (activeTab === 'users') {
        const data = await adminService.getUsers(usersPage, 20);
        setUsers(data.content || []);
        setUsersTotalPages(data.totalPages || 0);
      } else if (activeTab === 'all_listings') {
        const data = await adminService.getAllListings(allListingsPage, 20);
        setAllListings(data.content || []);
        setAllListingsTotalPages(data.totalPages || 0);
      } else if (activeTab === 'pending') {
        const data = await adminService.getPendingListings(pendingPage, 20);
        setPendingListings(data.content || []);
        setPendingTotalPages(data.totalPages || 0);
      } else if (activeTab === 'reported') {
        const data = await adminService.getPendingReports(reportedPage, 20);
        setPendingReports(data.content || []);
        setReportedTotalPages(data.totalPages || 0);
      } else if (activeTab === 'vouchers') {
        const data = await adminService.getVouchers();
        setVouchers(data);
      } else if (activeTab === 'wallet') {
        const data = await adminService.getPendingWalletTransactions();
        setPendingWalletTxs(data);
      } else if (activeTab === 'orders') {
        const data = await adminService.getOrders(ordersPage, 20, orderStatusFilter);
        setOrders(data.content || []);
        setOrdersTotalPages(data.totalPages || 0);
        setOrdersTotalElements(data.totalElements || 0);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Có lỗi xảy ra khi tải dữ liệu');
    } finally {
      setLoading(false);
    }
  };

  const renderPagination = (currentPage: number, totalPages: number, onPageChange: (p: number) => void) => {
    if (totalPages < 1) return null;
    
    const pages = [];
    const delta = 2;
    const left = Math.max(0, currentPage - delta);
    const right = Math.min(totalPages - 1, currentPage + delta);
    for (let i = left; i <= right; i++) {
      pages.push(i);
    }
    
    return (
      <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <Pagination>
          <PaginationPrevious
            onClick={() => currentPage > 0 && onPageChange(currentPage - 1)}
            className={`disabled:opacity-50 ${currentPage === 0 ? 'pointer-events-none opacity-50' : ''}`}
            aria-disabled={currentPage === 0}
          />
          <PaginationContent>
            {pages.map((p) => (
              <PaginationItem key={p}>
                <PaginationLink
                  onClick={() => onPageChange(p)}
                  isActive={p === currentPage}
                >
                  {p + 1}
                </PaginationLink>
              </PaginationItem>
            ))}
          </PaginationContent>
          <PaginationNext
            onClick={() => currentPage < totalPages - 1 && onPageChange(currentPage + 1)}
            className={`disabled:opacity-50 ${currentPage === totalPages - 1 ? 'pointer-events-none opacity-50' : ''}`}
            aria-disabled={currentPage === totalPages - 1}
          />
        </Pagination>
      </div>
    );
  };

  const handleApprove = async (listingId: string | number) => {
    try {
      await adminService.approveListing(listingId, adminId);
      toast.success('Tin đăng đã được duyệt!');
      setPendingListings(prev => prev.filter(l => l.id !== String(listingId) && l.id !== listingId));
      if (activeTab === 'all_listings') fetchData();
    } catch (error) {
      toast.error('Duyệt tin thất bại!');
    }
  };

  const startReject = (listingId: string | number) => {
    setRejectListingId(listingId);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const submitReject = async () => {
    if (!rejectListingId) return;
    if (!rejectReason.trim()) {
      toast.warning('Vui lòng nhập lý do từ chối!');
      return;
    }

    try {
      await adminService.rejectListing(rejectListingId, adminId, rejectReason);
      toast.success('Tin đăng đã bị từ chối!');
      setPendingListings(prev => prev.filter(l => l.id !== String(rejectListingId) && l.id !== rejectListingId));
      if (activeTab === 'all_listings') fetchData();
      setShowRejectModal(false);
    } catch (error) {
      toast.error('Từ chối tin thất bại!');
    }
  };

  const handleResolveReport = async (reportId: number) => {
    if (window.confirm('Xác nhận báo cáo đúng và GỠ BỎ tin đăng này?')) {
      try {
        await adminService.resolveReport(reportId, adminId);
        toast.success('Đã gỡ bài và xử lý báo cáo!');
        setPendingReports(prev => prev.filter(r => r.id !== reportId));
      } catch (error) {
        toast.error('Xử lý báo cáo thất bại!');
      }
    }
  };

  const handleWarnUser = async (reportId: number) => {
    if (window.confirm('Giữ nguyên bài viết nhưng gửi Cảnh cáo đến người dùng?')) {
      try {
        await adminService.warnUser(reportId, adminId);
        toast.success('Đã gửi cảnh cáo thành công!');
        setPendingReports(prev => prev.filter(r => r.id !== reportId));
      } catch (error) {
        toast.error('Gửi cảnh cáo thất bại!');
      }
    }
  };

  const handleDismissReport = async (reportId: number) => {
    if (window.confirm('Xác nhận bỏ qua báo cáo này (báo cáo sai)?')) {
      try {
        await adminService.dismissReport(reportId, adminId);
        toast.success('Đã bỏ qua báo cáo!');
        setPendingReports(prev => prev.filter(r => r.id !== reportId));
      } catch (error) {
        toast.error('Bỏ qua báo cáo thất bại!');
      }
    }
  };

  const handleBanUser = async (userId: number) => {
    if (window.confirm('Bạn có chắc chắn muốn khóa tài khoản này?')) {
      try {
        await adminService.banUser(userId);
        toast.success('Đã khóa tài khoản!');
        fetchData(); // Refresh list
      } catch (error) {
        toast.error('Khóa tài khoản thất bại!');
      }
    }
  };

  const handleUnbanUser = async (userId: number) => {
    if (window.confirm('Bạn có chắc chắn muốn mở khóa tài khoản này?')) {
      try {
        await adminService.unbanUser(userId);
        toast.success('Đã mở khóa tài khoản!');
        fetchData(); // Refresh list
      } catch (error) {
        toast.error('Mở khóa tài khoản thất bại!');
      }
    }
  };

  const openListingDetail = async (listingId: string | number) => {
    try {
      setLoadingListing(true);
      const detail = await adminService.getListingDetail(listingId);
      setSelectedListing(detail);
    } catch (error) {
      toast.error('Không thể tải chi tiết tin đăng');
    } finally {
      setLoadingListing(false);
    }
  };

  const handleOpenVoucherModal = (voucher?: Voucher) => {
    if (voucher) {
      setEditingVoucher(voucher);
      setVoucherForm({ ...voucher });
    } else {
      setEditingVoucher(null);
      setVoucherForm({
        code: '',
        description: '',
        voucherType: 'SHIPPING',
        discountType: 'PERCENTAGE',
        discountValue: 0,
        maxDiscountAmount: 0,
        minOrderAmount: 0,
        startDate: '',
        endDate: '',
        usageLimit: 0,
        active: true
      });
    }
    setShowVoucherModal(true);
  };

  const handleSaveVoucher = async () => {
    try {
      if (editingVoucher && editingVoucher.id) {
        await adminService.updateVoucher(editingVoucher.id, voucherForm as Voucher);
        toast.success('Cập nhật mã giảm giá thành công!');
      } else {
        await adminService.createVoucher(voucherForm as Voucher);
        toast.success('Thêm mã giảm giá thành công!');
      }
      setShowVoucherModal(false);
      fetchData();
    } catch (error) {
      toast.error('Lưu mã giảm giá thất bại!');
    }
  };

  const handleDeleteVoucher = async (id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xoá mã giảm giá này?')) {
      try {
        await adminService.deleteVoucher(id);
        toast.success('Xoá thành công!');
        fetchData();
      } catch (error) {
        toast.error('Xoá thất bại!');
      }
    }
  };

  const switchTab = (tab: typeof activeTab) => {
    setActiveTab(tab);
    setUsersPage(0);
    setAllListingsPage(0);
    setPendingPage(0);
    setReportedPage(0);
    setOrdersPage(0);
    setOrderStatusFilter('ALL');
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Sidebar - Sử dụng gradient Xanh - Tím từ trang Profile */}
      <div className="w-64 bg-gradient-to-b from-blue-600 via-indigo-600 to-purple-700 text-white flex flex-col shadow-xl flex-shrink-0 h-full">
        <div className="p-6 border-b border-white/10">
          <h1 className="text-2xl font-bold tracking-wider">Admin<span className="font-light">Panel</span></h1>
          <p className="text-blue-200 text-xs mt-1">C2C Marketplace</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => switchTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'dashboard' ? 'bg-white/20 font-semibold shadow-inner' : 'hover:bg-white/10 text-blue-100'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Tổng quan
          </button>
          
          <button
            onClick={() => switchTab('users')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'users' ? 'bg-white/20 font-semibold shadow-inner' : 'hover:bg-white/10 text-blue-100'
            }`}
          >
            <Users className="w-5 h-5" />
            Người dùng
          </button>

          <button
            onClick={() => switchTab('all_listings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'all_listings' ? 'bg-white/20 font-semibold shadow-inner' : 'hover:bg-white/10 text-blue-100'
            }`}
          >
            <List className="w-5 h-5" />
            Danh sách bài đăng
          </button>

          <button
            onClick={() => switchTab('pending')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'pending' ? 'bg-white/20 font-semibold shadow-inner' : 'hover:bg-white/10 text-blue-100'
            }`}
          >
            <FileText className="w-5 h-5" />
            Duyệt tin đăng
          </button>

          <button
            onClick={() => switchTab('wallet')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'wallet' ? 'bg-white/20 font-semibold shadow-inner' : 'hover:bg-white/10 text-blue-100'
            }`}
          >
            <DollarSign className="w-5 h-5" />
            Duyệt Tiền Bán Hàng
          </button>

          <button
            onClick={() => switchTab('reported')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'reported' ? 'bg-white/20 font-semibold shadow-inner' : 'hover:bg-white/10 text-blue-100'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
            Khiếu nại
          </button>
          
          <button
            onClick={() => switchTab('vouchers')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'vouchers' ? 'bg-white/20 font-semibold shadow-inner' : 'hover:bg-white/10 text-blue-100'
            }`}
          >
            <Ticket className="w-5 h-5" />
            Mã giảm giá
          </button>

          <button
            onClick={() => switchTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeTab === 'orders' ? 'bg-white/20 font-semibold shadow-inner' : 'hover:bg-white/10 text-blue-100'
            }`}
          >
            <ShoppingBag className="w-5 h-5" />
            Quản lý đơn hàng
          </button>
        </nav>

        <div className="p-4 border-t border-white/10">
          <button onClick={() => navigate('/')} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/10 text-blue-100 transition-all">
            <LogOut className="w-5 h-5" />
            Về trang chủ
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center px-8 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-800">
            {activeTab === 'dashboard' && 'Tổng quan hệ thống'}
            {activeTab === 'users' && 'Quản lý người dùng'}
            {activeTab === 'all_listings' && 'Danh sách toàn bộ bài đăng'}
            {activeTab === 'pending' && 'Kiểm duyệt tin đăng'}
            {activeTab === 'reported' && 'Xử lý khiếu nại'}
            {activeTab === 'vouchers' && 'Quản lý mã giảm giá'}
            {activeTab === 'orders' && 'Quản lý giao dịch & Hub kiểm duyệt'}
          </h2>
        </header>

        {/* Content Body */}
        <main className={`flex-1 p-8 ${activeTab === 'orders' ? 'overflow-hidden flex flex-col' : 'overflow-y-auto'}`}>
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className={`w-full mx-auto ${activeTab === 'orders' ? 'max-w-none flex-1 flex flex-col min-h-0' : 'max-w-7xl space-y-6'}`}>
              
              {/* DASHBOARD VIEW */}
              {activeTab === 'dashboard' && stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center">
                      <Users className="w-7 h-7 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Tổng người dùng</p>
                      <h3 className="text-3xl font-bold text-gray-900">{stats.totalUsers || 0}</h3>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center">
                      <Check className="w-7 h-7 text-green-600" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Tin đang hoạt động</p>
                      <h3 className="text-3xl font-bold text-gray-900">{stats.activeListings || 0}</h3>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center">
                      <FileText className="w-7 h-7 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Tin chờ duyệt</p>
                      <h3 className="text-3xl font-bold text-gray-900">{stats.pendingListings || 0}</h3>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center">
                      <AlertTriangle className="w-7 h-7 text-red-600" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm font-medium">Khiếu nại chờ xử lý</p>
                      <h3 className="text-3xl font-bold text-gray-900">{stats.pendingReports || 0}</h3>
                    </div>
                  </div>
                </div>
              )}

              {/* USERS VIEW */}
              {activeTab === 'users' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-semibold text-gray-800">Danh sách tài khoản</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200">
                          <th className="p-4 font-medium">ID</th>
                          <th className="p-4 font-medium">Tên hiển thị</th>
                          <th className="p-4 font-medium">Email / SĐT</th>
                          <th className="p-4 font-medium">Trạng thái</th>
                          <th className="p-4 font-medium">Hành động</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(u => (
                          <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="p-4 text-gray-600">#{u.id}</td>
                            <td className="p-4 font-medium text-gray-900">{u.fullName}</td>
                            <td className="p-4 text-gray-600">
                              <div>{u.email}</div>
                              <div className="text-xs text-gray-400">{u.phone || 'Chưa có SĐT'}</div>
                            </td>
                            <td className="p-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${u.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {u.active ? 'Hoạt động' : 'Đã khóa'}
                              </span>
                            </td>
                            <td className="p-4">
                              {u.active ? (
                                <button onClick={() => handleBanUser(u.id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors text-sm font-medium">
                                  <Ban className="w-4 h-4" /> Khóa
                                </button>
                              ) : (
                                <button onClick={() => handleUnbanUser(u.id)} className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-600 rounded hover:bg-green-100 transition-colors text-sm font-medium">
                                  <Unlock className="w-4 h-4" /> Mở khóa
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {renderPagination(usersPage, usersTotalPages, setUsersPage)}
                </div>
              )}

              {/* ALL LISTINGS VIEW */}
              {activeTab === 'all_listings' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-semibold text-gray-800">Tất cả bài đăng</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200">
                          <th className="p-4 font-medium">Tiêu đề</th>
                          <th className="p-4 font-medium">Người bán</th>
                          <th className="p-4 font-medium">Giá (VNĐ)</th>
                          <th className="p-4 font-medium">Trạng thái</th>
                          <th className="p-4 font-medium text-center">Hành động</th>
                        </tr>
                      </thead>
                      <tbody>
                        {allListings.map(listing => (
                          <tr key={listing.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                                  <img src={listing.images && listing.images.length > 0 ? listing.images[0] : (listing.thumbnailUrl || 'https://placehold.co/50')} alt={listing.title} className="w-full h-full object-cover" />
                                </div>
                                <div>
                                  <div className="font-medium text-gray-900 line-clamp-1">{listing.title}</div>
                                  <div className="text-xs text-gray-500">{listing.brandName}</div>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-gray-600">{listing.seller?.fullName || 'N/A'}</td>
                            <td className="p-4 font-medium text-red-600">{listing.price.toLocaleString('vi-VN')} ₫</td>
                            <td className="p-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                listing.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                                listing.status === 'PENDING_APPROVAL' ? 'bg-orange-100 text-orange-700' :
                                listing.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {listing.status === 'APPROVED' ? 'Đã duyệt' : 
                                 listing.status === 'PENDING_APPROVAL' ? 'Chờ duyệt' : 
                                 listing.status === 'REJECTED' ? 'Từ chối' : 
                                 listing.status}
                              </span>
                            </td>
                            <td className="p-4 flex items-center justify-center gap-2">
                              <button onClick={() => openListingDetail(listing.id)} className="p-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors" title="Xem chi tiết">
                                <Eye className="w-4 h-4" />
                              </button>
                              {listing.status === 'APPROVED' && (
                                <button onClick={() => startReject(listing.id)} className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors" title="Từ chối/Gỡ tin">
                                  <X className="w-4 h-4" />
                                </button>
                              )}
                              {listing.status === 'PENDING_APPROVAL' && (
                                <button onClick={() => handleApprove(listing.id)} className="p-2 bg-green-50 text-green-600 rounded hover:bg-green-100 transition-colors" title="Duyệt">
                                  <Check className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {renderPagination(allListingsPage, allListingsTotalPages, setAllListingsPage)}
                </div>
              )}

              {/* LISTINGS PENDING VIEW (Old code refactored) */}
              {activeTab === 'pending' && (
                <div className="space-y-4">
                  {pendingListings.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                      <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check className="w-10 h-10 text-green-500" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">Đã duyệt hết tin!</h3>
                      <p className="text-gray-500">Không có tin đăng nào đang chờ duyệt lúc này.</p>
                    </div>
                  ) : (
                    pendingListings.map(listing => {
                      const conditionInfo = CONDITIONS.find(c => c.value === listing.condition);
                      return (
                        <div key={listing.id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex gap-6">
                            <div className="w-40 h-40 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                              <img src={listing.images && listing.images.length > 0 ? listing.images[0] : (listing.thumbnailUrl || 'https://placehold.co/150')} alt={listing.title} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start justify-between mb-2">
                                <div>
                                  <h3 className="text-lg font-bold text-gray-900 mb-1 flex items-center flex-wrap gap-2">
                                    {listing.title}
                                    {listing.isSuspiciousAi && (
                                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-red-50 text-red-700 text-xs rounded-full font-semibold border border-red-200 animate-pulse">
                                        <AlertTriangle className="w-3.5 h-3.5 text-red-600" /> AI Cảnh báo ({(listing.aiSuspicionScore ? listing.aiSuspicionScore * 100 : 0).toFixed(0)}%)
                                      </span>
                                    )}
                                  </h3>
                                  <div className="flex items-center gap-2 mb-3">
                                    {conditionInfo && <span className={`px-3 py-1 ${conditionInfo.color} text-xs rounded-full font-medium`}>{conditionInfo.label}</span>}
                                    <span className="text-sm text-gray-500">{listing.brandName} • {listing.model}</span>
                                  </div>
                                </div>
                                <div className="text-2xl font-bold text-red-600">{listing.price.toLocaleString('vi-VN')} ₫</div>
                              </div>
                              <p className="text-sm text-gray-600 line-clamp-2 mb-4 bg-gray-50 p-3 rounded-lg border border-gray-100">{listing.description}</p>
                              
                              <div className="flex gap-3">
                                <button onClick={() => handleApprove(listing.id)} className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium">
                                  <Check className="w-5 h-5" /> Duyệt tin
                                </button>
                                <button onClick={() => startReject(listing.id)} className="flex items-center gap-2 px-5 py-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors font-medium">
                                  <X className="w-5 h-5" /> Từ chối
                                </button>
                                <button onClick={() => openListingDetail(listing.id)} className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium ml-auto">
                                  <Eye className="w-5 h-5" /> Xem chi tiết
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  {renderPagination(pendingPage, pendingTotalPages, setPendingPage)}
                </div>
              )}

              {/* REPORTED VIEW */}
              {activeTab === 'reported' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {pendingReports.length === 0 ? (
                      <div className="col-span-full bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
                        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                          <span className="text-4xl">🎉</span>
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Hệ thống an toàn!</h3>
                        <p className="text-gray-500">Không có báo cáo nào đang chờ xử lý.</p>
                      </div>
                    ) : (
                      pendingReports.map(report => (
                        <div key={report.id} className="bg-white border border-red-100 rounded-2xl p-6 shadow-sm relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                          <div className="flex items-start gap-4 mb-4">
                            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
                              <Flag className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                              <h3 className="font-bold text-gray-900 leading-tight">Tin: {report.listingTitle}</h3>
                              <p className="text-sm text-gray-500 mt-1">Người báo cáo: <span className="font-medium text-gray-700">{report.reporterName}</span> • {new Date(report.createdAt).toLocaleDateString('vi-VN')}</p>
                            </div>
                          </div>
                          
                          <div className="bg-red-50 rounded-xl p-4 mb-6 border border-red-100">
                            <p className="text-sm font-semibold text-red-800 mb-1">Lý do: {report.reason}</p>
                            {report.description && <p className="text-sm text-red-600/80 mt-2 italic">"{report.description}"</p>}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => handleResolveReport(report.id)} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium">
                              <Trash2 className="w-4 h-4" /> Gỡ tin
                            </button>
                            <button onClick={() => handleWarnUser(report.id)} className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium">
                              <AlertTriangle className="w-4 h-4" /> Cảnh cáo
                            </button>
                            <button onClick={() => handleDismissReport(report.id)} className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
                              Bỏ qua sai phạm
                            </button>
                            <button onClick={() => openListingDetail(report.listingId)} disabled={loadingListing} className="flex items-center gap-2 px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium ml-auto">
                              <Eye className="w-4 h-4" /> Xem tin
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  {renderPagination(reportedPage, reportedTotalPages, setReportedPage)}
                </div>
              )}

              {/* VOUCHERS VIEW */}
              {activeTab === 'vouchers' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-semibold text-gray-800">Danh sách Mã giảm giá</h3>
                    <button onClick={() => handleOpenVoucherModal()} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                      + Thêm mã mới
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200">
                          <th className="p-4 font-medium">Mã code</th>
                          <th className="p-4 font-medium">Mô tả</th>
                          <th className="p-4 font-medium">Giảm giá</th>
                          <th className="p-4 font-medium">Loại</th>
                          <th className="p-4 font-medium">Trạng thái</th>
                          <th className="p-4 font-medium">Hành động</th>
                        </tr>
                      </thead>
                      <tbody>
                        {vouchers.map(v => (
                          <tr key={v.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="p-4 font-bold text-gray-900">{v.code}</td>
                            <td className="p-4 text-gray-600">{v.description}</td>
                            <td className="p-4 text-gray-600">
                              {v.discountType === 'PERCENTAGE' ? `${v.discountValue}%` : `${v.discountValue.toLocaleString()} ₫`}
                            </td>
                            <td className="p-4 text-gray-600">
                              {v.voucherType === 'SHIPPING' ? 'Vận chuyển' : 'Sản phẩm'}
                            </td>
                            <td className="p-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${v.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {v.active ? 'Hoạt động' : 'Tạm dừng'}
                              </span>
                            </td>
                            <td className="p-4 flex items-center gap-2">
                              <button onClick={() => handleOpenVoucherModal(v)} className="p-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleDeleteVoucher(v.id!)} className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* WALLET TRANSACTIONS VIEW */}
              {activeTab === 'wallet' && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <h3 className="font-semibold text-gray-800">Giao dịch Ví chờ duyệt</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50 text-gray-500 text-sm border-b border-gray-200">
                          <th className="p-4 font-medium">ID</th>
                          <th className="p-4 font-medium">Người dùng</th>
                          <th className="p-4 font-medium">Loại</th>
                          <th className="p-4 font-medium">Số tiền</th>
                          <th className="p-4 font-medium">Mô tả</th>
                          <th className="p-4 font-medium">Ngày tạo</th>
                          <th className="p-4 font-medium">Hành động</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingWalletTxs.map(tx => (
                          <tr key={tx.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="p-4 font-bold text-gray-900">#{tx.id}</td>
                            <td className="p-4 text-gray-600 font-medium">{tx.user?.fullName || tx.user?.email || 'N/A'}</td>
                            <td className="p-4">
                              <span className={`px-2 py-1 rounded text-xs font-bold ${tx.type === '+' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {tx.type === '+' ? 'Cộng tiền' : 'Trừ tiền'}
                              </span>
                            </td>
                            <td className="p-4 font-bold text-gray-900">{tx.amount.toLocaleString('vi-VN')} ₫</td>
                            <td className="p-4 text-gray-600 max-w-xs truncate">{tx.description}</td>
                            <td className="p-4 text-gray-500 text-sm">{new Date(tx.createdAt).toLocaleString('vi-VN')}</td>
                            <td className="p-4 flex flex-wrap gap-2">
                              <button 
                                onClick={async () => {
                                  if (window.confirm('Xác nhận DUYỆT giao dịch này?')) {
                                    try {
                                      await adminService.approveWalletTransaction(tx.id);
                                      toast.success('Duyệt thành công!');
                                      fetchData();
                                    } catch (e) { toast.error('Duyệt thất bại!'); }
                                  }
                                }} 
                                className="px-3 py-1 bg-green-50 text-green-600 hover:bg-green-100 font-medium rounded transition-colors text-sm">
                                Duyệt
                              </button>
                              <button 
                                onClick={async () => {
                                  if (window.confirm('Xác nhận TỪ CHỐI giao dịch này?')) {
                                    try {
                                      await adminService.rejectWalletTransaction(tx.id);
                                      toast.success('Từ chối thành công!');
                                      fetchData();
                                    } catch (e) { toast.error('Từ chối thất bại!'); }
                                  }
                                }} 
                                className="px-3 py-1 bg-red-50 text-red-600 hover:bg-red-100 font-medium rounded transition-colors text-sm">
                                Từ chối
                              </button>
                            </td>
                          </tr>
                        ))}
                        {pendingWalletTxs.length === 0 && (
                          <tr>
                            <td colSpan={7} className="p-8 text-center text-gray-500">
                              Không có giao dịch nào đang chờ duyệt
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ORDERS VERIFICATION FLOW VIEW */}
              {activeTab === 'orders' && (
                <AdminOrdersTab
                  orders={orders}
                  ordersPage={ordersPage}
                  setOrdersPage={setOrdersPage}
                  totalPages={ordersTotalPages}
                  totalElements={ordersTotalElements}
                  orderStatusFilter={orderStatusFilter}
                  setOrderStatusFilter={setOrderStatusFilter}
                  fetchData={fetchData}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Listing Detail Modal - Giữ nguyên layout cũ nhưng bo góc tròn hơn */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-100 p-6 flex items-center justify-between z-10">
              <h2 className="text-2xl font-bold text-gray-900">Chi tiết tin đăng</h2>
              <button onClick={() => setSelectedListing(null)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <CloseIcon className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-4">
                  <div className="aspect-square rounded-2xl overflow-hidden bg-gray-100 border border-gray-200">
                    <img src={selectedListing.images && selectedListing.images.length > 0 ? selectedListing.images[0] : (selectedListing.thumbnailUrl || 'https://placehold.co/400')} alt="Thumbnail" className="w-full h-full object-cover" />
                  </div>
                  {selectedListing.images && selectedListing.images.length > 1 && (
                    <div className="grid grid-cols-4 gap-3">
                      {selectedListing.images.slice(1).map((img, idx) => (
                        <div key={idx} className="aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                          <img src={img} className="w-full h-full object-cover" alt="Gallery item" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h3 className="text-3xl font-bold text-gray-900 mb-3">{selectedListing.title}</h3>
                  <div className="text-4xl font-bold text-red-600 mb-8">{selectedListing.price.toLocaleString('vi-VN')} ₫</div>

                  {/* AI Analysis Report Panel */}
                  {selectedListing.isSuspiciousAi && (
                    <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-8">
                      <div className="flex items-center gap-2 text-red-800 font-bold text-lg mb-3">
                        <AlertTriangle className="w-5 h-5 text-red-600 animate-bounce" />
                        AI Đánh Giá Độ Nghi Vấn ({(selectedListing.aiSuspicionScore ? selectedListing.aiSuspicionScore * 100 : 0).toFixed(0)}%)
                      </div>
                      
                      {/* Progress bar */}
                      <div className="w-full bg-red-100 rounded-full h-3 mb-4 overflow-hidden">
                        <div 
                          className="bg-red-600 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${(selectedListing.aiSuspicionScore || 0) * 100}%` }}
                        ></div>
                      </div>

                      <div className="text-sm text-red-700">
                        <div className="font-semibold mb-2">Các yếu tố phát hiện đáng ngờ:</div>
                        <ul className="list-disc pl-5 space-y-1.5">
                          {selectedListing.aiAnalysisReasons?.split(', ').map((reason, index) => (
                            <li key={index} className="leading-relaxed">{reason}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  <div className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-100">
                    <div className="grid grid-cols-2 gap-y-4 text-sm">
                      <div className="text-gray-500">Thương hiệu</div>
                      <div className="font-semibold text-gray-900">{selectedListing.brandName}</div>
                      <div className="text-gray-500">Tình trạng</div>
                      <div className="font-semibold text-gray-900">{CONDITIONS.find(c => c.value === selectedListing.condition)?.label || selectedListing.condition}</div>
                      <div className="text-gray-500">CPU</div>
                      <div className="font-semibold text-gray-900">{selectedListing.cpu}</div>
                      <div className="text-gray-500">RAM</div>
                      <div className="font-semibold text-gray-900">{selectedListing.ram}</div>
                      <div className="text-gray-500">Ổ cứng</div>
                      <div className="font-semibold text-gray-900">{selectedListing.storage}</div>
                    </div>
                  </div>

                  <div className="mb-8">
                    <h4 className="font-bold text-gray-900 mb-3">Mô tả chi tiết</h4>
                    <p className="text-gray-700 whitespace-pre-wrap text-sm leading-relaxed">{selectedListing.description}</p>
                  </div>

                  <div className="border-t border-gray-100 pt-6">
                    <h4 className="font-bold text-gray-900 mb-4">Người bán</h4>
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-gradient-to-tr from-blue-500 to-purple-600 text-white rounded-full flex items-center justify-center font-bold text-xl shadow-md">
                        {selectedListing.seller?.fullName?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900">{selectedListing.seller?.fullName}</div>
                        <div className="text-sm text-gray-500">{selectedListing.contactPhone}</div>
                        <div className="text-sm text-gray-500">{selectedListing.location}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Voucher Modal */}
      {showVoucherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
            <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-100 p-6 flex items-center justify-between z-10 rounded-t-3xl">
              <h2 className="text-2xl font-bold text-gray-900">{editingVoucher ? 'Sửa mã giảm giá' : 'Thêm mã giảm giá mới'}</h2>
              <button onClick={() => setShowVoucherModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <CloseIcon className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mã Code</label>
                  <input type="text" value={voucherForm.code} onChange={e => setVoucherForm({...voucherForm, code: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2" placeholder="VD: FREESHIP" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                  <select value={voucherForm.active ? 'true' : 'false'} onChange={e => setVoucherForm({...voucherForm, active: e.target.value === 'true'})} className="w-full border border-gray-300 rounded-lg p-2">
                    <option value="true">Hoạt động</option>
                    <option value="false">Tạm dừng</option>
                  </select>
                </div>
                <div className="col-span-full">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                  <input type="text" value={voucherForm.description} onChange={e => setVoucherForm({...voucherForm, description: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Loại voucher</label>
                  <select value={voucherForm.voucherType} onChange={e => setVoucherForm({...voucherForm, voucherType: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2">
                    <option value="SHIPPING">Vận chuyển (SHIPPING)</option>
                    <option value="PRODUCT">Sản phẩm (PRODUCT)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kiểu giảm</label>
                  <select value={voucherForm.discountType} onChange={e => setVoucherForm({...voucherForm, discountType: e.target.value})} className="w-full border border-gray-300 rounded-lg p-2">
                    <option value="PERCENTAGE">Phần trăm (%)</option>
                    <option value="FIXED">Số tiền cố định (VNĐ)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Giá trị giảm</label>
                  <input type="number" value={voucherForm.discountValue} onChange={e => setVoucherForm({...voucherForm, discountValue: Number(e.target.value)})} className="w-full border border-gray-300 rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Giảm tối đa (VNĐ)</label>
                  <input type="number" value={voucherForm.maxDiscountAmount} onChange={e => setVoucherForm({...voucherForm, maxDiscountAmount: Number(e.target.value)})} className="w-full border border-gray-300 rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Đơn hàng tối thiểu (VNĐ)</label>
                  <input type="number" value={voucherForm.minOrderAmount} onChange={e => setVoucherForm({...voucherForm, minOrderAmount: Number(e.target.value)})} className="w-full border border-gray-300 rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Giới hạn sử dụng</label>
                  <input type="number" value={voucherForm.usageLimit} onChange={e => setVoucherForm({...voucherForm, usageLimit: Number(e.target.value)})} className="w-full border border-gray-300 rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ngày bắt đầu</label>
                  <input type="datetime-local" value={voucherForm.startDate ? new Date(voucherForm.startDate).toISOString().slice(0,16) : ''} onChange={e => setVoucherForm({...voucherForm, startDate: new Date(e.target.value).toISOString()})} className="w-full border border-gray-300 rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ngày kết thúc</label>
                  <input type="datetime-local" value={voucherForm.endDate ? new Date(voucherForm.endDate).toISOString().slice(0,16) : ''} onChange={e => setVoucherForm({...voucherForm, endDate: new Date(e.target.value).toISOString()})} className="w-full border border-gray-300 rounded-lg p-2" />
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-100 flex justify-end gap-3 rounded-b-3xl">
              <button onClick={() => setShowVoucherModal(false)} className="px-5 py-2 text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-medium">Hủy</button>
              <button onClick={handleSaveVoucher} className="px-5 py-2 text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition-colors font-medium">Lưu Voucher</button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Listing Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md flex flex-col p-6 animate-scale-in">
            <div className="flex items-center justify-between pb-3 border-b border-gray-150 mb-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Lý do từ chối đăng tin
              </h3>
              <button 
                onClick={() => setShowRejectModal(false)}
                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
              >
                <CloseIcon className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Nhập lý do từ chối để gửi thông báo tới người đăng tin..."
              className="w-full min-h-[120px] p-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all font-medium mb-5"
            />
            
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 text-sm font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors"
              >
                Hủy
              </button>
              <button 
                onClick={submitReject}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-sm transition-colors"
              >
                Xác nhận từ chối
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
