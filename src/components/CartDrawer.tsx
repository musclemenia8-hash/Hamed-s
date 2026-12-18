import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    settings,
    updateCartQuantity,
    removeFromCart,
    proceedToCartCheckout,
    navigate,
  } = useStore();

  if (!isCartOpen) return null;

  const resolvedItems = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product ? { product, quantity: entry.quantity } : null;
    })
    .filter((x): x is { product: NonNullable<typeof x>['product']; quantity: number } => x !== null);

  const subtotal = resolvedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const delivery = resolvedItems.length > 0 ? Number(settings.deliveryCharge || 0) : 0;
  const total = subtotal + delivery;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setIsCartOpen(false)}
        aria-hidden="true"
      />
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 w-full max-w-md royal-beige-canvas border-l border-[#E2BA82]/30 h-full flex flex-col justify-between shadow-2xl"
      >
        <div className="px-6 py-5 border-b border-[#E2BA82]/25 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F0BCA7]" strokeWidth={1.6} />
            <h2 className="font-serif-display text-2xl tracking-[0.08em] text-[#FAF3EA]">
              Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#E9DDD0]/75 hover:text-[#F0BCA7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {resolvedItems.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="font-serif-display text-2xl text-[#FAF3EA]/90">
                Your bag is empty
              </p>
              <p className="text-sm text-[#E9DDD0]/65">
                Explore our 50 ML signature editions to begin your collection.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('shop');
                }}
                className="btn-chocolate px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
              >
                Explore Fragrances
              </button>
            </div>
          ) : (
            resolvedItems.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="p-3.5 dusty-peach-card rounded-[12px] flex gap-4"
              >
                <div className="w-20 h-20 rounded-[9px] overflow-hidden bg-[#241C16] border border-[#F5DCB2]/40 shrink-0">
                  <OptimizedPicture
                    src={product.images[0]}
                    alt={product.name}
                    thumbOnly
                    sizes="80px"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate('product', { productId: product.id })}
                        className="font-serif-display font-semibold text-lg text-[#160C09] hover:text-[#3A1F14] truncate block cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <p className="text-xs text-[#2A1713] font-medium">
                        {product.genderCategory} · {product.volume}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id)}
                      aria-label={`Remove ${product.name}`}
                      className="text-[#2A1713] hover:text-[#160C09] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center rounded-lg border border-[#D8B476]/55 bg-[#43271A]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#FAF1E4] hover:text-[#E8C58E] cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs tabular-nums text-[#FAF1E4]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(product.id, quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center text-[#FAF1E4] hover:text-[#E8C58E] cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-bold text-[#160C09] tabular-nums">
                      ₹{product.price * quantity}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {resolvedItems.length > 0 && (
          <div className="p-6 royal-beige-surface border-t border-[#E2BA82]/30 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#E9DDD0]/80">
                <span>Subtotal</span>
                <span className="tabular-nums">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-[#E9DDD0]/80">
                <span>Pan-India Delivery</span>
                <span className="tabular-nums">
                  {delivery === 0 ? 'Complimentary' : `₹${delivery}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#F6EFE6]/15 text-base font-semibold text-[#FAF3EA]">
                <span>Total</span>
                <span className="text-[#F0BCA7] tabular-nums">₹{total}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={proceedToCartCheckout}
              className="btn-chocolate w-full py-3.5 text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
