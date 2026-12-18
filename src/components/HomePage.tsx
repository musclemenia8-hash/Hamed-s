import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HERO_DEFAULT_VIDEOS, HERO_FALLBACK_SLIDES } from '../data/seedDefaults';
import { CinematicMediaBlock, MediaSlide } from './CinematicMediaBlock';
import { OptimizedPicture } from './OptimizedPicture';
import { ProductCard } from './ProductCard';
import { ReviewsSection } from './ReviewsSection';
import { ShopCatalogSection } from './ShopCatalogSection';

const EDITORIAL_COLLAGE_ITEMS = [
  {
    id: 'collage-zayn',
    productId: 'zayn',
    src: '/assets/aistudio/file_000000006e7882a7b94e0c34babe8c1c_bc6c6388.png',
    alt: "HAMED'S ROYAL ZAYN 50 ML signature teal crystal flacon and gold filigree box",
    spanClass: 'sm:col-span-7',
  },
  {
    id: 'collage-razen-oud',
    productId: 'razen',
    src: '/assets/aistudio/file_000000003eb88211b0c8bd022b064856_81835153.png',
    alt: "HAMED'S ROYAL RAZEN 50 ML warm amber flacon with oud wood presentation",
    spanClass: 'sm:col-span-5',
  },
  {
    id: 'collage-razen-censer',
    productId: 'razen',
    src: '/assets/aistudio/file_00000000a31482119c96efdf12e2c00c_1b2be82e.png',
    alt: "HAMED'S ROYAL RAZEN 50 ML reserve flacon with golden Arabian incense burner",
    spanClass: 'sm:col-span-5',
  },
  {
    id: 'collage-zahra',
    productId: 'zahra',
    src: '/assets/aistudio/file_000000007e2882118b2b09a1c68c1f3a_b0fb6ce7.png',
    alt: "HAMED'S ROYAL ZAHRA 50 ML sapphire crystal flacon with white floral accents",
    spanClass: 'sm:col-span-7',
  },
] as const;

