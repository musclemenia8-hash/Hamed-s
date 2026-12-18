import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';

export const SearchOverlay: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, products, navigate, setShopSearchQuery } = useStore();
  const [queryText, setQueryText] = useState('');

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.collectionCategory.toLowerCase().includes(q) ||
        p.genderCategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [queryText, products]);

  if (!isSearchOpen) return null;

  const handleViewAllResults = (e: React.FormEvent) => {
    e.preventDefault();
    setShopSearchQuery(queryText);
    navigate('shop', { categoryFilter: 'All', genderFilter: 'All' });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div className="w-full max-w-2xl royal-beige-surface rounded-xl border border-[#E2BA82]/40 shadow-2xl overflow-hidden">
        <form onSubmit={handleViewAllResults} className="flex items-center border-b border-[#E2BA82]/25 px-4 sm:px-6">
          <Search className="w-5 h-5 text-[#EBC894] shrink-0" />
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search ZAYN, RAZEN, ZAHRA, Signature, Arabian..."
            className="w-full bg-transparent px-4 py-4 text-sm sm:text-base text-[#FAF3EA] placeholder:text-[#E9DDD0]/45 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#E9DDD0]/75 hover:text-[#F0BCA7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#F6EFE6]/10">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#E9DDD0]/65">
              No signature fragrances matched &ldquo;{queryText}&rdquo;.
            </div>
          ) : (
            results.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => navigate('product', { productId: product.id })}
                className="w-full px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#D99B84]/15 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-14 h-12 rounded-md overflow-hidden bg-[#241C16] border border-[#E2BA82]/30 shrink-0">
                    <OptimizedPicture
                      src={product.images[0]}
                      alt={product.name}
                      thumbOnly
                      sizes="64px"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-serif-display text-lg text-[#FAF3EA] tracking-wide truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#E9DDD0]/65 truncate">
                      {product.genderCategory} · {product.volume} · {product.collectionCategory}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-[#F0BCA7] tabular-nums shrink-0">
                  ₹{product.price}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="px-5 py-3 royal-beige-band border-t border-[#E2BA82]/20 flex justify-between items-center">
          <span className="text-xs text-[#E9DDD0]/70">
            Press Enter to filter full catalog
          </span>
          <button
            type="button"
            onClick={() => {
              setShopSearchQuery(queryText);
              navigate('shop');
            }}
            className="btn-chocolate px-4 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase cursor-pointer whitespace-nowrap"
          >
            View All Fragrances
          </button>
        </div>
      </div>
    </div>
  );
};
