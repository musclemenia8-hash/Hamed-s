export type GenderCategory = "Men's" | "Women's" | 'Unisex';

export type CollectionCategory =
  | "Men's Fragrances"
  | "Women's Fragrances"
  | "Unisex Fragrances"
  | 'Signature Collection'
  | 'Arabian Fragrances';

export interface Product {
  id: string;
  name: string;
  subtitle?: string;
  genderCategory: GenderCategory;
  collectionCategory: CollectionCategory;
  volume: string;
  price: number;
  stock: number;
  description: string;
  verifiedNotes?: string;
  dominantColor?: string;
  packagingStyle?: string;
  images: string[];
  videoUrl?: string;
  published: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  name: CollectionCategory | string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  updatedAt?: unknown;
}

export interface HomepageSettings {
  brandLogoUrl?: string;
  announcementMessages: string[];
  upperBannerHeadline: string;
  upperBannerSubtext?: string;
  upperBannerCta?: string;
  lowerBannerHeadline: string;
  lowerBannerSubtext?: string;
  lowerBannerCta?: string;
  heroVideos: string[];
  midVideoOneUrl?: string;
  midVideoTwoUrl?: string;
  footerVideoUrl?: string;
  instagramHandle?: string;
  instagramUrl: string;
  facebookLabel?: string;
  facebookUrl?: string;
  whatsappNumber: string;
  contactEmail?: string;
  deliveryCharge: number;
  updatedAt?: unknown;
}

export interface CartEntry {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  volume: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  imageUrl: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'awaiting_confirmation' | 'paid' | 'failed';

export interface Order {
  id: string;
  orderCode: string;
  customerUid: string;
  customerName: string;
  mobile: string;
  houseNumber: string;
  locality: string;
  city: string;
  state: string;
  pinCode: string;
  fullAddress: string;
  itemsSummary: string;
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'PREPAID_WHATSAPP';
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
  items?: OrderItem[];
}

export interface Review {
  id: string;
  authorUid: string;
  customerName: string;
  productId: string;
  productName: string;
  rating: number;
  comment: string;
  reviewDateLabel: string;
  isDemo: boolean;
  createdAt?: unknown;
}

export interface UserPrivateProfile {
  uid: string;
  email?: string;
  mobile?: string;
  houseNumber?: string;
  locality?: string;
  city?: string;
  state?: string;
  pinCode?: string;
}

export interface ProductAnalysisResult {
  detectedName: string;
  subtitle: string;
  genderCategory: GenderCategory;
  collectionCategory: CollectionCategory;
  dominantColor: string;
  packagingStyle: string;
  description: string;
  volumeDetected: string;
}

export type AppView =
  | 'home'
  | 'shop'
  | 'categories'
  | 'product'
  | 'checkout'
  | 'orders'
  | 'account'
  | 'about'
  | 'contact'
  | 'policies'
  | 'coupons'
  | 'admin';