export const HomePage: React.FC = () => {
  const { products, categories, settings, navigate } = useStore();

  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllBestSellers, setShowAllBestSellers] = useState(false);
  const [showAllNewArrivals, setShowAllNewArrivals] = useState(false);

  const visibleCategories = showAllCategories ? categories : categories.slice(0, 2);

  const bestSellers = products.filter((p) => p.isBestSeller);
  const visibleBestSellers = showAllBestSellers ? bestSellers : bestSellers.slice(0, 6);

  const newArrivals = products.filter((p) => p.isNewArrival);
  const visibleNewArrivals = showAllNewArrivals ? newArrivals : newArrivals.slice(0, 6);

  const heroVideosToPlay =
    settings.heroVideos && settings.heroVideos.length > 0
      ? settings.heroVideos
      : HERO_DEFAULT_VIDEOS;

  const heroMixedSlides = useMemo<MediaSlide[]>(() => {
    const slides: MediaSlide[] = [];
    const heroPhotos = [
      HERO_FALLBACK_SLIDES[0],
      HERO_FALLBACK_SLIDES[1],
      HERO_FALLBACK_SLIDES[2],
    ];
    heroVideosToPlay.forEach((vidSrc, idx) => {
      if (vidSrc && vidSrc.trim()) {
        slides.push({
          type: 'video',
          src: vidSrc,
          poster: heroPhotos[idx % heroPhotos.length],
        });
      }
      if (heroPhotos[idx]) {
        slides.push({
          type: 'image',
          src: heroPhotos[idx],
        });
      }
    });
    return slides;
  }, [heroVideosToPlay]);

  const midVideoOne =
    settings.midVideoOneUrl && settings.midVideoOneUrl.trim()
      ? settings.midVideoOneUrl
      : HERO_DEFAULT_VIDEOS[1];

  const midVideoTwo =
    settings.midVideoTwoUrl && settings.midVideoTwoUrl.trim()
      ? settings.midVideoTwoUrl
      : HERO_DEFAULT_VIDEOS[2];

  const handleCategoryClick = (categoryName: string) => {
    if (categoryName === "Men's Fragrances") {
      navigate('shop', { categoryFilter: 'All', genderFilter: "Men's" });
    } else if (categoryName === "Women's Fragrances") {
      navigate('shop', { categoryFilter: 'All', genderFilter: "Women's" });
    } else if (categoryName === 'Unisex Fragrances') {
      navigate('shop', { categoryFilter: 'All', genderFilter: 'Unisex' });
    } else {
      navigate('shop', { categoryFilter: categoryName, genderFilter: 'All' });
    }
  };

  return (
    <main className="royal-beige-canvas text-[#FAF3EA]">
      {/* Compact Editorial Campaign Hero Banner (Peach Rose Finish) */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pt-3 sm:pt-4 pb-1">
        <div className="upper-peach-rose-banner rounded-[12px] px-4 py-2.5 sm:px-7 sm:py-3.5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-1.5 md:gap-6 text-center md:text-left">
            <div className="space-y-0.5">
              <p className="text-[9.5px] sm:text-[10.5px] tracking-[0.24em] uppercase text-[#4B2B1C] font-semibold">
                HAMED&apos;S ROYAL · FINE FRAGRANCE &amp; ATTAR HOUSE
              </p>
              <h1 className="font-serif-display font-semibold text-xl sm:text-2xl lg:text-[26px] text-[#1C0F0B] tracking-[0.09em] leading-tight">
                THE ART OF LUXURY
              </h1>
            </div>
            <p className="font-serif-display italic text-xs sm:text-sm lg:text-[15px] text-[#2F1811] font-medium leading-snug max-w-md md:text-right mx-auto md:mx-0">
              Every fragrance tells a story. Let yours leave an unforgettable impression.
            </p>
          </div>
        </div>
      </section>

      {/* Premium Four-Product Editorial Image Collage + Heading & Short Description */}
      <section
        aria-label="Signature collection editorial showcase"
        className="px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto pt-4 sm:pt-5 pb-4 sm:pb-6"
      >
        <div className="rounded-[12px] overflow-hidden border border-[#E5C180]/38 bg-[#3A2920] p-[6px] sm:p-[10px] shadow-[0_18px_42px_rgba(18,10,6,0.34)]">
          <div className="grid grid-cols-2 sm:grid-cols-12 gap-[6px] sm:gap-[10px]">
            {EDITORIAL_COLLAGE_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate('product', { productId: item.productId })}
                aria-label={`Explore ${item.productId.toUpperCase()} fragrance`}
                className={`group relative ${item.spanClass} aspect-[4/3] sm:aspect-auto sm:h-[235px] md:h-[275px] lg:h-[310px] rounded-[6px] overflow-hidden bg-[#241A15] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C180]`}
              >
                <OptimizedPicture
                  src={item.src}
                  alt={item.alt}
                  priority={idx < 2}
                  sizes="(max-width: 640px) 48vw, (max-width: 1024px) 55vw, 660px"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 sm:mt-6 text-center max-w-2xl mx-auto space-y-2 px-2">
          <h2 className="font-serif-display text-xl sm:text-3xl lg:text-[32px] text-[#FCF7F0] tracking-[0.12em] uppercase leading-snug">
            THE ART OF TIMELESS BEAUTY
          </h2>
          <p className="text-xs sm:text-sm text-[#F1E6D8]/88 leading-relaxed max-w-xl mx-auto">
            Discover exquisite craftsmanship and timeless designs, thoughtfully curated to make
            every moment special.
          </p>
        </div>
      </section>

      {/* Separate Circular Fragrance Category Slider */}
      <section
        aria-label="Fragrance category slider"
        className="pt-4 pb-5 sm:pt-5 sm:pb-7 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
      >
        <div className="flex items-center gap-5 sm:gap-9 overflow-x-auto py-2 lg:justify-center snap-x snap-mandatory">
          {categories.map((cat) => {
            const isPortrait =
              cat.slug === 'mens-fragrances' || cat.slug === 'womens-fragrances';
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.name)}
                className="group flex flex-col items-center gap-2 shrink-0 snap-start cursor-pointer focus:outline-none"
              >
                <div className="w-[74px] h-[74px] sm:w-[88px] sm:h-[88px] rounded-full p-[3px] border border-[#E5C180]/75 group-hover:border-[#F6DBA4] transition-all duration-300 bg-gradient-to-br from-[#E2BA78]/30 to-[#3D2C22] shadow-[0_0_16px_rgba(235,198,136,0.22),0_8px_18px_rgba(22,12,7,0.32)] group-hover:-translate-y-0.5">
                  <div className="w-full h-full rounded-full overflow-hidden bg-[#2E211B]">
                    <OptimizedPicture
                      src={cat.imageUrl}
                      alt={cat.name}
                      thumbOnly
                      sizes="96px"
                      className={`w-full h-full object-cover ${
                        isPortrait ? 'object-top' : 'object-center'
                      } transition-transform duration-500 group-hover:scale-[1.03]`}
                    />
                  </div>
                </div>
                <span className="text-[10.5px] sm:text-[11px] tracking-[0.14em] uppercase text-[#FAF3EA] group-hover:text-[#E8C58E] transition-colors whitespace-nowrap">
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Upper Promotional Banner (Matching Peach Rose Finish + Rich Chocolate CTA) */}
      <section className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-8">
        <div className="relative overflow-hidden upper-peach-rose-banner rounded-[12px] px-5 py-2.5 sm:px-8 sm:py-3 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-4">
          <div className="text-center sm:text-left flex flex-col sm:flex-row sm:items-baseline sm:gap-3">
            <h2 className="font-serif-display font-semibold text-base sm:text-xl tracking-[0.14em] text-[#1C0F0B] leading-tight">
              {settings.upperBannerHeadline || 'EXCLUSIVE FRAGRANCE EXPERIENCES'}
            </h2>
            {settings.upperBannerSubtext && (
              <p className="text-[11px] sm:text-xs text-[#2F1811] font-medium leading-tight">
                {settings.upperBannerSubtext}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="btn-chocolate px-5 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{settings.upperBannerCta || 'Shop Now'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Main Cinematic Hero Banner (6s Video -> Seamless Image Transition) */}
      <section>
        <CinematicMediaBlock
          slides={heroMixedSlides}
          fallbackImages={HERO_FALLBACK_SLIDES}
          intervalMs={6000}
          label="HAMED'S ROYAL · SIGNATURE COLLECTION"
          caption="Crafted for Presence"
        />

        <div className="py-11 sm:py-13 px-4 sm:px-6 lg:px-8 royal-beige-band text-center">
          <div className="max-w-3xl mx-auto space-y-3.5">
            <h2 className="font-serif-display text-2xl sm:text-4xl text-[#FCF7F0] tracking-[0.06em] text-balance">
              MORE THAN A FRAGRANCE.{' '}
              <span className="text-[#E8C58E]">IT&apos;S YOUR IDENTITY.</span>
            </h2>
            <p className="text-sm sm:text-base text-[#EFE5D8]/90 tracking-wide">
              Discover the essence of sophistication with HAMED&apos;S ROYAL.
            </p>
          </div>
        </div>
      </section>

      {/* Shop by Category (Compact 3D Luxury Cards with Rich Dusty Rose Bottom) */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-9">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E8C58E]">
            CURATED CHAPTERS
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#FCF7F0]">
            Shop by Category
          </h2>
        </div>

        <div
          className={`grid grid-cols-1 gap-5 sm:gap-6 mx-auto ${
            showAllCategories
              ? 'sm:grid-cols-2 lg:grid-cols-3 max-w-5xl'
              : 'sm:grid-cols-2 max-w-3xl'
          }`}
        >
          {visibleCategories.map((cat) => {
            const isPortrait =
              cat.slug === 'mens-fragrances' || cat.slug === 'womens-fragrances';
            return (
              <article
                key={cat.id}
                className="group dusty-peach-card rounded-[12px] overflow-hidden flex flex-col"
              >
                <div className="p-2.5 pb-0">
                  <div className="aspect-[4/3] rounded-[9px] bg-[#2B221B] border border-[#E2BA82]/55 overflow-hidden">
                    <OptimizedPicture
                      src={cat.imageUrl}
                      alt={cat.name}
                      sizes="(max-width: 640px) 92vw, 380px"
                      className={`w-full h-full object-cover ${
                        isPortrait ? 'object-top' : 'object-center'
                      } transition-transform duration-500 group-hover:scale-[1.015]`}
                    />
                  </div>
                </div>
                <div className="mt-2.5 p-4 dusty-peach-lower flex-1 flex flex-col justify-between gap-3 text-[#160C09]">
                  <div className="space-y-1">
                    <h3 className="font-serif-display text-xl font-semibold text-[#160C09] tracking-wide">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#2A1713] leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => handleCategoryClick(cat.name)}
                      className="btn-chocolate px-4 py-2 inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase cursor-pointer"
                    >
                      <span>Shop Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {categories.length > 2 && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShowAllCategories((prev) => !prev)}
              className="btn-chocolate-outline px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase cursor-pointer"
            >
              {showAllCategories ? 'Show Fewer Categories' : 'Load More'}
            </button>
          </div>
        )}
      </section>

      {/* Cinematic Video Section 1 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="rounded-[12px] border border-[#D8B476]/38 overflow-hidden shadow-[0_18px_42px_rgba(18,12,7,0.34)]">
          <CinematicMediaBlock
            videos={[midVideoOne]}
            fallbackImages={['/assets/aistudio/file_00000000916081fab646fbb182bc7028_e6af9eda.png']}
            label="ATELIER PRESENTATION"
            caption="Crafted 50 ML Signature Editions"
          />
        </div>
      </section>

      {/* Best Selling Collection (Compact 3D Product Cards) */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-9">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E8C58E]">
            MOST SOUGHT AFTER
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#FCF7F0]">
            Best Selling Collection
          </h2>
        </div>

        {visibleBestSellers.length === 0 ? (
          <p className="text-center text-sm text-[#EFE5D8]/75">
            No fragrances are currently marked as Best Selling.
          </p>
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 sm:gap-6 mx-auto ${
              showAllBestSellers
                ? 'sm:grid-cols-2 lg:grid-cols-3 max-w-5xl'
                : 'sm:grid-cols-2 max-w-3xl'
            }`}
          >
            {visibleBestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {bestSellers.length > 6 && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShowAllBestSellers((prev) => !prev)}
              className="btn-chocolate-outline px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase cursor-pointer"
            >
              {showAllBestSellers ? 'Show Less' : 'Load More'}
            </button>
          </div>
        )}
      </section>

      {/* Cinematic Video Section 2 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="rounded-[12px] border border-[#D8B476]/38 overflow-hidden shadow-[0_18px_42px_rgba(18,12,7,0.34)]">
          <CinematicMediaBlock
            videos={[midVideoTwo]}
            fallbackImages={['/assets/aistudio/file_000000004fdc82118e783b85eb4bb682_93f1c98f.png']}
            label="ARABIAN HERITAGE"
            caption="Elegance in Every Drop"
          />
        </div>
      </section>

      {/* New Arrivals (Compact 3D Product Cards) */}
      <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-9">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E8C58E]">
            RECENT RELEASES
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#FCF7F0]">
            New Arrivals
          </h2>
        </div>

        {visibleNewArrivals.length === 0 ? (
          <p className="text-center text-sm text-[#EFE5D8]/75">
            New fragrance releases will appear here soon.
          </p>
        ) : (
          <div
            className={`grid grid-cols-1 gap-5 sm:gap-6 mx-auto ${
              showAllNewArrivals
                ? 'sm:grid-cols-2 lg:grid-cols-3 max-w-5xl'
                : 'sm:grid-cols-2 max-w-3xl'
            }`}
          >
            {visibleNewArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {newArrivals.length > 6 && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => setShowAllNewArrivals((prev) => !prev)}
              className="btn-chocolate-outline px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase cursor-pointer"
            >
              {showAllNewArrivals ? 'Show Less' : 'Load More'}
            </button>
          </div>
        )}
      </section>

      {/* All Signature Products */}
      <ShopCatalogSection />

      {/* Customer Reviews */}
      <ReviewsSection />

      {/* Final Promotional Banner Immediately Above Footer */}
      <section className="py-12 sm:py-14 px-4 sm:px-6 lg:px-8 royal-beige-band">
        <div className="max-w-7xl mx-auto relative overflow-hidden royal-beige-surface rounded-[12px] border border-[#D8B476]/45 p-8 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-3 text-center lg:text-left max-w-2xl">
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#E8C58E]">
              HAMED&apos;S ROYAL SIGNATURE
            </p>
            <h2 className="font-serif-display text-3xl sm:text-5xl text-[#FCF7F0] tracking-wide text-balance">
              {settings.lowerBannerHeadline || 'YOUR SIGNATURE SCENT AWAITS'}
            </h2>
            <p className="text-sm sm:text-base text-[#EFE5D8]/90">
              {settings.lowerBannerSubtext || "Explore the world of HAMED'S ROYAL."}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('shop')}
            className="btn-chocolate px-8 py-4 text-xs font-semibold tracking-[0.2em] uppercase flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{settings.lowerBannerCta || 'Explore Collection'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </main>
  );
};
