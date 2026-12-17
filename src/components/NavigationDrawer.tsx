import React from 'react';
import { ChevronRight, ShieldCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandMark } from './BrandMark';

export const NavigationDrawer: React.FC = () => {
  const {
    isMenuOpen,
    setIsMenuOpen,
    navigate,
    user,
    isAdmin,
    settings,
    setIsCartOpen,
    setIsWishlistOpen,
    signInWithGoogle,
    signOutUser,
  } = useStore();

  if (!isMenuOpen) return null;

  const menuItems: Array<{ label: string; action: () => void }> = [
    { label: 'Home', action: () => navigate('home') },
    {
      label: 'Shop All',
      action: () => navigate('shop', { categoryFilter: 'All', genderFilter: 'All', sortBy: 'newest' }),
    },
    { label: 'Shop by Category', action: () => navigate('categories') },
    {
      label: 'Best Sellers',
      action: () => navigate('shop', { categoryFilter: 'All', genderFilter: 'All', sortBy: 'best_selling' }),
    },
    {
      label: 'New Arrivals',
      action: () => navigate('shop', { categoryFilter: 'All', genderFilter: 'All', sortBy: 'newest' }),
    },
    {
      label: "Men's Collection",
      action: () => navigate('shop', { categoryFilter: 'All', genderFilter: "Men's" }),
    },
    {
      label: "Women's Collection",
      action: () => navigate('shop', { categoryFilter: 'All', genderFilter: "Women's" }),
    },
    {
      label: 'Unisex Collection',
      action: () => navigate('shop', { categoryFilter: 'All', genderFilter: 'Unisex' }),
    },
    { label: 'My Orders', action: () => navigate('orders') },
    { label: 'My Account', action: () => navigate('account') },
    {
      label: 'Wishlist',
      action: () => {
        setIsMenuOpen(false);
        setIsWishlistOpen(true);
      },
    },
    {
      label: 'Cart',
      action: () => {
        setIsMenuOpen(false);
        setIsCartOpen(true);
      },
    },
    { label: "About HAMED'S", action: () => navigate('about') },
    { label: 'Contact Us', action: () => navigate('contact') },
    { label: 'Policies', action: () => navigate('policies') },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={() => setIsMenuOpen(false)}
        aria-hidden="true"
      />
      <aside
        aria-label="Mobile and full navigation drawer"
        className="relative z-10 w-full max-w-sm royal-beige-canvas border-r border-[#E2BA82]/30 h-full flex flex-col justify-between overflow-y-auto shadow-2xl"
      >
        <div>
          <div className="px-6 py-5 border-b border-[#E2BA82]/25 flex items-center justify-between">
            <BrandMark
              logoUrl={settings.brandLogoUrl}
              compact
              onClick={() => navigate('home')}
            />
            <button
              type="button"
              onClick={() => setIsMenuOpen(false)}
              aria-label="Close menu"
              className="w-10 h-10 rounded-lg flex items-center justify-center text-[#F6EFE6]/80 hover:text-[#F0BCA7] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="py-3 divide-y divide-[#F6EFE6]/10">
            {menuItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className="w-full px-6 py-3.5 min-h-[44px] flex items-center justify-between text-left text-sm tracking-[0.12em] uppercase text-[#F6EFE6]/90 hover:text-[#F0BCA7] hover:bg-[#3A2E25]/60 transition-colors cursor-pointer"
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-[#E2BA82]" />
              </button>
            ))}

            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="w-full px-6 py-3.5 min-h-[44px] flex items-center justify-between text-left text-sm tracking-[0.12em] uppercase text-[#F0BCA7] bg-[#D99B84]/15 hover:bg-[#D99B84]/25 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4" />
                  Seller Admin Dashboard
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-[#E2BA82]/25 royal-beige-surface space-y-3">
          {user ? (
            <div className="space-y-3">
              <div className="text-xs text-[#E9DDD0]/75 truncate">
                Signed in as <span className="text-[#FAF3EA] font-medium">{user.email}</span>
              </div>
              <button
                type="button"
                onClick={signOutUser}
                className="btn-chocolate-outline w-full py-2.5 text-xs tracking-[0.16em] uppercase cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="btn-chocolate w-full py-3 text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
            >
              Sign In with Google
            </button>
          )}
          <p className="text-[11px] tracking-[0.18em] uppercase text-[#E2BA82] text-center">
            THE ART OF LUXURY
          </p>
        </div>
      </aside>
    </div>
  );
};
