import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HERO_DEFAULT_VIDEOS, HERO_FALLBACK_SLIDES } from '../data/seedDefaults';

export interface MediaSlide {
  type: 'video' | 'image';
  src: string;
  poster?: string;
}

interface CinematicMediaBlockProps {
  slides?: MediaSlide[];
  videos?: string[];
  fallbackImages?: string[];
  posterImage?: string;
  intervalMs?: number;
  caption?: string;
  label?: string;
  heightClass?: string;
}

export const CinematicMediaBlock: React.FC<CinematicMediaBlockProps> = ({
  slides,
  videos = HERO_DEFAULT_VIDEOS,
  fallbackImages = HERO_FALLBACK_SLIDES,
  posterImage,
  intervalMs = 6000,
  caption,
  label,
  heightClass = '',
}) => {
  const resolvedSlides = useMemo<MediaSlide[]>(() => {
    if (slides && slides.length > 0) {
      return slides.filter((s) => Boolean(s.src && s.src.trim()));
    }
    const validVideos = videos.filter((u) => Boolean(u && u.trim()));
    if (validVideos.length > 0) {
      return validVideos.map((src, idx) => ({
        type: 'video',
        src,
        poster: posterImage || fallbackImages[idx % Math.max(1, fallbackImages.length)],
      }));
    }
    return fallbackImages.map((src) => ({ type: 'image', src }));
  }, [slides, videos, fallbackImages, posterImage]);

  const totalSlides = resolvedSlides.length;
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedVideoMap, setFailedVideoMap] = useState<Record<number, boolean>>({});
  const [isVisible, setIsVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  // Only advance or play videos when block is near/in viewport to ensure ultra-smooth scrolling
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '180px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (totalSlides <= 1 || !isVisible) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % totalSlides);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [totalSlides, intervalMs, isVisible]);

  const safeIdx = totalSlides > 0 ? activeIdx % totalSlides : 0;

  // Play only the active visible video, pause inactive ones, and preload the next slide image
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (isVisible && idx === safeIdx && !failedVideoMap[idx]) {
        try {
          if (vid.currentTime > 0.2 && totalSlides > 1) {
            vid.currentTime = 0;
          }
        } catch {
          // ignore seek errors while metadata loads
        }
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });

    if (isVisible && totalSlides > 1) {
      const nextIdx = (safeIdx + 1) % totalSlides;
      const nextSlide = resolvedSlides[nextIdx];
      if (nextSlide?.type === 'image') {
        const pre = new Image();
        pre.src = nextSlide.src;
      } else if (nextSlide?.poster) {
        const pre = new Image();
        pre.src = nextSlide.poster;
      }
    }
  }, [safeIdx, totalSlides, resolvedSlides, failedVideoMap, isVisible]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-video bg-[#3B3126] overflow-hidden border-y border-[#D8B476]/38 ${heightClass}`}
    >
      {resolvedSlides.map((slide, idx) => {
        const isCurrent = idx === safeIdx;
        const isNext = totalSlides > 1 && idx === (safeIdx + 1) % totalSlides;
        const isPrev = totalSlides > 1 && idx === (safeIdx - 1 + totalSlides) % totalSlides;
        const isVideoFailed = Boolean(failedVideoMap[idx]);

        if (slide.type === 'video' && !isVideoFailed) {
          const shouldAttachSource = isCurrent || isNext || isPrev;
          return (
            <video
              key={`vid-${slide.src}-${idx}`}
              ref={(el) => {
                videoRefs.current[idx] = el;
              }}
              src={shouldAttachSource ? slide.src : undefined}
              poster={slide.poster || posterImage || fallbackImages[idx % fallbackImages.length]}
              autoPlay={isCurrent && isVisible}
              muted
              loop
              playsInline
              preload={isCurrent ? 'auto' : isNext ? 'metadata' : 'none'}
              onError={() =>
                setFailedVideoMap((prev) => ({
                  ...prev,
                  [idx]: true,
                }))
              }
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          );
        }

        const fallbackSrc =
          slide.type === 'image'
            ? slide.src
            : slide.poster || posterImage || fallbackImages[idx % fallbackImages.length];

        return (
          <img
            key={`img-${fallbackSrc}-${idx}`}
            src={fallbackSrc}
            alt={caption || "HAMED'S ROYAL signature fragrance showcase"}
            referrerPolicy="no-referrer"
            decoding="async"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-out ${
              isCurrent ? 'opacity-100 scale-100 z-10' : 'opacity-0 scale-[1.02] z-0 pointer-events-none'
            }`}
          />
        );
      })}

      {/* Subtle warm beige scrim for readable typography */}
      <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#2F251C]/75 via-transparent to-[#2F251C]/15" />

      {(label || caption || totalSlides > 1) && (
        <div className="pointer-events-none absolute bottom-4 left-5 right-5 sm:bottom-8 sm:left-10 z-30 flex items-end justify-between gap-4">
          <div className="max-w-xl">
            {label && (
              <p className="text-[10px] sm:text-xs tracking-[0.26em] uppercase text-[#E8C58E] drop-shadow">
                {label}
              </p>
            )}
            {caption && (
              <p className="font-serif-display text-lg sm:text-2xl text-[#FAF3EA] mt-1 drop-shadow">
                {caption}
              </p>
            )}
          </div>
          {totalSlides > 1 && (
            <div className="flex items-center gap-2 pointer-events-auto">
              {resolvedSlides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Show slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIdx
                      ? 'w-8 bg-[#E8C58E]'
                      : 'w-2.5 bg-[#FAF3EA]/45 hover:bg-[#FAF3EA]/80'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
