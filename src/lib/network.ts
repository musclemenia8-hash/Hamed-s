import { useEffect, useState } from 'react';

interface NetworkInformationLike {
  effectiveType?: 'slow-2g' | '2g' | '3g' | '4g';
  saveData?: boolean;
  downlink?: number;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

export interface NetworkState {
  isSlowConnection: boolean;
  isLowEndDevice: boolean;
  isOnline: boolean;
  effectiveType: string;
}

function readNetworkSnapshot(): NetworkState {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isSlowConnection: false,
      isLowEndDevice: false,
      isOnline: true,
      effectiveType: '4g',
    };
  }

  const nav = navigator as Navigator & {
    connection?: NetworkInformationLike;
    mozConnection?: NetworkInformationLike;
    webkitConnection?: NetworkInformationLike;
    deviceMemory?: number;
  };

  const conn = nav.connection || nav.mozConnection || nav.webkitConnection;
  const effectiveType = conn?.effectiveType || '4g';
  const saveData = Boolean(conn?.saveData);
  const downlink = typeof conn?.downlink === 'number' ? conn.downlink : 10;
  const isOnline = navigator.onLine !== false;

  const isSlowConnection =
    !isOnline ||
    saveData ||
    effectiveType === 'slow-2g' ||
    effectiveType === '2g' ||
    (effectiveType === '3g' && downlink < 1.3);

  const memory = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 8;
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 8;
  const isLowEndDevice = memory <= 2 || cores <= 2;

  return {
    isSlowConnection,
    isLowEndDevice,
    isOnline,
    effectiveType,
  };
}

export function useNetworkQuality(): NetworkState {
  const [state, setState] = useState<NetworkState>(() => readNetworkSnapshot());

  useEffect(() => {
    const sync = () => {
      const next = readNetworkSnapshot();
      setState(next);
      if (typeof document !== 'undefined') {
        if (next.isSlowConnection || next.isLowEndDevice) {
          document.documentElement.setAttribute('data-network', 'slow');
        } else {
          document.documentElement.removeAttribute('data-network');
        }
      }
    };

    sync();

    const nav = navigator as Navigator & {
      connection?: NetworkInformationLike;
      mozConnection?: NetworkInformationLike;
      webkitConnection?: NetworkInformationLike;
    };
    const conn = nav.connection || nav.mozConnection || nav.webkitConnection;

    conn?.addEventListener?.('change', sync);
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);

    return () => {
      conn?.removeEventListener?.('change', sync);
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  return state;
}

export interface OptimizedImageSet {
  isLocalOptimized: boolean;
  avifSrcSet?: string;
  webpSrcSet?: string;
  thumbWebp: string;
  defaultWebp: string;
  highWebp: string;
  fallbackSrc: string;
}

const PNG_LOCAL_RE = /^\/assets\/aistudio\/([^/]+)\.png$/i;
const LOGO_LOCAL_RE = /^\/assets\/aistudio\/(IMG-[^/]+)\.jpg$/i;
const MP4_LOCAL_RE = /^\/assets\/aistudio\/([^/]+)\.mp4$/i;

export function getOptimizedImageSet(src: string): OptimizedImageSet {
  const clean = (src || '').trim();
  const pngMatch = clean.match(PNG_LOCAL_RE);
  if (pngMatch) {
    const base = pngMatch[1];
    return {
      isLocalOptimized: true,
      avifSrcSet: `/assets/opt/${base}.w420.avif 420w, /assets/opt/${base}.w780.avif 780w`,
      webpSrcSet: `/assets/opt/${base}.w420.webp 420w, /assets/opt/${base}.w780.webp 780w, /assets/opt/${base}.w1200.webp 1200w`,
      thumbWebp: `/assets/opt/${base}.w420.webp`,
      defaultWebp: `/assets/opt/${base}.w780.webp`,
      highWebp: `/assets/opt/${base}.w1200.webp`,
      fallbackSrc: `/assets/opt/${base}.w780.webp`,
    };
  }

  const logoMatch = clean.match(LOGO_LOCAL_RE);
  if (logoMatch) {
    const base = logoMatch[1];
    return {
      isLocalOptimized: true,
      avifSrcSet: `/assets/opt/${base}.w240.avif 240w`,
      webpSrcSet: `/assets/opt/${base}.w240.webp 240w`,
      thumbWebp: `/assets/opt/${base}.w240.webp`,
      defaultWebp: `/assets/opt/${base}.w240.webp`,
      highWebp: `/assets/opt/${base}.w240.webp`,
      fallbackSrc: `/assets/opt/${base}.w240.webp`,
    };
  }

  return {
    isLocalOptimized: false,
    thumbWebp: clean,
    defaultWebp: clean,
    highWebp: clean,
    fallbackSrc: clean,
  };
}

export function getOptimizedVideoSrc(src: string): string {
  const clean = (src || '').trim();
  const match = clean.match(MP4_LOCAL_RE);
  if (match) {
    return `/assets/opt/${match[1]}.mp4`;
  }
  return clean;
}

export function getOptimizedVideoPoster(src: string, fallbackImg?: string): string {
  const clean = (src || '').trim();
  const match = clean.match(MP4_LOCAL_RE);
  if (match) {
    return `/assets/opt/${match[1]}.poster.w780.webp`;
  }
  return fallbackImg ? getOptimizedImageSet(fallbackImg).defaultWebp : '';
}
