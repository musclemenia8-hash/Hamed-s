import React, { useMemo, useState } from 'react';
import { getOptimizedImageSet, useNetworkQuality } from '../lib/network';

interface OptimizedPictureProps {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  thumbOnly?: boolean;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
  onError?: () => void;
}

export const OptimizedPicture: React.FC<OptimizedPictureProps> = ({
  src,
  alt,
  className = '',
  sizes = '(max-width: 640px) 48vw, (max-width: 1024px) 45vw, 38vw',
  priority = false,
  thumbOnly = false,
  width,
  height,
  style,
  onError,
}) => {
  const { isSlowConnection } = useNetworkQuality();
  const [loaded, setLoaded] = useState(false);

  const asset = useMemo(() => getOptimizedImageSet(src), [src]);
  const useLightThumb = thumbOnly || (isSlowConnection && !priority);

  const imgSrc = useLightThumb
    ? asset.thumbWebp
    : priority
    ? asset.defaultWebp
    : asset.fallbackSrc;

  return (
    <picture className="block w-full h-full relative">
      {asset.isLocalOptimized && !useLightThumb && asset.avifSrcSet && (
        <source type="image/avif" srcSet={asset.avifSrcSet} sizes={sizes} />
      )}
      {asset.isLocalOptimized && !useLightThumb && asset.webpSrcSet && (
        <source type="image/webp" srcSet={asset.webpSrcSet} sizes={sizes} />
      )}
      {!loaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#473328] via-[#573E31] to-[#3B2A21] skeleton-pulse pointer-events-none"
        />
      )}
      <img
        src={imgSrc}
        alt={alt}
        width={width}
        height={height}
        style={style}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(true);
          onError?.();
        }}
        className={`${className} transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </picture>
  );
};
