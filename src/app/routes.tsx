import { createBrowserRouter } from 'react-router';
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

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      {
        index: true,
        Component: HomePage
      },
      {
        path: 'listing/:id',
        Component: ListingDetailPage
      },
      {
        path: 'compare',
        Component: ComparePage
      },
      {
        path: 'pricing',
        Component: BoostPackagePage
      },
      {
        path: 'chat',
        Component: ChatPage
      },
      {
        path: 'my-listings',
        Component: MyListingsPage
      },
      {
        path: 'favorites',
        Component: FavoritesPage
      },
      {
        path: 'create-listing',
        Component: CreateListingPage
      },
      {
        path: 'edit-listing/:id',
        Component: CreateListingPage
      },
      {
        path: 'admin',
        Component: AdminPage
      },
      {
        path: '*',
        Component: () => (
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
