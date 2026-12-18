import React, { useEffect, useState } from 'react';
import { ArrowLeft, Heart, Minus, Play, Plus, ShoppingBag, ZoomIn } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getOptimizedVideoPoster, getOptimizedVideoSrc } from '../lib/network';
import { OptimizedPicture } from './OptimizedPicture';
import { ProductCard } from './ProductCard';

const VIEW_LABELS = ['Normal View 1', 'Normal View 2', 'Model Wearing', 'Features'];

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    selectedProductId,
    navigate,
    addToCart,
    buyNow,
    toggleWishlist,
    isInWishlist,
  } = useStore();

  const product =
    products.find((p) => p.id === selectedProductId) || products[0];

  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setActiveMediaIdx(0);
    setShowVideo(false);
    setZoomed(false);
    setQuantity(1);
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto py-24 px-4 text-center space-y-4">
        <p className="font-serif-display text-3xl text-[#FAF3EA]">Fragrance Not Found</p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="btn-chocolate px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
        >
          Browse Collection
        </button>
      </div>
    );
  }

  const images =
    product.images.length > 0
      ? product.images
      : ['/assets/aistudio/file_000000006e7882a7b94e0c34babe8c1c_bc6c6388.png'];
  const wishlisted = isInWishlist(product.id);
  const outOfStock = product.stock <= 0;
  const related = products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!zoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y });
  };

  return (
    <main className="royal-beige-canvas text-[#F6EFE6] py-8 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#E8C58E] hover:text-[#FAF3EA] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Collection</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: 4-Image Gallery & Matched Video framed on Dusty Peach Rose */}
          <div className="lg:col-span-7 space-y-4">
            <div className="card-3d-shell rounded-[12px] p-2.5 sm:p-3">
              <div
                onMouseMove={handleMouseMove}
                onClick={() => !showVideo && setZoomed((z) => !z)}
                className={`relative aspect-[4/3] rounded-[9px] bg-[#2C231B] border border-[#E2BA82]/45 overflow-hidden ${
                  !showVideo ? 'cursor-zoom-in' : ''
                }`}
              >
                {showVideo && product.videoUrl ? (
                  <video
                    src={getOptimizedVideoSrc(product.videoUrl)}
                    poster={getOptimizedVideoPoster(product.videoUrl, images[0])}
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-contain bg-[#241C15]"
                  />
                ) : (
                  <OptimizedPicture
                    src={images[activeMediaIdx] || images[0]}
                    alt={`${product.name} ${product.volume} - ${VIEW_LABELS[activeMediaIdx] || `View ${activeMediaIdx + 1}`}`}
                    priority
                    sizes="(max-width: 1024px) 95vw, 780px"
                    style={
                      zoomed
                        ? {
                            transform: 'scale(1.85)',
                            transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                          }
                        : undefined
                    }
                    className="w-full h-full object-cover transition-transform duration-300 ease-out"
                  />
                )}

                {!showVideo && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoomed((z) => !z);
                    }}
                    aria-label="Toggle image zoom"
                    className="btn-chocolate-secondary absolute bottom-3 right-3 px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase flex items-center gap-1.5 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5 text-[#E8C58E]" />
                    <span>{zoomed ? 'Reset Zoom' : 'Zoom'}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Thumbnails supporting Normal 1, Normal 2, Model Wearing, Product Features & Matched Video */}
            <div className="flex items-start gap-3 overflow-x-auto pb-1">
              {images.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => {
                    setShowVideo(false);
                    setZoomed(false);
                    setActiveMediaIdx(idx);
                  }}
                  className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer group"
                >
                  <div
                    className={`w-20 h-16 rounded-lg border overflow-hidden transition-colors ${
                      !showVideo && activeMediaIdx === idx
                        ? 'border-[#E8C58E] ring-1 ring-[#E8C58E]'
                        : 'border-[#D8B476]/35 group-hover:border-[#E8C58E]/75'
                    }`}
                  >
                    <OptimizedPicture
                      src={imgUrl}
                      alt={`${product.name} ${VIEW_LABELS[idx] || `view ${idx + 1}`}`}
                      thumbOnly
                      sizes="80px"
                      className={`w-full h-full object-cover ${idx === 2 ? 'object-top' : 'object-center'}`}
                    />
                  </div>
                  <span className="text-[10px] tracking-[0.08em] uppercase text-[#E9DDD0]/75">
                    {VIEW_LABELS[idx] || `View ${idx + 1}`}
                  </span>
                </button>
              ))}

              {product.videoUrl && product.videoUrl.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setZoomed(false);
                    setShowVideo(true);
                  }}
                  className="flex flex-col items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <div
                    className={`w-20 h-16 rounded-lg border royal-beige-surface flex flex-col items-center justify-center gap-1 text-[10px] tracking-[0.12em] uppercase ${
                      showVideo
                        ? 'border-[#E8C58E] text-[#E8C58E] ring-1 ring-[#E8C58E]'
                        : 'border-[#D8B476]/35 text-[#E9DDD0]/85 hover:border-[#E8C58E]'
                    }`}
                  >
                    <Play className="w-4 h-4" />
                    <span>Film</span>
                  </div>
                  <span className="text-[10px] tracking-[0.08em] uppercase text-[#E9DDD0]/75">
                    Product Video
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 dusty-peach-card rounded-[12px] p-6 sm:p-8 space-y-6 text-[#160C09]">
            <div className="space-y-2 border-b border-[#2A1713]/20 pb-5">
              <p className="text-xs tracking-[0.18em] uppercase text-[#2A1713] font-semibold">
                {product.genderCategory} · {product.collectionCategory}
              </p>
              <h1 className="font-serif-display font-semibold text-4xl sm:text-5xl text-[#160C09] tracking-[0.06em]">
                {product.name}
              </h1>
              {product.subtitle && (
                <p className="text-sm text-[#2A1713]">{product.subtitle}</p>
              )}

              <div className="pt-3 flex items-baseline justify-between">
                <span className="text-2xl sm:text-3xl font-bold text-[#160C09] tabular-nums">
                  ₹{product.price}
                </span>
                <span className="text-xs tracking-[0.16em] uppercase text-[#2A1713] font-semibold">
                  {product.volume} · {outOfStock ? 'Out of Stock' : `${product.stock} Available`}
                </span>
              </div>
            </div>

            <div className="space-y-3 text-sm text-[#1E100C] leading-relaxed">
              <p>{product.description}</p>
              {product.packagingStyle && (
                <p className="text-xs text-[#2A1713] font-medium">
                  Presentation: {product.packagingStyle}
                </p>
              )}
              {product.verifiedNotes && product.verifiedNotes.trim() && (
                <div className="pt-2 border-t border-[#2A1713]/15">
                  <p className="text-[11px] tracking-[0.16em] uppercase text-[#2A1713] font-semibold mb-1">
                    Fragrance Notes
                  </p>
                  <p className="text-sm text-[#160C09]">{product.verifiedNotes}</p>
                </div>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs tracking-[0.16em] uppercase text-[#2A1713] font-semibold">
                Quantity
              </span>
              <div className="flex items-center rounded-lg border border-[#D8B476]/60 bg-[#43271A]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#FAF1E4] hover:text-[#E8C58E] cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm tabular-nums text-[#FAF1E4]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 flex items-center justify-center text-[#FAF1E4] hover:text-[#E8C58E] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Primary Action Buttons (Rich Chocolate) */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => buyNow(product, quantity)}
                className="btn-chocolate w-full py-3.5 disabled:opacity-40 text-xs font-semibold tracking-[0.2em] uppercase cursor-pointer"
              >
                Buy Now
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addToCart(product, quantity)}
                  className="btn-chocolate-secondary py-3 disabled:opacity-40 text-xs font-medium tracking-[0.16em] uppercase flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  className={`py-3 rounded-lg text-xs font-medium tracking-[0.16em] uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    wishlisted
                      ? 'btn-chocolate text-[#E8C58E]'
                      : 'btn-chocolate-subtle'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
                  <span>{wishlisted ? 'Saved' : 'Add to Wishlist'}</span>
                </button>
              </div>
            </div>

            <p className="text-[11px] text-[#2A1713] font-medium leading-relaxed pt-2 border-t border-[#2A1713]/15">
              Pan-India dispatch available. Non-returnable and non-exchangeable once dispatched,
              subject to applicable consumer protection laws.
            </p>
          </div>
        </div>

        {/* Related Fragrances */}
        {related.length > 0 && (
          <section className="mt-20 pt-14">
            <h2 className="font-serif-display text-3xl text-[#FAF3EA] mb-8 text-center">
              More From HAMED&apos;S ROYAL
            </h2>
            <div
              className={`mx-auto grid grid-cols-1 gap-5 sm:gap-6 ${
                related.length <= 2
                  ? 'sm:grid-cols-2 max-w-3xl'
                  : 'sm:grid-cols-2 lg:grid-cols-3 max-w-5xl'
              }`}
            >
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};
