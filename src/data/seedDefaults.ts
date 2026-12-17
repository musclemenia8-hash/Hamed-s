import { Category, HomepageSettings, Product, Review } from '../types/store';

export const UPLOADED_BRAND_LOGO = '/assets/aistudio/IMG-20261216-WA0055_9cca3f7d.jpg';

export const HERO_DEFAULT_VIDEOS = [
  '/assets/aistudio/gemini_generated_video_2cf672c9_7d10f2c0.mp4',
  '/assets/aistudio/gemini_generated_video_55192376_b0448180.mp4',
  '/assets/aistudio/gemini_generated_video_e965b05c_a8d16215.mp4',
];

export const HERO_FALLBACK_SLIDES = [
  '/assets/aistudio/file_000000006e7882a7b94e0c34babe8c1c_bc6c6388.png',
  '/assets/aistudio/file_000000009a2c8211abce7cc134b7a092_40f55e05.png',
  '/assets/aistudio/file_00000000cfec8211b6bb0f311fd883a9_5be91510.png',
];

export const INITIAL_ANNOUNCEMENTS: string[] = [
  'PAN INDIA DELIVERY AVAILABLE',
  'DISCOVER YOUR SIGNATURE FRAGRANCE',
  'THE ART OF LUXURY',
  'ELEGANCE IN EVERY DROP',
  "EXPERIENCE THE WORLD OF HAMED'S ROYAL",
];

