import React from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';

export const WishlistDrawer: React.FC = () => {
  const {
    isWishlistOpen,
    setIsWishlistOpen,
    wishlist,
    products,
    toggleWishlist,
    addToCart,
    buyNow,
    navigate,
  } = useStore();

  if (!isWishlistOpen) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setIsWishlistOpen(false)}
        aria-hidden="true"
      />
      <aside
        aria-label="Wishlist"
        className="relative z-10 w-full max-w-md royal-beige-canvas border-l border-[#E2BA82]/30 h-full flex flex-col shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-[#E2BA82]/25 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#F0BCA7]" strokeWidth={1.6} />
            <h2 className="font-serif-display text-2xl tracking-[0.08em] text-[#FAF3EA]">
              Saved Fragrances
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close wishlist"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#E9DDD0]/75 hover:text-[#F0BCA7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {savedProducts.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="font-serif-display text-2xl text-[#FAF3EA]/90">
                No saved fragrances yet
              </p>
              <p className="text-sm text-[#E9DDD0]/65">
                Tap the heart icon on any fragrance to curate your personal collection.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsWishlistOpen(false);
                  navigate('shop');
                }}
                className="btn-chocolate px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
              >
                Discover Scents
              </button>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div
                key={product.id}
                className="p-4 dusty-peach-card rounded-[12px] space-y-3"
              >
                <div className="flex gap-4">
                  <div className="w-20 h-16 rounded-[9px] overflow-hidden bg-[#241C16] border border-[#F5DCB2]/40 shrink-0">
                    <OptimizedPicture
                      src={product.images[0]}
                      alt={product.name}
                      thumbOnly
                      sizes="80px"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: product.id })}
                        className="font-serif-display font-semibold text-lg text-[#160C09] hover:text-[#3A1F14] truncate cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product)}
                        aria-label={`Remove ${product.name}`}
                        className="text-[#2A1713] hover:text-[#160C09] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#2A1713] font-medium">
                      {product.genderCategory} · {product.volume}
                    </p>
                    <p className="text-sm font-bold text-[#160C09] tabular-nums mt-1">
                      ₹{product.price}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => addToCart(product, 1)}
                    className="btn-chocolate-secondary py-2 text-[11px] tracking-[0.14em] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Add to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => buyNow(product, 1)}
                    className="btn-chocolate py-2 text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
