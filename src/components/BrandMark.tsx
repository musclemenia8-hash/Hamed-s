import React, { useState } from 'react';
import { UPLOADED_BRAND_LOGO } from '../data/seedDefaults';

import { OptimizedPicture } from './OptimizedPicture';

interface BrandMarkProps {
  logoUrl?: string;
  compact?: boolean;
  onClick?: () => void;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ logoUrl, compact = false, onClick }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const resolvedLogo = logoUrl && logoUrl.trim() ? logoUrl.trim() : UPLOADED_BRAND_LOGO;

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 sm:gap-3 text-left group focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E2BA82] cursor-pointer shrink-0"
      aria-label="HAMED'S ROYAL Home"
    >
      {!imgFailed ? (
        <>
          <div
            className={`${
              compact ? 'w-10 h-10' : 'w-12 h-12 sm:w-14 sm:h-14'
            } rounded-lg bg-[#0E0B09] border border-[#D8B476]/75 group-hover:border-[#F0D09A] flex items-center justify-center overflow-hidden shadow-[0_6px_16px_rgba(14,9,6,0.38)] transition-colors shrink-0`}
          >
            <OptimizedPicture
              src={resolvedLogo}
              alt="HAMED'S ROYAL"
              priority={!compact}
              thumbOnly
              sizes="64px"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-contain scale-[1.14] transition-transform duration-300 group-hover:scale-[1.18]"
            />
          </div>
          <div className="flex flex-col leading-none shrink-0">
            <span
              className={`font-serif-display font-medium tracking-[0.2em] text-[#FAF3EA] group-hover:text-[#E8C58E] transition-colors whitespace-nowrap ${
                compact ? 'text-xs sm:text-sm' : 'text-xs sm:text-sm'
              }`}
            >
              HAMED&apos;S ROYAL
            </span>
            {!compact && (
              <span className="hidden sm:block text-[8px] tracking-[0.26em] uppercase text-[#E2BA82]/85 mt-1 whitespace-nowrap">
                THE ART OF LUXURY
              </span>
            )}
          </div>
        </>
      ) : (
        <span
          className={`font-serif-display font-medium tracking-[0.2em] text-[#FAF3EA] group-hover:text-[#E8C58E] transition-colors whitespace-nowrap ${
            compact ? 'text-xs' : 'text-sm'
          }`}
        >
          HAMED&apos;S ROYAL
        </span>
      )}
    </button>
  );
};
