import React, { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

interface ShopCatalogSectionProps {
  standalone?: boolean;
}

export const ShopCatalogSection: React.FC<ShopCatalogSectionProps> = ({ standalone = false }) => {
  const {
    products,
    shopCategoryFilter,
    setShopCategoryFilter,
    shopGenderFilter,
    setShopGenderFilter,
    shopSearchQuery,
    setShopSearchQuery,
    shopSortBy,
    setShopSortBy,
  } = useStore();

  const categoryOptions = [
    'All',
    "Men's Fragrances",
    "Women's Fragrances",
    'Unisex Fragrances',
    'Signature Collection',
    'Arabian Fragrances',
  ];

  const genderOptions = ['All', "Men's", "Women's", 'Unisex'];

  const filteredProducts = useMemo(() => {
    const q = shopSearchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCat =
        shopCategoryFilter === 'All' || p.collectionCategory === shopCategoryFilter;
      const matchesGender =
        shopGenderFilter === 'All' || p.genderCategory === shopGenderFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.subtitle || '').toLowerCase().includes(q) ||
        p.collectionCategory.toLowerCase().includes(q) ||
        p.genderCategory.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesGender && matchesQuery;
    });

    return [...list].sort((a, b) => {
      if (shopSortBy === 'price_asc') return a.price - b.price;
      if (shopSortBy === 'price_desc') return b.price - a.price;
      if (shopSortBy === 'best_selling') {
        return Number(b.isBestSeller) - Number(a.isBestSeller);
      }
      return Number(b.isNewArrival) - Number(a.isNewArrival);
    });
  }, [products, shopCategoryFilter, shopGenderFilter, shopSearchQuery, shopSortBy]);

  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    setVisibleCount(6);
  }, [shopCategoryFilter, shopGenderFilter, shopSearchQuery, shopSortBy]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);
  const hasMoreProducts = filteredProducts.length > visibleCount;

  return (
    <section
      id="all-products"
      className={`${standalone ? 'py-12 sm:py-16' : 'py-16 sm:py-20'} max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`}
    >
      <div className="text-center max-w-2xl mx-auto space-y-2 mb-9">
        <p className="text-[11px] tracking-[0.26em] uppercase text-[#E2BA82]">
          THE COMPLETE COLLECTION
        </p>
        <h2 className="font-serif-display text-3xl sm:text-4xl text-[#FAF3EA] tracking-wide">
          All Signature Fragrances
        </h2>
      </div>

      {/* Filter & Sort Controls */}
      <div className="royal-beige-surface rounded-[12px] border border-[#E2BA82]/25 p-4 sm:p-5 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#EBC894] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={shopSearchQuery}
              onChange={(e) => setShopSearchQuery(e.target.value)}
              placeholder="Search fragrances by name, collection, or style..."
              className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/30 pl-10 pr-4 py-2.5 text-sm text-[#FAF3EA] placeholder:text-[#E9DDD0]/45 focus:outline-none focus:border-[#EAB099]"
            />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[#EBC894] shrink-0" />
            <label htmlFor="sort-fragrances" className="sr-only">
              Sort fragrances
            </label>
            <select
              id="sort-fragrances"
              value={shopSortBy}
              onChange={(e) =>
                setShopSortBy(
                  e.target.value as 'newest' | 'best_selling' | 'price_asc' | 'price_desc'
                )
              }
              className="rounded-lg bg-[#352B21] border border-[#E2BA82]/30 px-3.5 py-2.5 text-xs tracking-[0.12em] uppercase text-[#FAF3EA] focus:outline-none focus:border-[#EAB099] cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="best_selling">Best Selling</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category & Gender Filter Rows */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {categoryOptions.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setShopCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-[11px] tracking-[0.12em] uppercase border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  shopCategoryFilter === cat
                    ? 'btn-chocolate font-semibold'
                    : 'btn-chocolate-outline opacity-85 hover:opacity-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {genderOptions.map((gender) => (
              <button
                key={gender}
                type="button"
                onClick={() => setShopGenderFilter(gender)}
                className={`px-3 py-1.5 rounded-lg text-[11px] tracking-[0.12em] uppercase border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  shopGenderFilter === gender
                    ? 'btn-chocolate font-semibold'
                    : 'btn-chocolate-outline opacity-85 hover:opacity-100'
                }`}
              >
                {gender === 'All' ? 'All Collections' : `${gender} Collection`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="royal-beige-surface rounded-[12px] border border-[#D8B476]/30 p-12 text-center space-y-4">
          <p className="font-serif-display text-2xl text-[#FAF3EA]">
            No fragrances match your current filter
          </p>
          <button
            type="button"
            onClick={() => {
              setShopCategoryFilter('All');
              setShopGenderFilter('All');
              setShopSearchQuery('');
            }}
            className="btn-chocolate px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 gap-5 sm:gap-6 mx-auto ${
              displayedProducts.length === 1
                ? 'max-w-sm'
                : displayedProducts.length === 2
                ? 'sm:grid-cols-2 max-w-3xl'
                : displayedProducts.length === 3
                ? 'sm:grid-cols-2 lg:grid-cols-3 max-w-5xl'
                : 'sm:grid-cols-2 lg:grid-cols-4'
            }`}
          >
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {hasMoreProducts && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="btn-chocolate-outline px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase cursor-pointer"
              >
                Load More Fragrances ({filteredProducts.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};
