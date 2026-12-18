import React from 'react';
import { Heart, Menu, Search, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AnnouncementStrip } from './AnnouncementStrip';
import { BrandMark } from './BrandMark';

export const Navbar: React.FC = () => {
  const {
    settings,
    cart,
    wishlist,
    activeView,
    navigate,
    setIsMenuOpen,
    setIsSearchOpen,
    setIsWishlistOpen,
    setIsCartOpen,
  } = useStore();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  return (
    <header className="sticky top-0 z-40 royal-navbar-mocha max-md:backdrop-blur-none lg:backdrop-blur-md border-b border-[#D8B476]/20">
      <AnnouncementStrip />
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 h-16 sm:h-[72px] flex items-center justify-between gap-3 sm:gap-6">
        {/* Left Zone: Hamburger Menu + Enlarged Original Brand Logo */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0 min-w-0">
          <button
            type="button"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Open navigation menu"
            className="btn-chocolate-outline w-10 h-10 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" strokeWidth={1.6} />
          </button>
          <BrandMark
            logoUrl={settings.brandLogoUrl}
            onClick={() => navigate('home')}
          />
        </div>

        {/* Center Zone: Desktop Navigation Links with Generous Breathing Room */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-8 xl:gap-10 text-xs tracking-[0.18em] uppercase"
        >
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
              activeView === 'home'
                ? 'text-[#E8C58E] border-[#D8B476]'
                : 'text-[#FAF3EA]/88 border-transparent hover:text-[#FAF3EA] hover:border-[#D8B476]/65'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => navigate('shop', { categoryFilter: 'All', genderFilter: 'All' })}
            className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
              activeView === 'shop'
                ? 'text-[#E8C58E] border-[#D8B476]'
                : 'text-[#FAF3EA]/88 border-transparent hover:text-[#FAF3EA] hover:border-[#D8B476]/65'
            }`}
          >
            Shop All
          </button>
          <button
            type="button"
            onClick={() => navigate('categories')}
            className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
              activeView === 'categories'
                ? 'text-[#E8C58E] border-[#D8B476]'
                : 'text-[#FAF3EA]/88 border-transparent hover:text-[#FAF3EA] hover:border-[#D8B476]/65'
            }`}
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => navigate('about')}
            className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
              activeView === 'about'
                ? 'text-[#E8C58E] border-[#D8B476]'
                : 'text-[#FAF3EA]/88 border-transparent hover:text-[#FAF3EA] hover:border-[#D8B476]/65'
            }`}
          >
            About HAMED&apos;S
          </button>
        </nav>

        {/* Right Zone: Search + Shopping Cart Directly Beside Search + Wishlist */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search fragrances"
            className="btn-chocolate-outline w-10 h-10 flex items-center justify-center cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Open shopping cart (${cartCount})`}
            className="btn-chocolate relative w-10 h-10 flex items-center justify-center cursor-pointer"
          >
            <ShoppingCart className="w-[18px] h-[18px]" strokeWidth={1.65} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8C58E] text-[#2A1810] border border-[#44271A] text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsWishlistOpen(true)}
            aria-label={`Wishlist (${wishlistCount})`}
            className="btn-chocolate-outline relative w-10 h-10 flex items-center justify-center cursor-pointer"
          >
            <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8C58E] text-[#2A1810] border border-[#44271A] text-[10px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                {wishlistCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
