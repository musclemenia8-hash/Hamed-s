import React, { Suspense, lazy } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { FloatingBottomNav } from './components/FloatingBottomNav';
import { Footer } from './components/Footer';
import { useNetworkQuality } from './lib/network';

const NavigationDrawer = lazy(() =>
  import('./components/NavigationDrawer').then((m) => ({ default: m.NavigationDrawer }))
);
const SearchOverlay = lazy(() =>
  import('./components/SearchOverlay').then((m) => ({ default: m.SearchOverlay }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const WishlistDrawer = lazy(() =>
  import('./components/WishlistDrawer').then((m) => ({ default: m.WishlistDrawer }))
);

const ShopCatalogSection = lazy(() =>
  import('./components/ShopCatalogSection').then((m) => ({ default: m.ShopCatalogSection }))
);
const CategoriesPage = lazy(() =>
  import('./components/InfoPages').then((m) => ({ default: m.CategoriesPage }))
);
const AboutPage = lazy(() =>
  import('./components/InfoPages').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./components/InfoPages').then((m) => ({ default: m.ContactPage }))
);
const PoliciesPage = lazy(() =>
  import('./components/InfoPages').then((m) => ({ default: m.PoliciesPage }))
);
const ProductDetailPage = lazy(() =>
  import('./components/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const CheckoutPage = lazy(() =>
  import('./components/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const AccountAndOrdersPage = lazy(() =>
  import('./components/AccountAndOrdersPage').then((m) => ({ default: m.AccountAndOrdersPage }))
);
const CouponsPage = lazy(() =>
  import('./components/CouponsPage').then((m) => ({ default: m.CouponsPage }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

const PageSkeleton: React.FC = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6" aria-busy="true">
    <div className="h-8 w-56 mx-auto rounded-lg bg-[#5E4537]/60 skeleton-pulse" />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="h-72 rounded-[12px] bg-[#5E4537]/45 border border-[#E2BA82]/25 skeleton-pulse"
        />
      ))}
    </div>
  </div>
);

const StoreShell: React.FC = () => {
  const {
    activeView,
    toastMessage,
    isMenuOpen,
    isSearchOpen,
    isCartOpen,
    isWishlistOpen,
    catalogSyncFailed,
    refreshPublicCatalog,
  } = useStore();
  useNetworkQuality();

  return (
    <div className="min-h-screen flex flex-col royal-beige-canvas text-[#F6EFE6]">
      <Navbar />

      {isMenuOpen && (
        <Suspense fallback={null}>
          <NavigationDrawer />
        </Suspense>
      )}
      {isSearchOpen && (
        <Suspense fallback={null}>
          <SearchOverlay />
        </Suspense>
      )}
      {isCartOpen && (
        <Suspense fallback={null}>
          <CartDrawer />
        </Suspense>
      )}
      {isWishlistOpen && (
        <Suspense fallback={null}>
          <WishlistDrawer />
        </Suspense>
      )}

      {catalogSyncFailed && (
        <div className="bg-[#43271A] border-b border-[#E2BA82]/35 px-4 py-2 text-center text-xs text-[#FAF3EA] flex items-center justify-center gap-3">
          <span>Showing cached catalog on slow network.</span>
          <button
            type="button"
            onClick={() => refreshPublicCatalog()}
            className="underline text-[#F5D699] hover:text-white font-medium cursor-pointer"
          >
            Retry Sync
          </button>
        </div>
      )}

      <div className="flex-1">
        <Suspense fallback={<PageSkeleton />}>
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
        </Suspense>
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
