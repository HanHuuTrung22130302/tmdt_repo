import axios from 'axios';

const API_URL = "http://localhost:8080";

export interface WalletTransaction {
  id: number;
  amount: number;
  type: string;
  description: string;
  status: string;
  createdAt: string;
}

export interface WalletInfo {
  balance: number;
  bankName: string | null;
  bankAccountNumber: string | null;
  bankAccountName: string | null;
  transactions: WalletTransaction[];
}

export const walletService = {
  getWalletInfo: async (userId: number | string): Promise<WalletInfo> => {
    const response = await axios.get(`${API_URL}/api/wallet/${userId}`);
    return response.data;
  },

  updateBankInfo: async (userId: number | string, data: {
    bankName: string;
    bankAccountNumber: string;
    bankAccountName: string;
  }): Promise<string> => {
    const response = await axios.put(`${API_URL}/api/wallet/${userId}/bank`, data);
    return response.data;
  },

  withdraw: async (userId: number | string, amount: number): Promise<string> => {
    const response = await axios.post(`${API_URL}/api/wallet/${userId}/withdraw`, { amount: amount.toString() });
    return response.data;
  }
};
