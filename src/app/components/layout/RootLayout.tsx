import { Outlet, useLocation } from 'react-router';
import { Header } from './Header';
import { Footer } from './Footer';
import React, { useEffect } from 'react';
import AiChatbot from '../AiChatbot';

export function RootLayout() {
  const location = useLocation();
  const { pathname } = location;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const hideHeaderRoutes = ['/login', '/register'];

  const shouldHideHeader = hideHeaderRoutes.includes(pathname) || pathname.startsWith('/admin');


  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative">
      {!shouldHideHeader && <Header />}

      <main className="flex-grow">
        <Outlet />
      </main>

      {!shouldHideHeader && <Footer />}

      {!shouldHideHeader && <AiChatbot />}
    </div>
  );

}