import React, { useEffect, useMemo, useRef, useState } from 'react';
import { HERO_DEFAULT_VIDEOS, HERO_FALLBACK_SLIDES } from '../data/seedDefaults';
import {
  getOptimizedImageSet,
  getOptimizedVideoPoster,
  getOptimizedVideoSrc,
  useNetworkQuality,
} from '../lib/network';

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
  priority?: boolean;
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
  priority = false,
}) => {
  const { isSlowConnection, isLowEndDevice } = useNetworkQuality();
  const skipVideoForSlowNet = isSlowConnection;

  const resolvedSlides = useMemo<MediaSlide[]>(() => {
    const rawList: MediaSlide[] =
      slides && slides.length > 0
        ? slides.filter((s) => Boolean(s.src && s.src.trim()))
        : videos.filter((u) => Boolean(u && u.trim())).length > 0
        ? videos
            .filter((u) => Boolean(u && u.trim()))
            .map((src, idx) => ({
              type: 'video',
              src,
              poster: posterImage || fallbackImages[idx % Math.max(1, fallbackImages.length)],
            }))
        : fallbackImages.map((src) => ({ type: 'image', src }));

    if (skipVideoForSlowNet) {
      return rawList.map((s, idx) => ({
        type: 'image',
        src:
          s.type === 'image'
            ? s.src
            : getOptimizedVideoPoster(
                s.src,
                s.poster || posterImage || fallbackImages[idx % Math.max(1, fallbackImages.length)]
              ),
      }));
    }

    return rawList;
  }, [slides, videos, fallbackImages, posterImage, skipVideoForSlowNet]);

  const totalSlides = resolvedSlides.length;
  const [activeIdx, setActiveIdx] = useState(0);
  const [failedVideoMap, setFailedVideoMap] = useState<Record<number, boolean>>({});
  const [isVisible, setIsVisible] = useState(priority);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '120px 0px' }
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

  // Strictly play ONLY the single active visible video, pause all others
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (!skipVideoForSlowNet && isVisible && idx === safeIdx && !failedVideoMap[idx]) {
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
  }, [safeIdx, totalSlides, failedVideoMap, isVisible, skipVideoForSlowNet]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full aspect-video bg-[#3B3126] overflow-hidden border-y border-[#D8B476]/38 ${heightClass}`}
    >
      {resolvedSlides.map((slide, idx) => {
        const isCurrent = idx === safeIdx;
        const isVideoFailed = Boolean(failedVideoMap[idx]);

        if (slide.type === 'video' && !isVideoFailed && !skipVideoForSlowNet) {
          const shouldAttachSource = isVisible && isCurrent;
          const optimizedVideo = getOptimizedVideoSrc(slide.src);
          const posterWebp = getOptimizedVideoPoster(
            slide.src,
            slide.poster || posterImage || fallbackImages[idx % fallbackImages.length]
          );

          return (
            <video
              key={`vid-${slide.src}-${idx}`}
              ref={(el) => {
                videoRefs.current[idx] = el;
              }}
              src={shouldAttachSource ? optimizedVideo : undefined}
              poster={posterWebp}
              autoPlay={isCurrent && isVisible}
              muted
              loop
              playsInline
              preload={shouldAttachSource ? 'metadata' : 'none'}
              onError={() =>
                setFailedVideoMap((prev) => ({
                  ...prev,
                  [idx]: true,
                }))
              }
              className={`absolute inset-0 w-full h-full object-cover ${
                isLowEndDevice ? '' : 'transition-opacity duration-700 ease-in-out'
              } ${isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
            />
          );
        }

        const rawFallback =
          slide.type === 'image'
            ? slide.src
            : getOptimizedVideoPoster(
                slide.src,
                slide.poster || posterImage || fallbackImages[idx % fallbackImages.length]
              );
        const opt = getOptimizedImageSet(rawFallback);
        const imgSrc = isSlowConnection ? opt.thumbWebp : opt.defaultWebp;

        return (
          <img
            key={`img-${rawFallback}-${idx}`}
            src={imgSrc}
            alt={caption || "HAMED'S ROYAL signature fragrance showcase"}
            referrerPolicy="no-referrer"
            loading={priority && idx === 0 ? 'eager' : 'lazy'}
            decoding="async"
            className={`absolute inset-0 w-full h-full object-cover ${
              isLowEndDevice ? '' : 'transition-opacity duration-700 ease-out'
            } ${isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`}
          />
        );
      })}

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
