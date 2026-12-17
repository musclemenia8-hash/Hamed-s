import React from 'react';
import { Heart, Home, ShoppingBag, ShoppingCart, TicketPercent } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const FloatingBottomNav: React.FC = () => {
  const {
    activeView,
    cart,
    wishlist,
    isCartOpen,
    isWishlistOpen,
    navigate,
    setIsCartOpen,
    setIsWishlistOpen,
  } = useStore();

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const items = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      isActive: activeView === 'home' && !isCartOpen && !isWishlistOpen,
      badge: 0,
      onClick: () => navigate('home'),
    },
    {
      id: 'all-products',
      label: 'All Products',
      icon: ShoppingBag,
      isActive: (activeView === 'shop' || activeView === 'product') && !isCartOpen && !isWishlistOpen,
      badge: 0,
      onClick: () => navigate('shop', { categoryFilter: 'All', genderFilter: 'All' }),
    },
    {
      id: 'add-to-cart',
      label: 'Add to Cart',
      icon: ShoppingCart,
      isActive: isCartOpen,
      badge: cartCount,
      onClick: () => {
        setIsWishlistOpen(false);
        setIsCartOpen(true);
      },
    },
    {
      id: 'wishlist',
      label: 'Wishlist',
      icon: Heart,
      isActive: isWishlistOpen,
      badge: wishlistCount,
      onClick: () => {
        setIsCartOpen(false);
        setIsWishlistOpen(true);
      },
    },
    {
      id: 'coupons',
      label: 'Coupons',
      icon: TicketPercent,
      isActive: activeView === 'coupons' && !isCartOpen && !isWishlistOpen,
      badge: 0,
      onClick: () => navigate('coupons'),
    },
  ] as const;

  return (
    <nav
      aria-label="Quick store navigation"
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+52px)] sm:bottom-14 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-20px)] max-w-[560px]"
    >
      <div className="floating-peach-nav rounded-[16px] px-1.5 py-1.5 sm:px-3 sm:py-1.5">
        <div className="grid grid-cols-5 items-center gap-0.5 sm:gap-1.5">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={item.isActive ? 'page' : undefined}
                className={`group relative flex flex-col items-center justify-center gap-1 py-1 px-0.5 rounded-[11px] transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3A2016] ${
                  item.isActive
                    ? 'bg-[#3C2217]/14'
                    : 'hover:bg-[#3C2217]/8'
                }`}
              >
                <div
                  className={`relative w-7 h-7 sm:w-8 sm:h-8 rounded-[9px] flex items-center justify-center transition-all duration-200 ${
                    item.isActive
                      ? 'bg-[#361D13] border border-[#F5D699] shadow-[0_0_10px_rgba(245,214,153,0.35)]'
                      : 'bg-[#46271A]/90 border border-[#E8C58E]/55 group-hover:bg-[#361D13] group-hover:border-[#F5D699]'
                  }`}
                >
                  <Icon
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#F3D192]"
                    strokeWidth={1.75}
                  />
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#F5D699] text-[#2A160E] border border-[#442619] text-[9px] font-bold flex items-center justify-center tabular-nums shadow-sm">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[9px] sm:text-[10.5px] leading-none tracking-[0.01em] sm:tracking-[0.04em] whitespace-nowrap transition-colors ${
                    item.isActive
                      ? 'font-bold text-[#140A06]'
                      : 'font-semibold text-[#2A1610] group-hover:text-[#140A06]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
