import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testConnection,
} from '../lib/firebase';
import {
  DEFAULT_HOMEPAGE_SETTINGS,
  INITIAL_CATEGORIES,
  INITIAL_DEMO_REVIEWS,
  INITIAL_PRODUCTS,
  UPLOADED_BRAND_LOGO,
} from '../data/seedDefaults';
import {
  AppView,
  CartEntry,
  Category,
  HomepageSettings,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Product,
  Review,
  UserPrivateProfile,
} from '../types/store';

const GUEST_CART_KEY = 'hameds_royal_guest_cart_v1';
const GUEST_WISHLIST_KEY = 'hameds_royal_guest_wishlist_v1';
const CATALOG_CACHE_KEY = 'hameds_royal_catalog_cache_v2';
const CATALOG_CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedCatalogSnapshot {
  ts: number;
  products: Product[];
  categories: Category[];
  settings: HomepageSettings;
  reviews: Review[];
}

function readCachedCatalog(): CachedCatalogSnapshot | null {
  try {
    const raw = localStorage.getItem(CATALOG_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCatalogSnapshot;
    if (!parsed || typeof parsed.ts !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedCatalog(snapshot: Omit<CachedCatalogSnapshot, 'ts'>): void {
  try {
    localStorage.setItem(
      CATALOG_CACHE_KEY,
      JSON.stringify({ ...snapshot, ts: Date.now() })
    );
  } catch {
    // ignore storage quota errors
  }
}

function withTimeout<T>(promise: Promise<T>, ms = 6000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Network request timed out')), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export interface CheckoutFormPayload {
  customerName: string;
  mobile: string;
  houseNumber: string;
  locality: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface CheckoutLine {
  product: Product;
  quantity: number;
}

interface StoreContextValue {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  loadingCatalog: boolean;
  catalogSyncFailed: boolean;
  isCatalogSeeded: boolean;
  products: Product[];
  allAdminProducts: Product[];
  categories: Category[];
  settings: HomepageSettings;
  reviews: Review[];
  cart: CartEntry[];
  wishlist: string[];
  myOrders: Order[];
  adminOrders: Order[];
  privateProfile: UserPrivateProfile | null;

  activeView: AppView;
  selectedProductId: string | null;
  shopCategoryFilter: string;
  shopGenderFilter: string;
  shopSearchQuery: string;
  shopSortBy: 'newest' | 'best_selling' | 'price_asc' | 'price_desc';
  checkoutLines: CheckoutLine[];
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  isMenuOpen: boolean;
  toastMessage: string | null;

  setIsCartOpen: (open: boolean) => void;
  setIsWishlistOpen: (open: boolean) => void;
  setIsSearchOpen: (open: boolean) => void;
  setIsMenuOpen: (open: boolean) => void;
  setShopCategoryFilter: (cat: string) => void;
  setShopGenderFilter: (gender: string) => void;
  setShopSearchQuery: (q: string) => void;
  setShopSortBy: (sort: 'newest' | 'best_selling' | 'price_asc' | 'price_desc') => void;
  showToast: (msg: string) => void;

  navigate: (
    view: AppView,
    opts?: {
      productId?: string;
      categoryFilter?: string;
      genderFilter?: string;
      sortBy?: 'newest' | 'best_selling' | 'price_asc' | 'price_desc';
    }
  ) => void;

  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;

  addToCart: (product: Product, qty?: number) => Promise<void>;
  updateCartQuantity: (productId: string, qty: number) => Promise<void>;
  removeFromCart: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  toggleWishlist: (product: Product) => Promise<void>;
  isInWishlist: (productId: string) => boolean;

  buyNow: (product: Product, qty?: number) => void;
  proceedToCartCheckout: () => void;

  placeOrder: (
    form: CheckoutFormPayload,
    lines: CheckoutLine[],
    fromCart: boolean
  ) => Promise<{ orderId: string; orderCode: string; whatsappUrl: string }>;
  cancelPendingOrder: (orderId: string) => Promise<void>;
  loadOrderItems: (orderId: string) => Promise<OrderItem[]>;

  submitReview: (payload: {
    productId: string;
    productName: string;
    customerName: string;
    rating: number;
    comment: string;
  }) => Promise<void>;

  refreshPublicCatalog: () => Promise<void>;
  refreshOrders: () => Promise<void>;

  // Admin actions
  seedInitialCatalogToFirestore: () => Promise<void>;
  saveProductAdmin: (product: Product, isNew: boolean) => Promise<void>;
  deleteProductAdmin: (productId: string) => Promise<void>;
  saveCategoryAdmin: (category: Category) => Promise<void>;
  saveSettingsAdmin: (nextSettings: HomepageSettings) => Promise<void>;
  updateOrderStatusAdmin: (
    orderId: string,
    orderStatus: OrderStatus,
    paymentStatus: PaymentStatus
  ) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  return cleaned || `item_${Date.now()}`;
}

const CANONICAL_PRODUCT_ORDER = ['zayn', 'razen', 'zahra'];
const DEFAULT_FALLBACK_PRODUCT_IMAGE =
  '/assets/aistudio/file_000000006e7882a7b94e0c34babe8c1c_bc6c6388.png';

function isRemovedProduct(idOrName: string): boolean {
  const lower = idOrName.trim().toLowerCase();
  return lower === 'azlan' || lower.includes('azlan') || lower.includes('aljan');
}

function normalizeProductsList(rawList: Product[]): Product[] {
  const byId = new Map<string, Product>();
  for (const item of rawList) {
    const key = (item.id || item.name || '').trim().toLowerCase();
    if (!key || isRemovedProduct(key) || isRemovedProduct(item.name || '')) continue;
    const canonical = INITIAL_PRODUCTS.find((p) => p.id === key);
    if (canonical) {
      const hasLegacyOrIncomplete =
        !item.images ||
        item.images.length === 0 ||
        item.images.some((u) => u.startsWith('/src/assets/images/')) ||
        (canonical.images.length === 4 && item.images.length < 4);
      byId.set(canonical.id, {
        ...item,
        id: canonical.id,
        name: canonical.name,
        genderCategory: canonical.genderCategory,
        collectionCategory: canonical.collectionCategory,
        images: hasLegacyOrIncomplete ? canonical.images : item.images,
        videoUrl: canonical.videoUrl || '',
      });
    } else if (CANONICAL_PRODUCT_ORDER.includes(key)) {
      byId.set(key, item);
    }
  }

  for (const canonical of INITIAL_PRODUCTS) {
    if (!byId.has(canonical.id)) {
      byId.set(canonical.id, canonical);
    }
  }

  return CANONICAL_PRODUCT_ORDER.map((id) => byId.get(id)).filter((x): x is Product => Boolean(x));
}

function normalizeCategoriesList(rawCats: Category[]): Category[] {
  return rawCats
    .filter(
      (cat) =>
        !cat.name.toLowerCase().includes('aljan') &&
        !cat.slug.toLowerCase().includes('aljan') &&
        !cat.id.toLowerCase().includes('aljan')
    )
    .map((cat) => {
      const canonical = INITIAL_CATEGORIES.find((c) => c.id === cat.id || c.slug === cat.slug);
      if (canonical && (!cat.imageUrl || cat.imageUrl.startsWith('/src/assets/images/'))) {
        return { ...cat, imageUrl: canonical.imageUrl };
      }
      return cat;
    });
}

export function formatWhatsAppNumberForLink(num: string): string {
  const digits = num.replace(/[^0-9]/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits || '919423566924';
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const initialCache = useMemo(() => readCachedCatalog(), []);
  const [loadingCatalog, setLoadingCatalog] = useState(false);
  const [catalogSyncFailed, setCatalogSyncFailed] = useState(false);
  const [isCatalogSeeded, setIsCatalogSeeded] = useState(false);
  const [products, setProducts] = useState<Product[]>(() =>
    initialCache?.products?.length ? normalizeProductsList(initialCache.products) : INITIAL_PRODUCTS
  );
  const [allAdminProducts, setAllAdminProducts] = useState<Product[]>(() =>
    initialCache?.products?.length ? normalizeProductsList(initialCache.products) : INITIAL_PRODUCTS
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    initialCache?.categories?.length ? normalizeCategoriesList(initialCache.categories) : INITIAL_CATEGORIES
  );
  const [settings, setSettings] = useState<HomepageSettings>(() =>
    initialCache?.settings
      ? {
          ...DEFAULT_HOMEPAGE_SETTINGS,
          ...initialCache.settings,
          brandLogoUrl:
            initialCache.settings.brandLogoUrl?.trim() || UPLOADED_BRAND_LOGO,
        }
      : DEFAULT_HOMEPAGE_SETTINGS
  );
  const [reviews, setReviews] = useState<Review[]>(() =>
    initialCache?.reviews?.length ? initialCache.reviews : INITIAL_DEMO_REVIEWS
  );

  const [cart, setCart] = useState<CartEntry[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_CART_KEY);
      return saved ? (JSON.parse(saved) as CartEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_WISHLIST_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [adminOrders, setAdminOrders] = useState<Order[]>([]);
  const [privateProfile, setPrivateProfile] = useState<UserPrivateProfile | null>(null);

  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [shopCategoryFilter, setShopCategoryFilter] = useState<string>('All');
  const [shopGenderFilter, setShopGenderFilter] = useState<string>('All');
  const [shopSearchQuery, setShopSearchQuery] = useState<string>('');
  const [shopSortBy, setShopSortBy] = useState<
    'newest' | 'best_selling' | 'price_asc' | 'price_desc'
  >('newest');
  const [checkoutLines, setCheckoutLines] = useState<CheckoutLine[]>([]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    const t = setTimeout(() => {
      testConnection();
    }, 3500);
    return () => clearTimeout(t);
  }, []);

  const refreshPublicCatalog = useCallback(async (forceRefresh = false) => {
    const cached = readCachedCatalog();
    if (!forceRefresh && cached && Date.now() - cached.ts < CATALOG_CACHE_TTL_MS) {
      setLoadingCatalog(false);
      return;
    }

    setCatalogSyncFailed(false);
    try {
      const prodQuery = query(
        collection(db, 'products'),
        where('published', '==', true),
        limit(50)
      );
      const catQuery = query(
        collection(db, 'categories'),
        orderBy('displayOrder', 'asc'),
        limit(20)
      );
      const revQuery = query(collection(db, 'reviews'), limit(50));

      const [prodRes, catRes, settingsRes, revRes] = await withTimeout(
        Promise.allSettled([
          getDocs(prodQuery),
          getDocs(catQuery),
          getDoc(doc(db, 'homepage_settings', 'main')),
          getDocs(revQuery),
        ]),
        5500
      );

      let nextProducts = INITIAL_PRODUCTS;
      let nextCategories = INITIAL_CATEGORIES;
      let nextSettings = DEFAULT_HOMEPAGE_SETTINGS;
      let nextReviews = INITIAL_DEMO_REVIEWS;

      if (prodRes.status === 'fulfilled' && !prodRes.value.empty) {
        nextProducts = normalizeProductsList(prodRes.value.docs.map((d) => d.data() as Product));
        setIsCatalogSeeded(true);
      } else if (prodRes.status === 'fulfilled') {
        setIsCatalogSeeded(false);
      }
      setProducts(nextProducts);

      if (catRes.status === 'fulfilled' && !catRes.value.empty) {
        nextCategories = normalizeCategoriesList(catRes.value.docs.map((d) => d.data() as Category));
      }
      setCategories(nextCategories);

      if (settingsRes.status === 'fulfilled' && settingsRes.value.exists()) {
        const loadedSettings = settingsRes.value.data() as HomepageSettings;
        nextSettings = {
          ...DEFAULT_HOMEPAGE_SETTINGS,
          ...loadedSettings,
          brandLogoUrl:
            loadedSettings.brandLogoUrl && loadedSettings.brandLogoUrl.trim()
              ? loadedSettings.brandLogoUrl
              : UPLOADED_BRAND_LOGO,
        };
      }
      setSettings(nextSettings);

      if (revRes.status === 'fulfilled' && !revRes.value.empty) {
        const cleanedReviews = revRes.value.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Review, 'id'>),
          }))
          .filter(
            (r) =>
              !isRemovedProduct(r.productId || '') && !isRemovedProduct(r.productName || '')
          );
        nextReviews = cleanedReviews.length > 0 ? cleanedReviews : INITIAL_DEMO_REVIEWS;
      }
      setReviews(nextReviews);

      const allFailed =
        prodRes.status === 'rejected' &&
        catRes.status === 'rejected' &&
        settingsRes.status === 'rejected';
      if (allFailed) {
        setCatalogSyncFailed(true);
      } else {
        writeCachedCatalog({
          products: nextProducts,
          categories: nextCategories,
          settings: nextSettings,
          reviews: nextReviews,
        });
      }
    } catch (error) {
      console.error('Error loading public storefront data:', error);
      setCatalogSyncFailed(true);
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicCatalog(false);
  }, [refreshPublicCatalog]);

  const loadUserScopedData = useCallback(
    async (firebaseUser: User, adminFlag: boolean) => {
      const uid = firebaseUser.uid;
      try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid,
            displayName: firebaseUser.displayName || 'Valued Guest',
            photoURL: firebaseUser.photoURL || '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const privSnap = await getDoc(doc(db, 'users', uid, 'private', 'info'));
        if (privSnap.exists()) {
          setPrivateProfile(privSnap.data() as UserPrivateProfile);
        } else {
          setPrivateProfile({ uid, email: firebaseUser.email || '' });
        }

        const cartSnap = await getDocs(query(collection(db, 'users', uid, 'cart'), limit(50)));
        const fsCart: CartEntry[] = cartSnap.docs.map((d) => ({
          productId: (d.data() as { productId: string }).productId,
          quantity: (d.data() as { quantity: number }).quantity,
        }));

        // Merge guest cart if present
        let guestCart: CartEntry[] = [];
        try {
          const raw = localStorage.getItem(GUEST_CART_KEY);
          if (raw) guestCart = JSON.parse(raw) as CartEntry[];
        } catch {
          guestCart = [];
        }

        if (guestCart.length > 0) {
          const mergedMap = new Map<string, number>();
          fsCart.forEach((item) => mergedMap.set(item.productId, item.quantity));
          const batch = writeBatch(db);
          for (const g of guestCart) {
            const nextQty = Math.min(20, (mergedMap.get(g.productId) || 0) + g.quantity);
            mergedMap.set(g.productId, nextQty);
            batch.set(doc(db, 'users', uid, 'cart', sanitizeId(g.productId)), {
              productId: g.productId,
              quantity: nextQty,
              updatedAt: serverTimestamp(),
            });
          }
          await batch.commit();
          localStorage.removeItem(GUEST_CART_KEY);
          setCart(Array.from(mergedMap.entries()).map(([productId, quantity]) => ({ productId, quantity })));
        } else {
          setCart(fsCart);
        }

        const wishSnap = await getDocs(query(collection(db, 'users', uid, 'wishlist'), limit(50)));
        const fsWish = wishSnap.docs.map((d) => d.id);
        setWishlist(fsWish);

        const myOrdersSnap = await getDocs(
          query(collection(db, 'orders'), where('customerUid', '==', uid), limit(30))
        );
        setMyOrders(
          myOrdersSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Order, 'id'>),
          }))
        );

        if (adminFlag) {
          const allProdSnap = await getDocs(query(collection(db, 'products'), limit(50)));
          if (!allProdSnap.empty) {
            setAllAdminProducts(normalizeProductsList(allProdSnap.docs.map((d) => d.data() as Product)));
          } else {
            setAllAdminProducts(INITIAL_PRODUCTS);
          }
          const allOrdersSnap = await getDocs(query(collection(db, 'orders'), limit(50)));
          setAdminOrders(
            allOrdersSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<Order, 'id'>),
            }))
          );
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${uid}`);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        let adminFlag =
          Boolean(firebaseUser.emailVerified) &&
          firebaseUser.email === BOOTSTRAPPED_ADMIN_EMAIL;
        if (!adminFlag && firebaseUser.emailVerified) {
          try {
            const adminDoc = await getDoc(doc(db, 'admins', firebaseUser.uid));
            if (adminDoc.exists()) adminFlag = true;
          } catch {
            adminFlag = false;
          }
        }
        setIsAdmin(adminFlag);
        setAuthReady(true);
        loadUserScopedData(firebaseUser, adminFlag).catch((e) => console.error(e));
      } else {
        setIsAdmin(false);
        setMyOrders([]);
        setAdminOrders([]);
        setPrivateProfile(null);
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, [loadUserScopedData]);

  const refreshOrders = useCallback(async () => {
    if (!user) return;
    try {
      const myOrdersSnap = await getDocs(
        query(collection(db, 'orders'), where('customerUid', '==', user.uid), limit(30))
      );
      setMyOrders(
        myOrdersSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Order, 'id'>),
        }))
      );
      if (isAdmin) {
        const allOrdersSnap = await getDocs(query(collection(db, 'orders'), limit(50)));
        setAdminOrders(
          allOrdersSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<Order, 'id'>),
          }))
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }
  }, [user, isAdmin]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      showToast(`Welcome, ${res.user.displayName || "HAMED'S ROYAL Guest"}`);
      return res.user;
    } catch (error) {
      console.error('Sign in failed:', error);
      showToast('Sign-in was cancelled or blocked. Please try again.');
      return null;
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setCart([]);
    setWishlist([]);
    localStorage.removeItem(GUEST_CART_KEY);
    localStorage.removeItem(GUEST_WISHLIST_KEY);
    if (activeView === 'admin') setActiveView('home');
    showToast('Signed out');
  }, [activeView, showToast]);

  const navigate = useCallback(
    (
      view: AppView,
      opts?: {
        productId?: string;
        categoryFilter?: string;
        genderFilter?: string;
        sortBy?: 'newest' | 'best_selling' | 'price_asc' | 'price_desc';
      }
    ) => {
      setIsMenuOpen(false);
      setIsSearchOpen(false);
      setIsCartOpen(false);
      setIsWishlistOpen(false);

      if (opts?.productId !== undefined) setSelectedProductId(opts.productId);
      if (opts?.categoryFilter !== undefined) setShopCategoryFilter(opts.categoryFilter);
      if (opts?.genderFilter !== undefined) setShopGenderFilter(opts.genderFilter);
      if (opts?.sortBy !== undefined) setShopSortBy(opts.sortBy);

      setActiveView(view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const persistGuestCart = (next: CartEntry[]) => {
    try {
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const addToCart = useCallback(
    async (product: Product, qty = 1) => {
      const safeQty = Math.max(1, Math.min(20, qty));
      const existingItem = cart.find((c) => c.productId === product.id);
      const nextQty = Math.min(20, (existingItem?.quantity || 0) + safeQty);

      const nextCart = existingItem
        ? cart.map((c) => (c.productId === product.id ? { ...c, quantity: nextQty } : c))
        : [...cart, { productId: product.id, quantity: nextQty }];

      setCart(nextCart);
      showToast(`${product.name} (${product.volume}) added to bag`);

      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'cart', sanitizeId(product.id)), {
            productId: product.id,
            quantity: nextQty,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}/cart/${product.id}`);
        }
      } else {
        persistGuestCart(nextCart);
      }
    },
    [cart, user, showToast]
  );

  const updateCartQuantity = useCallback(
    async (productId: string, qty: number) => {
      if (qty <= 0) {
        const filtered = cart.filter((c) => c.productId !== productId);
        setCart(filtered);
        if (user) {
          try {
            await deleteDoc(doc(db, 'users', user.uid, 'cart', sanitizeId(productId)));
          } catch (error) {
            handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/cart/${productId}`);
          }
        } else {
          persistGuestCart(filtered);
        }
        return;
      }

      const safeQty = Math.min(20, qty);
      const nextCart = cart.map((c) =>
        c.productId === productId ? { ...c, quantity: safeQty } : c
      );
      setCart(nextCart);

      if (user) {
        try {
          await updateDoc(doc(db, 'users', user.uid, 'cart', sanitizeId(productId)), {
            quantity: safeQty,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}/cart/${productId}`);
        }
      } else {
        persistGuestCart(nextCart);
      }
    },
    [cart, user]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      const nextCart = cart.filter((c) => c.productId !== productId);
      setCart(nextCart);
      if (user) {
        try {
          await deleteDoc(doc(db, 'users', user.uid, 'cart', sanitizeId(productId)));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/cart/${productId}`);
        }
      } else {
        persistGuestCart(nextCart);
      }
    },
    [cart, user]
  );

  const clearCart = useCallback(async () => {
    const prev = [...cart];
    setCart([]);
    localStorage.removeItem(GUEST_CART_KEY);
    if (user && prev.length > 0) {
      try {
        const batch = writeBatch(db);
        prev.forEach((item) => {
          batch.delete(doc(db, 'users', user.uid, 'cart', sanitizeId(item.productId)));
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/cart`);
      }
    }
  }, [cart, user]);

  const toggleWishlist = useCallback(
    async (product: Product) => {
      const exists = wishlist.includes(product.id);
      const nextWishlist = exists
        ? wishlist.filter((id) => id !== product.id)
        : [...wishlist, product.id];
      setWishlist(nextWishlist);
      showToast(exists ? `${product.name} removed from wishlist` : `${product.name} saved to wishlist`);

      if (user) {
        const ref = doc(db, 'users', user.uid, 'wishlist', sanitizeId(product.id));
        try {
          if (exists) {
            await deleteDoc(ref);
          } else {
            await setDoc(ref, {
              productId: product.id,
              createdAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(
            error,
            exists ? OperationType.DELETE : OperationType.CREATE,
            `users/${user.uid}/wishlist/${product.id}`
          );
        }
      } else {
        try {
          localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(nextWishlist));
        } catch {
          // ignore
        }
      }
    },
    [wishlist, user, showToast]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const buyNow = useCallback(
    (product: Product, qty = 1) => {
      setCheckoutLines([{ product, quantity: Math.max(1, Math.min(20, qty)) }]);
      setIsCartOpen(false);
      setIsWishlistOpen(false);
      setActiveView('checkout');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const proceedToCartCheckout = useCallback(() => {
    const lines: CheckoutLine[] = cart
      .map((entry) => {
        const p = products.find((item) => item.id === entry.productId);
        return p ? { product: p, quantity: entry.quantity } : null;
      })
      .filter((x): x is CheckoutLine => x !== null);

    if (lines.length === 0) {
      showToast('Your shopping bag is currently empty.');
      return;
    }
    setCheckoutLines(lines);
    setIsCartOpen(false);
    setActiveView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [cart, products, showToast]);

  const placeOrder = useCallback(
    async (form: CheckoutFormPayload, lines: CheckoutLine[], fromCart: boolean) => {
      if (!auth.currentUser) {
        throw new Error('Please sign in with Google to confirm and save your order.');
      }
      const uid = auth.currentUser.uid;
      const now = new Date();
      const yyyymmdd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
        now.getDate()
      ).padStart(2, '0')}`;
      const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      const orderCode = `HR-${yyyymmdd}-${suffix}`;
      const orderId = sanitizeId(orderCode);

      const subtotal = lines.reduce((acc, l) => acc + l.product.price * l.quantity, 0);
      const deliveryCharge = Number(settings.deliveryCharge || 0);
      const totalAmount = subtotal + deliveryCharge;
      const itemCount = lines.reduce((acc, l) => acc + l.quantity, 0);

      const fullAddress = `${form.houseNumber.trim()}, ${form.locality.trim()}, ${form.city.trim()}, ${form.state.trim()} - ${form.pinCode.trim()}`;
      const itemsSummary = lines
        .map((l) => `${l.product.name} (${l.product.volume}) x${l.quantity}`)
        .join(', ');

      try {
        const batch = writeBatch(db);
        const orderRef = doc(db, 'orders', orderId);
        batch.set(orderRef, {
          orderCode,
          customerUid: uid,
          customerName: form.customerName.trim().slice(0, 120),
          mobile: form.mobile.trim().slice(0, 20),
          houseNumber: form.houseNumber.trim().slice(0, 100),
          locality: form.locality.trim().slice(0, 160),
          city: form.city.trim().slice(0, 100),
          state: form.state.trim().slice(0, 100),
          pinCode: form.pinCode.trim().slice(0, 12),
          fullAddress: fullAddress.slice(0, 500),
          itemsSummary: itemsSummary.slice(0, 1000),
          itemCount,
          subtotal,
          deliveryCharge,
          totalAmount,
          paymentMethod: 'PREPAID_WHATSAPP',
          paymentStatus: 'awaiting_confirmation',
          orderStatus: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        lines.forEach((l, idx) => {
          const itemRef = doc(db, 'orders', orderId, 'items', `item_${idx + 1}`);
          batch.set(itemRef, {
            productId: l.product.id,
            productName: l.product.name.slice(0, 120),
            volume: l.product.volume.slice(0, 32),
            quantity: l.quantity,
            unitPrice: l.product.price,
            lineTotal: l.product.price * l.quantity,
            imageUrl: l.product.images[0] || DEFAULT_FALLBACK_PRODUCT_IMAGE,
          });
        });

        batch.set(doc(db, 'users', uid, 'private', 'info'), {
          uid,
          email: auth.currentUser.email || '',
          mobile: form.mobile.trim().slice(0, 20),
          houseNumber: form.houseNumber.trim().slice(0, 100),
          locality: form.locality.trim().slice(0, 160),
          city: form.city.trim().slice(0, 100),
          state: form.state.trim().slice(0, 100),
          pinCode: form.pinCode.trim().slice(0, 12),
          updatedAt: serverTimestamp(),
        });

        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
      }

      if (fromCart) {
        await clearCart();
      }

      await refreshOrders();

      const productLinesText = lines
        .map(
          (l) =>
            `• ${l.product.name} (${l.product.volume}) × ${l.quantity} — ₹${l.product.price * l.quantity}`
        )
        .join('\n');

      const waMessage = [
        `*HAMED'S ROYAL – NEW ORDER*`,
        `Order ID: *${orderCode}*`,
        ``,
        `*Customer Details*`,
        `Name: ${form.customerName.trim()}`,
        `Mobile: ${form.mobile.trim()}`,
        `Delivery Address: ${fullAddress}`,
        ``,
        `*Order Items*`,
        productLinesText,
        ``,
        `Subtotal: ₹${subtotal}`,
        `Delivery Charges: ₹${deliveryCharge}`,
        `*Final Amount: ₹${totalAmount}*`,
        `Payment Option: Prepaid (Awaiting Confirmation)`,
      ].join('\n');

      const waDigits = formatWhatsAppNumberForLink(settings.whatsappNumber || '+91 94235 66924');
      const whatsappUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(waMessage)}`;

      return { orderId, orderCode, whatsappUrl };
    },
    [settings.deliveryCharge, settings.whatsappNumber, clearCart, refreshOrders]
  );

  const cancelPendingOrder = useCallback(
    async (orderId: string) => {
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          orderStatus: 'cancelled',
          updatedAt: serverTimestamp(),
        });
        showToast('Order cancelled');
        await refreshOrders();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [refreshOrders, showToast]
  );

  const loadOrderItems = useCallback(async (orderId: string): Promise<OrderItem[]> => {
    try {
      const snap = await getDocs(collection(db, 'orders', orderId, 'items'));
      return snap.docs.map((d) => d.data() as OrderItem);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `orders/${orderId}/items`);
    }
  }, []);

  const submitReview = useCallback(
    async (payload: {
      productId: string;
      productName: string;
      customerName: string;
      rating: number;
      comment: string;
    }) => {
      if (!auth.currentUser) {
        throw new Error('Please sign in with Google to post a customer review.');
      }
      const revId = `rev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const dateLabel = new Date().toLocaleDateString('en-IN', {
        month: 'short',
        year: 'numeric',
      });
      try {
        await setDoc(doc(db, 'reviews', revId), {
          authorUid: auth.currentUser.uid,
          customerName: payload.customerName.trim().slice(0, 100),
          productId: payload.productId,
          productName: payload.productName.slice(0, 120),
          rating: Math.max(1, Math.min(5, Math.round(payload.rating))),
          comment: payload.comment.trim().slice(0, 1000),
          reviewDateLabel: dateLabel,
          isDemo: false,
          createdAt: serverTimestamp(),
        });
        showToast('Thank you for sharing your review.');
        await refreshPublicCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `reviews/${revId}`);
      }
    },
    [refreshPublicCatalog, showToast]
  );

  const seedInitialCatalogToFirestore = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const batch = writeBatch(db);
      for (const p of INITIAL_PRODUCTS) {
        batch.set(doc(db, 'products', p.id), {
          ...p,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const c of INITIAL_CATEGORIES) {
        batch.set(doc(db, 'categories', c.id), {
          ...c,
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'homepage_settings', 'main'), {
        ...DEFAULT_HOMEPAGE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      for (const r of INITIAL_DEMO_REVIEWS) {
        batch.set(doc(db, 'reviews', r.id), {
          authorUid: r.authorUid,
          customerName: r.customerName,
          productId: r.productId,
          productName: r.productName,
          rating: r.rating,
          comment: r.comment,
          reviewDateLabel: r.reviewDateLabel,
          isDemo: true,
          createdAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setIsCatalogSeeded(true);
      await refreshPublicCatalog();
      const allProdSnap = await getDocs(query(collection(db, 'products'), limit(50)));
      if (!allProdSnap.empty) {
        setAllAdminProducts(allProdSnap.docs.map((d) => d.data() as Product));
      }
      showToast('Starter catalog and storefront settings published to Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products/seed');
    }
  }, [isAdmin, refreshPublicCatalog, showToast]);

  const saveProductAdmin = useCallback(
    async (product: Product, isNew: boolean) => {
      if (!isAdmin) throw new Error('Admin authorization required.');
      const cleanId = sanitizeId(product.id || product.name.toLowerCase().replace(/\s+/g, '-'));
      const docRef = doc(db, 'products', cleanId);
      const existingSnap = isNew ? null : await getDoc(docRef);

      const payload = {
        id: cleanId,
        name: product.name.trim().slice(0, 120),
        subtitle: (product.subtitle || '').trim().slice(0, 160),
        genderCategory: product.genderCategory,
        collectionCategory: product.collectionCategory,
        volume: (product.volume || '50 ML').trim().slice(0, 32),
        price: Number(product.price),
        stock: Math.max(0, Math.round(Number(product.stock))),
        description: product.description.trim().slice(0, 2000),
        verifiedNotes: (product.verifiedNotes || '').trim().slice(0, 500),
        dominantColor: (product.dominantColor || '').trim().slice(0, 64),
        packagingStyle: (product.packagingStyle || '').trim().slice(0, 160),
        images: product.images.length > 0 ? product.images.slice(0, 10) : [DEFAULT_FALLBACK_PRODUCT_IMAGE],
        videoUrl: (product.videoUrl || '').trim().slice(0, 600),
        published: Boolean(product.published),
        isBestSeller: Boolean(product.isBestSeller),
        isNewArrival: Boolean(product.isNewArrival),
        createdAt: existingSnap?.exists() ? existingSnap.data().createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      try {
        await setDoc(docRef, payload);
        showToast(`${payload.name} saved.`);
        await refreshPublicCatalog();
        const allProdSnap = await getDocs(query(collection(db, 'products'), limit(50)));
        if (!allProdSnap.empty) {
          setAllAdminProducts(allProdSnap.docs.map((d) => d.data() as Product));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `products/${cleanId}`);
      }
    },
    [isAdmin, refreshPublicCatalog, showToast]
  );

  const deleteProductAdmin = useCallback(
    async (productId: string) => {
      if (!isAdmin) return;
      try {
        await deleteDoc(doc(db, 'products', productId));
        showToast('Product deleted.');
        await refreshPublicCatalog();
        const allProdSnap = await getDocs(query(collection(db, 'products'), limit(50)));
        setAllAdminProducts(
          allProdSnap.empty ? [] : allProdSnap.docs.map((d) => d.data() as Product)
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
      }
    },
    [isAdmin, refreshPublicCatalog, showToast]
  );

  const saveCategoryAdmin = useCallback(
    async (category: Category) => {
      if (!isAdmin) return;
      const cleanId = sanitizeId(category.id);
      try {
        await setDoc(doc(db, 'categories', cleanId), {
          id: cleanId,
          name: category.name.trim().slice(0, 100),
          slug: category.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 80),
          description: category.description.trim().slice(0, 400),
          imageUrl: category.imageUrl.trim().slice(0, 600),
          displayOrder: Math.round(Number(category.displayOrder)),
          updatedAt: serverTimestamp(),
        });
        showToast(`Category "${category.name}" updated.`);
        await refreshPublicCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `categories/${cleanId}`);
      }
    },
    [isAdmin, refreshPublicCatalog, showToast]
  );

  const saveSettingsAdmin = useCallback(
    async (nextSettings: HomepageSettings) => {
      if (!isAdmin) return;
      try {
        await setDoc(doc(db, 'homepage_settings', 'main'), {
          brandLogoUrl: (nextSettings.brandLogoUrl || '').trim().slice(0, 600),
          announcementMessages: nextSettings.announcementMessages
            .map((m) => m.trim())
            .filter(Boolean)
            .slice(0, 10),
          upperBannerHeadline: nextSettings.upperBannerHeadline.trim().slice(0, 140),
          upperBannerSubtext: (nextSettings.upperBannerSubtext || '').trim().slice(0, 200),
          upperBannerCta: (nextSettings.upperBannerCta || 'Shop Now').trim().slice(0, 40),
          lowerBannerHeadline: nextSettings.lowerBannerHeadline.trim().slice(0, 140),
          lowerBannerSubtext: (nextSettings.lowerBannerSubtext || '').trim().slice(0, 200),
          lowerBannerCta: (nextSettings.lowerBannerCta || 'Explore Collection').trim().slice(0, 40),
          heroVideos: nextSettings.heroVideos.map((u) => u.trim()).filter(Boolean).slice(0, 5),
          midVideoOneUrl: (nextSettings.midVideoOneUrl || '').trim().slice(0, 600),
          midVideoTwoUrl: (nextSettings.midVideoTwoUrl || '').trim().slice(0, 600),
          footerVideoUrl: (nextSettings.footerVideoUrl || '').trim().slice(0, 600),
          instagramHandle: (nextSettings.instagramHandle || '@hameds.royal').trim().slice(0, 80),
          instagramUrl: nextSettings.instagramUrl.trim().slice(0, 300),
          facebookLabel: (nextSettings.facebookLabel || "HAMED's Royal").trim().slice(0, 80),
          facebookUrl: (nextSettings.facebookUrl || '').trim().slice(0, 300),
          whatsappNumber: nextSettings.whatsappNumber.trim().slice(0, 30),
          contactEmail: (nextSettings.contactEmail || '').trim().slice(0, 160),
          deliveryCharge: Math.max(0, Number(nextSettings.deliveryCharge || 0)),
          updatedAt: serverTimestamp(),
        });
        showToast('Storefront settings saved.');
        await refreshPublicCatalog();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'homepage_settings/main');
      }
    },
    [isAdmin, refreshPublicCatalog, showToast]
  );

  const updateOrderStatusAdmin = useCallback(
    async (orderId: string, orderStatus: OrderStatus, paymentStatus: PaymentStatus) => {
      if (!isAdmin) return;
      try {
        await updateDoc(doc(db, 'orders', orderId), {
          orderStatus,
          paymentStatus,
          updatedAt: serverTimestamp(),
        });
        showToast('Order status updated.');
        await refreshOrders();
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [isAdmin, refreshOrders, showToast]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      authReady,
      user,
      isAdmin,
      loadingCatalog,
      catalogSyncFailed,
      isCatalogSeeded,
      products,
      allAdminProducts,
      categories,
      settings,
      reviews,
      cart,
      wishlist,
      myOrders,
      adminOrders,
      privateProfile,
      activeView,
      selectedProductId,
      shopCategoryFilter,
      shopGenderFilter,
      shopSearchQuery,
      shopSortBy,
      checkoutLines,
      isCartOpen,
      isWishlistOpen,
      isSearchOpen,
      isMenuOpen,
      toastMessage,
      setIsCartOpen,
      setIsWishlistOpen,
      setIsSearchOpen,
      setIsMenuOpen,
      setShopCategoryFilter,
      setShopGenderFilter,
      setShopSearchQuery,
      setShopSortBy,
      showToast,
      navigate,
      signInWithGoogle,
      signOutUser,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      buyNow,
      proceedToCartCheckout,
      placeOrder,
      cancelPendingOrder,
      loadOrderItems,
      submitReview,
      refreshPublicCatalog,
      refreshOrders,
      seedInitialCatalogToFirestore,
      saveProductAdmin,
      deleteProductAdmin,
      saveCategoryAdmin,
      saveSettingsAdmin,
      updateOrderStatusAdmin,
    }),
    [
      authReady,
      user,
      isAdmin,
      loadingCatalog,
      catalogSyncFailed,
      isCatalogSeeded,
      products,
      allAdminProducts,
      categories,
      settings,
      reviews,
      cart,
      wishlist,
      myOrders,
      adminOrders,
      privateProfile,
      activeView,
      selectedProductId,
      shopCategoryFilter,
      shopGenderFilter,
      shopSearchQuery,
      shopSortBy,
      checkoutLines,
      isCartOpen,
      isWishlistOpen,
      isSearchOpen,
      isMenuOpen,
      toastMessage,
      showToast,
      navigate,
      signInWithGoogle,
      signOutUser,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isInWishlist,
      buyNow,
      proceedToCartCheckout,
      placeOrder,
      cancelPendingOrder,
      loadOrderItems,
      submitReview,
      refreshPublicCatalog,
      refreshOrders,
      seedInitialCatalogToFirestore,
      saveProductAdmin,
      deleteProductAdmin,
      saveCategoryAdmin,
      saveSettingsAdmin,
      updateOrderStatusAdmin,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
