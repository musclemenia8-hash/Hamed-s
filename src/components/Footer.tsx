import React from 'react';
import { useStore, formatWhatsAppNumberForLink } from '../context/StoreContext';
import { HERO_DEFAULT_VIDEOS } from '../data/seedDefaults';
import { BrandMark } from './BrandMark';
import { CinematicMediaBlock } from './CinematicMediaBlock';

export const Footer: React.FC = () => {
  const { settings, navigate } = useStore();
  const waHref = `https://wa.me/${formatWhatsAppNumberForLink(settings.whatsappNumber || '+91 94235 66924')}`;
  const footerVideos =
    settings.footerVideoUrl && settings.footerVideoUrl.trim().length > 0
      ? [settings.footerVideoUrl]
      : [HERO_DEFAULT_VIDEOS[0]];

  return (
    <footer className="bg-gradient-to-b from-[#49342A] to-[#3B2921] text-[#FAF3EA]">
      {/* Footer Cinematic Video Showcase */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="rounded-[12px] border border-[#D8B476]/35 overflow-hidden shadow-xl">
          <CinematicMediaBlock
            videos={footerVideos}
            fallbackImages={['/assets/aistudio/file_00000000f5d0821182f5fae3c0b070a6_f8540113.png']}
            label="HAMED'S ROYAL ATELIER"
            caption="THE ART OF LUXURY"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <BrandMark logoUrl={settings.brandLogoUrl} onClick={() => navigate('home')} />
          <p className="text-sm text-[#EFE5D8]/80 leading-relaxed">
            A house of signature Arabian-inspired luxury fragrances and attars, crafted in refined
            50 ML editions with Pan-India delivery.
          </p>

          {/* Social Media Brand Icons (Rich Chocolate Buttons) */}
          <div className="pt-2 space-y-2.5">
            <p className="text-[11px] tracking-[0.18em] uppercase text-[#E2BA82]">
              Connect With Us
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Instagram */}
              <a
                href={settings.instagramUrl || 'https://www.instagram.com/hameds.royal/'}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HAMED'S ROYAL on Instagram"
                className="btn-chocolate-outline flex items-center gap-2 px-3 py-2 text-xs"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4.5" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
                <span>{settings.instagramHandle || '@hameds.royal'}</span>
              </a>

              {/* Facebook */}
              {settings.facebookUrl ? (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="HAMED'S Royal on Facebook"
                  className="btn-chocolate-outline flex items-center gap-2 px-3 py-2 text-xs"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z" />
                  </svg>
                  <span>{settings.facebookLabel || "HAMED's Royal"}</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('contact')}
                  aria-label="HAMED's Royal Facebook page information"
                  className="btn-chocolate-outline flex items-center gap-2 px-3 py-2 text-xs cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z" />
                  </svg>
                  <span>{settings.facebookLabel || "HAMED's Royal"}</span>
                </button>
              )}

              {/* WhatsApp */}
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Order via WhatsApp"
                className="btn-chocolate flex items-center gap-2 px-3 py-2 text-xs font-semibold"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.04 2a9.93 9.93 0 0 0-8.52 15.05L2.4 21.6l4.68-1.1A9.93 9.93 0 1 0 12.04 2zm5.77 14.08c-.24.67-1.4 1.28-1.93 1.36-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.26-4.79-4.18-4.93-4.38-.14-.2-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.59.82 2.02.9 2.16.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.02 1.12 1 2.06 1.31 2.36 1.46.29.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.29.4-.24.67-.15.27.1 1.72.81 2.02.96.29.15.49.22.56.34.07.12.07.7-.17 1.37z" />
                </svg>
                <span className="tabular-nums">{settings.whatsappNumber || '+91 94235 66924'}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-3.5">
          <h4 className="text-xs tracking-[0.2em] uppercase text-[#D8B476]">Quick Links</h4>
          <ul className="space-y-2.5 text-sm text-[#E9DDD0]/80">
            <li>
              <button type="button" onClick={() => navigate('home')} className="hover:text-[#E8C58E] cursor-pointer">
                Home
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('shop', { categoryFilter: 'All', genderFilter: 'All' })} className="hover:text-[#E8C58E] cursor-pointer">
                Shop All
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('shop', { sortBy: 'best_selling' })} className="hover:text-[#E8C58E] cursor-pointer">
                Best Sellers
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('shop', { sortBy: 'newest' })} className="hover:text-[#E8C58E] cursor-pointer">
                New Arrivals
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('orders')} className="hover:text-[#E8C58E] cursor-pointer">
                My Orders
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('contact')} className="hover:text-[#E8C58E] cursor-pointer">
                Contact Us
              </button>
            </li>
          </ul>
        </div>

        {/* Collections */}
        <div className="space-y-3.5">
          <h4 className="text-xs tracking-[0.2em] uppercase text-[#D8B476]">Collections</h4>
          <ul className="space-y-2.5 text-sm text-[#E9DDD0]/80">
            <li>
              <button type="button" onClick={() => navigate('shop', { genderFilter: "Men's", categoryFilter: 'All' })} className="hover:text-[#E8C58E] cursor-pointer">
                Men&apos;s
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('shop', { genderFilter: "Women's", categoryFilter: 'All' })} className="hover:text-[#E8C58E] cursor-pointer">
                Women&apos;s
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('shop', { genderFilter: 'Unisex', categoryFilter: 'All' })} className="hover:text-[#E8C58E] cursor-pointer">
                Unisex
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('shop', { categoryFilter: 'Arabian Fragrances', genderFilter: 'All' })} className="hover:text-[#E8C58E] cursor-pointer">
                Arabian Fragrances
              </button>
            </li>
          </ul>
        </div>

        {/* Customer Policies */}
        <div className="space-y-3.5">
          <h4 className="text-xs tracking-[0.2em] uppercase text-[#D8B476]">Customer Policies</h4>
          <ul className="space-y-2.5 text-sm text-[#E9DDD0]/80">
            <li>
              <button type="button" onClick={() => navigate('policies')} className="hover:text-[#E8C58E] cursor-pointer">
                Shipping Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('policies')} className="hover:text-[#E8C58E] cursor-pointer">
                Privacy Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('policies')} className="hover:text-[#E8C58E] cursor-pointer">
                Terms &amp; Conditions
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('policies')} className="hover:text-[#E8C58E] cursor-pointer">
                No Return Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => navigate('policies')} className="hover:text-[#E8C58E] cursor-pointer">
                No Exchange Policy
              </button>
            </li>
          </ul>
          <p className="text-xs text-[#E9DDD0]/60 leading-relaxed pt-1">
            Fragrances are non-returnable and non-exchangeable once dispatched, subject to
            applicable consumer protection laws and statutory rights.
          </p>
        </div>
      </div>

      <div className="pt-5 pb-32 sm:pb-36 px-4 sm:px-6 lg:px-8 bg-black/10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#E9DDD0]/65">
          <p>&copy; {new Date().getFullYear()} HAMED&apos;S ROYAL. All rights reserved.</p>
          <p className="tracking-[0.16em] uppercase text-[#D8B476]">THE ART OF LUXURY</p>
        </div>
      </div>
    </footer>
  );
};
