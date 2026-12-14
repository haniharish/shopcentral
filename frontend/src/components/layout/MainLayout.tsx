import { Outlet } from 'react-router-dom';
import { AnnouncementBar } from './AnnouncementBar';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileNavigation } from '@/components/navigation';
import { ProductQuickView } from '@/components/product';
import { CartDrawer } from '@/components/cart';
import { ToastContainer } from '@/components/ui';

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-warm-ivory)] text-[var(--color-dark-text)]">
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
