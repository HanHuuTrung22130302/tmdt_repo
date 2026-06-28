import { Outlet, useLocation } from 'react-router';
import { Header } from './Header';
import { Footer } from './Footer';
import React from 'react';
import AiChatbot from '../AiChatbot';

export function RootLayout() {
  const location = useLocation();

  const hideHeaderRoutes = ['/login', '/register'];

  const shouldHideHeader = hideHeaderRoutes.includes(location.pathname);

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {!shouldHideHeader && <Header />}

      <main>
        <Outlet />
      </main>

      <AiChatbot />
    </div>
  );
}