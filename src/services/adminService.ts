import { Listing } from '../types';
import { WalletTransaction } from './walletService';

const API_BASE_URL = "http://localhost:8080/api/admin";

export interface ReportResponse {
  id: number;
  listingId: number;
  listingTitle: string;
  reporterId: number;
  reporterName: string;
  reason: string;
  description: string;
  status: string;
  createdAt: string;
}

export interface Voucher {
  id?: number;
  code: string;
  description: string;
  voucherType: string;
  discountType: string;
  discountValue: number;
  maxDiscountAmount: number;
  minOrderAmount: number;
  startDate: string | null;
  endDate: string | null;
  usageLimit: number;
  usedCount?: number;
  active: boolean;
}

export const adminService = {
  getPendingListings: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE_URL}/listings/pending?page=${page}&size=${size}`);
    if (!response.ok) throw new Error('Failed to fetch pending listings');
    const data = await response.json();
    return data;
  },

  getAllListings: async (page = 0, size = 20, search = '') => {
    const url = new URL(`${API_BASE_URL}/listings`);
    url.searchParams.append('page', page.toString());
    url.searchParams.append('size', size.toString());
    if (search) url.searchParams.append('search', search);
    
    const response = await fetch(url.toString());
    if (!response.ok) throw new Error('Failed to fetch all listings');
    const data = await response.json();
    return data;
  },

  getListingDetail: async (listingId: string | number) => {
    const response = await fetch(`${API_BASE_URL}/listings/${listingId}`);
    if (!response.ok) throw new Error('Failed to fetch listing detail');
    return response.json() as Promise<Listing>;
  },

  approveListing: async (listingId: string | number, adminId: number) => {
    const response = await fetch(`${API_BASE_URL}/listings/${listingId}/approve?adminId=${adminId}`, {
      method: 'PUT'
    });
    if (!response.ok) throw new Error('Failed to approve listing');
    return response.json();
  },

  rejectListing: async (listingId: string | number, adminId: number, reason: string) => {
    const response = await fetch(`${API_BASE_URL}/listings/${listingId}/reject?adminId=${adminId}&reason=${encodeURIComponent(reason)}`, {
      method: 'PUT'
    });
    if (!response.ok) throw new Error('Failed to reject listing');
    return response.json();
  },

  getPendingReports: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE_URL}/reports/pending?page=${page}&size=${size}`);
    if (!response.ok) throw new Error('Failed to fetch pending reports');
    const data = await response.json();
    return data;
  },

  resolveReport: async (reportId: number, adminId: number) => {
    const response = await fetch(`${API_BASE_URL}/reports/${reportId}/resolve?adminId=${adminId}`, {
      method: 'PUT'
    });
    if (!response.ok) throw new Error('Failed to resolve report');
    return response.text();
  },

  warnUser: async (reportId: number, adminId: number) => {
    const response = await fetch(`${API_BASE_URL}/reports/${reportId}/warn?adminId=${adminId}`, {
      method: 'PUT'
    });
    if (!response.ok) throw new Error('Failed to warn user');
    return response.text();
  },

  dismissReport: async (reportId: number, adminId: number) => {
    const response = await fetch(`${API_BASE_URL}/reports/${reportId}/dismiss?adminId=${adminId}`, {
      method: 'PUT'
    });
    if (!response.ok) throw new Error('Failed to dismiss report');
    return response.text();
  },

  // Wallet Transactions
  getPendingWalletTransactions: async () => {
    const response = await fetch(`${API_BASE_URL}/wallet-transactions/pending`);
    if (!response.ok) throw new Error('Failed to fetch pending wallet transactions');
    return response.json() as Promise<WalletTransaction[]>;
  },

  approveWalletTransaction: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/wallet-transactions/${id}/approve`, { method: 'POST' });
    if (!response.ok) throw new Error('Failed to approve wallet transaction');
    return response.text();
  },

  rejectWalletTransaction: async (id: number) => {
    const response = await fetch(`${API_BASE_URL}/wallet-transactions/${id}/reject`, { method: 'POST' });
    if (!response.ok) throw new Error('Failed to reject wallet transaction');
    return response.text();
  },

  getUsers: async (page = 0, size = 20, search = '') => {
    const url = new URL(`${API_BASE_URL}/users`);
    url.searchParams.append('page', page.toString());
    url.searchParams.append('size', size.toString());
    if (search) url.searchParams.append('search', search);
    const response = await fetch(url.toString());
    if (!response.ok) throw new Error('Failed to fetch users');
    const data = await response.json();
    return data; // contains content, totalPages, etc.
  },

  banUser: async (userId: number) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/ban`, { method: 'PUT' });
    if (!response.ok) throw new Error('Failed to ban user');
    return response.json();
  },

  unbanUser: async (userId: number) => {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/unban`, { method: 'PUT' });
    if (!response.ok) throw new Error('Failed to unban user');
    return response.json();
  },

  getStats: async () => {
    const response = await fetch(`${API_BASE_URL}/stats`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },

  // --- VOUCHERS ---
  getVouchers: async () => {
    const response = await fetch(`http://localhost:8080/api/vouchers`);
    if (!response.ok) throw new Error('Failed to fetch vouchers');
    return response.json() as Promise<Voucher[]>;
  },

  createVoucher: async (voucher: Voucher) => {
    const response = await fetch(`http://localhost:8080/api/vouchers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(voucher)
    });
    if (!response.ok) throw new Error('Failed to create voucher');
    return response.json();
  },

  updateVoucher: async (id: number, voucher: Voucher) => {
    const response = await fetch(`http://localhost:8080/api/vouchers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(voucher)
    });
    if (!response.ok) throw new Error('Failed to update voucher');
    return response.json();
  },

  deleteVoucher: async (id: number) => {
    const response = await fetch(`http://localhost:8080/api/vouchers/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) throw new Error('Failed to delete voucher');
  },

  // --- ORDERS ESCROW MANAGEMENT ---
  getOrders: async (page = 0, size = 20, status = 'ALL') => {
    const response = await fetch(`http://localhost:8080/api/orders/admin/all?page=${page}&size=${size}&status=${status}`);
    if (!response.ok) throw new Error('Failed to fetch orders');
    return response.json();
  },

  suggestHub: async (orderId: number) => {
    const response = await fetch(`http://localhost:8080/api/orders/${orderId}/suggest-hub`);
    if (!response.ok) throw new Error('Failed to get suggested hub');
    return response.json();
  },

  assignHub: async (orderId: number, hubCode: 'BAC' | 'TRUNG' | 'NAM') => {
    const response = await fetch(`http://localhost:8080/api/orders/${orderId}/assign-hub`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hubCode })
    });
    if (!response.ok) throw new Error('Failed to assign hub');
    return response.json();
  },

  receiveHub: async (orderId: number) => {
    const response = await fetch(`http://localhost:8080/api/orders/${orderId}/receive-hub`, {
      method: 'POST'
    });
    if (!response.ok) throw new Error('Failed to mark order as received at hub');
    return response.json();
  },

  verifyLaptop: async (orderId: number, verificationReport: string) => {
    const response = await fetch(`http://localhost:8080/api/orders/${orderId}/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verificationReport })
    });
    if (!response.ok) throw new Error('Failed to verify laptop');
    return response.json();
  },

  rejectLaptop: async (orderId: number, verificationReport: string) => {
    const response = await fetch(`http://localhost:8080/api/orders/${orderId}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ verificationReport })
    });
    if (!response.ok) throw new Error('Failed to reject laptop');
    return response.json();
  },

  receiveReturnedHub: async (orderId: number) => {
    const response = await fetch(`http://localhost:8080/api/orders/${orderId}/return-receive`, {
      method: 'POST'
    });
    if (!response.ok) throw new Error('Failed to mark order as returned-received at hub');
    return response.json();
  },

  verifyAndReturnSeller: async (orderId: number, returnVerificationReport: string) => {
    const response = await fetch(`http://localhost:8080/api/orders/${orderId}/return-verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ returnVerificationReport })
    });
    if (!response.ok) throw new Error('Failed to verify returned laptop');
    return response.json();
  }
};

