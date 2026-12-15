import { Outlet } from 'react-router-dom';
import { AnnouncementBar } from './AnnouncementBar';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileNavigation } from '@/components/navigation';
import { ProductQuickView } from '@/components/product';
import { CartDrawer } from '@/components/cart';
import { ToastContainer } from '@/components/ui';
import { NoiseOverlay } from '@/components/common';

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#E3E2DE] text-[#1B0E0D]">
      <NoiseOverlay />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <AnnouncementBar />
      <Header />
      <MobileNavigation />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ProductQuickView />
      <CartDrawer />
      <ToastContainer />
    </div>
  );
}
