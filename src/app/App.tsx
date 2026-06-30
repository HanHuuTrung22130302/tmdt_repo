import { RouterProvider } from 'react-router';
import { AppProvider } from '../context/AppContext';
import { router } from './routes';
import WalletPage from './pages/WalletPage';
import React, { useEffect } from 'react';
import { Toaster, toast } from 'sonner';

export default function App() {
  useEffect(() => {
    window.alert = (message: any) => {
      const msg = String(message);
      const lowerMsg = msg.toLowerCase();
      if (
        lowerMsg.includes('thành công') ||
        lowerMsg.includes('xác nhận') ||
        lowerMsg.includes('đã thêm') ||
        lowerMsg.includes('đã sao chép')
      ) {
        toast.success(msg);
      } else if (
        lowerMsg.includes('thất bại') ||
        lowerMsg.includes('lỗi') ||
        lowerMsg.includes('sai') ||
        lowerMsg.includes('hỏng') ||
        lowerMsg.includes('chưa')
      ) {
        toast.error(msg);
      } else if (
        lowerMsg.includes('đăng nhập') ||
        lowerMsg.includes('yêu cầu') ||
        lowerMsg.includes('cảnh báo') ||
        lowerMsg.includes('tối đa')
      ) {
        toast.warning(msg);
      } else {
        toast(msg);
      }
    };
  }, []);

  return (
    <AppProvider>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
    </AppProvider>
  );
}