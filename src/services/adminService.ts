import { Listing } from '../types';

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

export const adminService = {
  getPendingListings: async (page = 0, size = 20) => {
    const response = await fetch(`${API_BASE_URL}/listings/pending?page=${page}&size=${size}`);
    if (!response.ok) throw new Error('Failed to fetch pending listings');
    const data = await response.json();
    return data.content as Listing[];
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
    return data.content as ReportResponse[];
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
  }
};
