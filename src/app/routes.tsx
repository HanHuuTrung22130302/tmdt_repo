import { createBrowserRouter } from 'react-router-dom'; // Đảm bảo sử dụng đúng thư viện
import { RootLayout } from './components/layout/RootLayout';
import HomePage from './pages/HomePage';
import ListingDetailPage from './pages/ListingDetailPage';
import ComparePage from './pages/ComparePage';
import BoostPackagePage from './pages/BoostPackagePage';
import ChatPage from './pages/ChatPage';
import MyListingsPage from './pages/MyListingsPage';
import FavoritesPage from './pages/FavoritesPage';
import CreateListingPage from './pages/CreateListingPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/AuthPage'; 
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import EditProfilePage from './pages/EditprofilePage';
import HowItWorksPage from './pages/HowItWorksPage';
import React from 'react';
import EditListingPage from './pages/EditListingPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import PaymentFailedPage from './pages/PaymentFailedPage';
import OrdersPage from './pages/OrdersPage';
import WalletPage from './pages/WalletPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />, // Sửa Component thành element
    children: [
      {
        index: true,
        element: <HomePage /> // Sửa Component thành element
      },
      {
        path: 'listing/:id',
        element: <ListingDetailPage />
      },
      {
        path: 'compare',
        element: <ComparePage />
      },
      {
        path: 'pricing',
        element: <BoostPackagePage />
      },
      {
        path: 'chat',
        element: <ChatPage />
      },
      {
        path: 'my-listings',
        element: <MyListingsPage />
      },
      {
        path: 'favorites',
        element: <FavoritesPage />
      },
      {
        path: 'create-listing',
        element: <CreateListingPage />
      },
      {
        path: 'edit-listing/:id',
        element: <EditListingPage />
      },
      {
        path: 'admin',
        element: <AdminPage />
      },
      {
        path: 'login', // Thêm route login
        element: <LoginPage /> // Sử dụng LoginPage
      },
      {
        path: 'register',
        element: <RegisterPage />
      },
      {
        path: 'profile',
        element: <ProfilePage />
      },
      {
        path: 'edit-profile', 
        element: <EditProfilePage />
      },
      {
        path: 'how-it-works',
        element: <HowItWorksPage />
      },
      {
        path:"/checkout/:id",
        element: <CheckoutPage />
      },
      {
        path:"/payment-success",
  element:<PaymentSuccessPage />
      },
      {
        path:"/payment-failed",
        element:<PaymentFailedPage />
      },
      {
        path:"/orders",
        element:<OrdersPage />
      },
      {
        path:"/wallet",
        element:<WalletPage />
      },
      {
        path: '*',
        element: (
          <div className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="text-center">
              <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
              <p className="text-xl text-gray-600 mb-8">Trang không tồn tại</p>
              <a href="/" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-block">
                Về trang chủ
              </a>
            </div>
          </div>
        )
      }
    ]
  }
]);