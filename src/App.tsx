import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { NavigationDrawer } from './components/NavigationDrawer';
import { SearchOverlay } from './components/SearchOverlay';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { HomePage } from './components/HomePage';
import { ShopCatalogSection } from './components/ShopCatalogSection';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CheckoutPage } from './components/CheckoutPage';
import { AccountAndOrdersPage } from './components/AccountAndOrdersPage';
import {
  AboutPage,
  CategoriesPage,
  ContactPage,
  PoliciesPage,
} from './components/InfoPages';
import { AdminDashboard } from './components/AdminDashboard';
import { CouponsPage } from './components/CouponsPage';
import { FloatingBottomNav } from './components/FloatingBottomNav';
import { Footer } from './components/Footer';

const StoreShell: React.FC = () => {
  const { activeView, toastMessage } = useStore();

  return (
    <div className="min-h-screen flex flex-col royal-beige-canvas text-[#F6EFE6]">
      <Navbar />
      <NavigationDrawer />
      <SearchOverlay />
      <CartDrawer />
      <WishlistDrawer />

      <div className="flex-1">
        {activeView === 'home' && <HomePage />}
        {activeView === 'shop' && <ShopCatalogSection standalone />}
        {activeView === 'categories' && <CategoriesPage />}
        {activeView === 'product' && <ProductDetailPage />}
        {activeView === 'checkout' && <CheckoutPage />}
        {activeView === 'orders' && <AccountAndOrdersPage mode="orders" />}
        {activeView === 'account' && <AccountAndOrdersPage mode="account" />}
        {activeView === 'about' && <AboutPage />}
        {activeView === 'contact' && <ContactPage />}
        {activeView === 'policies' && <PoliciesPage />}
        {activeView === 'coupons' && <CouponsPage />}
        {activeView === 'admin' && <AdminDashboard />}
      </div>

      <Footer />
      <FloatingBottomNav />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-32 right-4 sm:right-6 z-50 max-w-sm royal-beige-surface rounded-xl border border-[#E2BA82]/70 px-5 py-3 shadow-2xl text-xs tracking-[0.08em] text-[#FAF3EA]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StoreShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
