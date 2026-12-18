import React, { useState } from 'react';
import { Eye, Heart, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';
import { OptimizedPicture } from './OptimizedPicture';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, buyNow, toggleWishlist, isInWishlist, navigate } = useStore();
  const [imgFailed, setImgFailed] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group dusty-peach-card rounded-[12px] flex flex-col overflow-hidden">
      {/* Compact Framed Product Photography Stage */}
      <div className="p-2.5 pb-0">
        <div className="relative aspect-[4/3] rounded-[9px] bg-[#2B221B] border border-[#E2BA82]/55 overflow-hidden shadow-[inset_0_2px_8px_rgba(0,0,0,0.4)]">
          <button
            type="button"
            onClick={() => navigate('product', { productId: product.id })}
            className="w-full h-full block cursor-pointer focus:outline-none"
            aria-label={`View details for ${product.name}`}
          >
            {!imgFailed && product.images[0] ? (
              <OptimizedPicture
                src={product.images[0]}
                alt={`${product.name} ${product.volume} luxury attar & perfume`}
                sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 320px"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#CA8E82] via-[#B7796D] to-[#A6685C] flex flex-col items-center justify-center p-5 text-center">
                <span className="font-serif-display text-2xl tracking-[0.2em] text-[#160C09]">
                  {product.name}
                </span>
                <span className="text-xs tracking-[0.18em] text-[#2A1713] mt-1">
                  {product.volume}
                </span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241712]/35 via-transparent to-transparent opacity-55" />
          </button>

          {/* Compact Wishlist Button */}
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            aria-label={
              wishlisted
                ? `Remove ${product.name} from wishlist`
                : `Save ${product.name} to wishlist`
            }
            className={`btn-chocolate-outline absolute top-2 right-2 w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer ${
              wishlisted ? 'text-[#E8C58E]' : 'text-[#FAF2E8]'
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={1.7} />
          </button>
        </div>
      </div>

      {/* Compact Lower Rich Dusty Rose Information Box + Rich Chocolate Buttons */}
      <div className="mt-2.5 p-3.5 sm:p-4 dusty-peach-lower flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[10px] tracking-[0.15em] uppercase text-[#2A1713] font-semibold">
            <span className="truncate">
              {product.genderCategory} · {product.volume}
            </span>
            <span className="shrink-0">
              {outOfStock ? 'Unavailable' : 'In Stock'}
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <button
              type="button"
              onClick={() => navigate('product', { productId: product.id })}
              className="text-left font-serif-display font-semibold text-lg sm:text-xl tracking-[0.1em] text-[#160C09] hover:text-[#3A1F16] transition-colors cursor-pointer truncate"
            >
              {product.name}
            </button>
            <span className="text-sm sm:text-base font-bold text-[#160C09] tabular-nums shrink-0">
              ₹{product.price}
            </span>
          </div>

          {product.subtitle && (
            <p className="text-[11px] text-[#2A1713] line-clamp-1">{product.subtitle}</p>
          )}
        </div>

        <div className="space-y-2 pt-0.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, 1)}
              className="btn-chocolate-secondary min-h-[36px] px-2.5 py-1.5 disabled:opacity-40 text-[10px] font-medium tracking-[0.13em] uppercase flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => buyNow(product, 1)}
              className="btn-chocolate min-h-[36px] px-2.5 py-1.5 disabled:opacity-40 text-[10px] font-semibold tracking-[0.15em] uppercase flex items-center justify-center cursor-pointer whitespace-nowrap"
            >
              Buy Now
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate('product', { productId: product.id })}
            className="btn-chocolate-subtle w-full py-1.5 text-[10px] font-medium tracking-[0.16em] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Details</span>
          </button>
        </div>
      </div>
    </article>
  );
};