export const DEFAULT_HOMEPAGE_SETTINGS: HomepageSettings = {
  brandLogoUrl: UPLOADED_BRAND_LOGO,
  announcementMessages: INITIAL_ANNOUNCEMENTS,
  upperBannerHeadline: 'EXCLUSIVE FRAGRANCE EXPERIENCES',
  upperBannerSubtext: "Curated 50 ML signature creations from the house of HAMED'S ROYAL.",
  upperBannerCta: 'Shop Now',
  lowerBannerHeadline: 'YOUR SIGNATURE SCENT AWAITS',
  lowerBannerSubtext: "Explore the world of HAMED'S ROYAL.",
  lowerBannerCta: 'Explore Collection',
  heroVideos: HERO_DEFAULT_VIDEOS,
  midVideoOneUrl: '/assets/aistudio/gemini_generated_video_55192376_b0448180.mp4',
  midVideoTwoUrl: '/assets/aistudio/gemini_generated_video_e965b05c_a8d16215.mp4',
  footerVideoUrl: '/assets/aistudio/gemini_generated_video_2cf672c9_7d10f2c0.mp4',
  instagramHandle: '@hameds.royal',
  instagramUrl: 'https://www.instagram.com/hameds.royal/',
  facebookLabel: "HAMED's Royal",
  facebookUrl: '',
  whatsappNumber: '+91 94235 66924',
  contactEmail: 'concierge@hamedsroyal.com',
  deliveryCharge: 0,
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'zayn',
    name: 'ZAYN',
    subtitle: 'Midnight Signature Edition · For Men',
    genderCategory: "Men's",
    collectionCategory: 'Signature Collection',
    volume: '50 ML',
    price: 550,
    stock: 28,
    description:
      'Housed in deep midnight-teal architectural glass crowned in antique gold, ZAYN embodies calm sophistication and contemporary Arabian luxury in a refined 50 ML Eau de Parfum presentation.',
    verifiedNotes: '',
    dominantColor: 'Midnight Teal & Antique Gold',
    packagingStyle: 'Deep teal glass flacon with sculpted antique gold cap and crest presentation box',
    images: [
      '/assets/aistudio/file_000000006e7882a7b94e0c34babe8c1c_bc6c6388.png',
      '/assets/aistudio/file_000000005498821186a1a46ca2a12efa_08d8b141.png',
      '/assets/aistudio/file_0000000067408211875b89a7d2fc144c_14160a67.png',
      '/assets/aistudio/file_00000000f600820bbc193d8fe13e0376_92d6288c.png',
    ],
    videoUrl: '/assets/aistudio/gemini_generated_video_e965b05c_a8d16215.mp4',
    published: true,
    isBestSeller: true,
    isNewArrival: true,
  },
  {
    id: 'razen',
    name: 'RAZEN',
    subtitle: 'Royal Reserve Edition · For Men',
    genderCategory: "Men's",
    collectionCategory: 'Arabian Fragrances',
    volume: '50 ML',
    price: 590,
    stock: 20,
    description:
      "Encased in luminous warm amber crystal glass with sculpted antique gold detailing, RAZEN brings commanding poise and timeless Arabian character to your personal collection.",
    verifiedNotes: '',
    dominantColor: 'Warm Amber Crystal & Antique Gold',
    packagingStyle: 'Amber crystal square flacon with ornate black-and-gold presentation box',
    images: [
      '/assets/aistudio/file_000000003eb88211b0c8bd022b064856_81835153.png',
      '/assets/aistudio/file_00000000a31482119c96efdf12e2c00c_1b2be82e.png',
      '/assets/aistudio/file_00000000408c8211b44565938276bee4_ffdd16cb.png',
      '/assets/aistudio/file_000000002908820b86ec655a98f5c9e8_914027ed.png',
    ],
    videoUrl: '/assets/aistudio/gemini_generated_video_55192376_b0448180.mp4',
    published: true,
    isBestSeller: true,
    isNewArrival: false,
  },
  {
    id: 'zahra',
    name: 'ZAHRA',
    subtitle: 'Luminous Feminine Edition · For Women',
    genderCategory: "Women's",
    collectionCategory: "Women's Fragrances",
    volume: '50 ML',
    price: 560,
    stock: 24,
    description:
      "Presented in deep sapphire-blue crystal glass with faceted crown accents and brushed antique gold detailing, ZAHRA is crafted for effortless elegance, poised warmth, and refined everyday grace.",
    verifiedNotes: '',
    dominantColor: 'Sapphire Navy & Champagne Gold',
    packagingStyle: 'Sapphire-blue glass flacon with jeweled crystal cap and gold crest box',
    images: [
      '/assets/aistudio/file_000000007e2882118b2b09a1c68c1f3a_b0fb6ce7.png',
      '/assets/aistudio/file_00000000cfec8211b6bb0f311fd883a9_5be91510.png',
      '/assets/aistudio/file_00000000d36c82119ce3c6b6c08a757b_b0c66a50.png',
      '/assets/aistudio/file_00000000a34c820b838cfb6efb4283b7_34aadf75.png',
    ],
    videoUrl: '/assets/aistudio/gemini_generated_video_2cf672c9_7d10f2c0.mp4',
    published: true,
    isBestSeller: false,
    isNewArrival: true,
  },
];

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'mens-fragrances',
    name: "Men's Fragrances",
    slug: 'mens-fragrances',
    description: 'Commanding profiles and structured elegance curated for modern distinction.',
    imageUrl: '/assets/aistudio/file_00000000c79082118ac347110ad5c5c9_fe2a325d.png',
    displayOrder: 1,
  },
  {
    id: 'womens-fragrances',
    name: "Women's Fragrances",
    slug: 'womens-fragrances',
    description: 'Luminous jewel-cut expressions crafted for grace, warmth, and poise.',
    imageUrl: '/assets/aistudio/file_00000000d36c82119ce3c6b6c08a757b_b0c66a50.png',
    displayOrder: 2,
  },
  {
    id: 'unisex-fragrances',
    name: 'Unisex Fragrances',
    slug: 'unisex-fragrances',
    description: 'Balanced signature creations designed beyond convention for any presence.',
    imageUrl: '/assets/aistudio/file_000000007e9c81f8971a1535699cc1dc_c85666fc.png',
    displayOrder: 3,
  },
  {
    id: 'signature-collection',
    name: 'Signature Collection',
    slug: 'signature-collection',
    description: "The defining 50 ML icons of the HAMED'S ROYAL atelier.",
    imageUrl: '/assets/aistudio/file_00000000a43c8211b9c107082a0f35d7_4def47d0.png',
    displayOrder: 4,
  },
  {
    id: 'arabian-fragrances',
    name: 'Arabian Fragrances',
    slug: 'arabian-fragrances',
    description: 'Heritage-inspired compositions honoring classic Arabian luxury.',
    imageUrl: '/assets/aistudio/file_000000009a2c8211abce7cc134b7a092_40f55e05.png',
    displayOrder: 5,
  },
];

export const INITIAL_DEMO_REVIEWS: Review[] = [
  {
    id: 'demo-review-1',
    authorUid: 'demo-author-1',
    customerName: 'Aarav K.',
    productId: 'razen',
    productName: 'RAZEN',
    rating: 5,
    comment: 'The warm amber crystal 50 ML bottle feels substantial in hand and looks extraordinary on my dresser. Refined presentation from unboxing to first wear.',
    reviewDateLabel: 'Sample Review',
    isDemo: true,
  },
  {
    id: 'demo-review-2',
    authorUid: 'demo-author-2',
    customerName: 'Meera S.',
    productId: 'zahra',
    productName: 'ZAHRA',
    rating: 5,
    comment: 'Faceted crystal flacon with understated antique gold detailing. Purchased as an evening signature and received immediate compliments.',
    reviewDateLabel: 'Sample Review',
    isDemo: true,
  },
  {
    id: 'demo-review-3',
    authorUid: 'demo-author-3',
    customerName: 'Farhan M.',
    productId: 'zayn',
    productName: 'ZAYN',
    rating: 5,
    comment: 'Smooth ordering process via WhatsApp and thoughtful Pan-India packaging. ZAYN carries a distinct, poised character.',
    reviewDateLabel: 'Sample Review',
    isDemo: true,
  },
];
