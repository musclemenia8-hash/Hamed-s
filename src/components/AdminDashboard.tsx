import React, { useEffect, useState } from 'react';
import {
  Check,
  Database,
  Edit3,
  Film,
  ImagePlus,
  Package,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { uploadMediaFile } from '../lib/firebase';
import {
  Category,
  CollectionCategory,
  GenderCategory,
  HomepageSettings,
  OrderItem,
  OrderStatus,
  PaymentStatus,
  Product,
  ProductAnalysisResult,
} from '../types/store';

type AdminTab = 'products' | 'orders' | 'homepage' | 'social';

const EMPTY_PRODUCT_FORM: Product = {
  id: '',
  name: '',
  subtitle: '',
  genderCategory: 'Unisex',
  collectionCategory: 'Signature Collection',
  volume: '50 ML',
  price: 550,
  stock: 20,
  description: '',
  verifiedNotes: '',
  dominantColor: '',
  packagingStyle: '',
  images: [],
  videoUrl: '',
  published: true,
  isBestSeller: false,
  isNewArrival: true,
};

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const commaIdx = res.indexOf(',');
      resolve(commaIdx >= 0 ? res.slice(commaIdx + 1) : res);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const AdminDashboard: React.FC = () => {
  const {
    user,
    isAdmin,
    isCatalogSeeded,
    allAdminProducts,
    categories,
    settings,
    adminOrders,
    signInWithGoogle,
    seedInitialCatalogToFirestore,
    saveProductAdmin,
    deleteProductAdmin,
    saveCategoryAdmin,
    saveSettingsAdmin,
    updateOrderStatusAdmin,
    loadOrderItems,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [productForm, setProductForm] = useState<Product>(EMPTY_PRODUCT_FORM);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [analyzingPhoto, setAnalyzingPhoto] = useState(false);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [settingsForm, setSettingsForm] = useState<HomepageSettings>(settings);
  const [announcementsText, setAnnouncementsText] = useState(
    settings.announcementMessages.join('\n')
  );
  const [savingSettings, setSavingSettings] = useState(false);

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [orderItemsMap, setOrderItemsMap] = useState<Record<string, OrderItem[]>>({});

  useEffect(() => {
    setSettingsForm(settings);
    setAnnouncementsText(settings.announcementMessages.join('\n'));
  }, [settings]);

  if (!user || !isAdmin) {
    return (
      <main className="min-h-[70vh] royal-beige-canvas text-[#F6EFE6] py-20 px-4">
        <div className="max-w-md mx-auto royal-beige-surface rounded-xl border border-[#E2BA82]/35 p-8 text-center space-y-5">
          <ShieldCheck className="w-10 h-10 text-[#E2BA82] mx-auto" strokeWidth={1.5} />
          <h1 className="font-serif-display text-3xl text-[#FAF3EA]">
            Seller Admin Dashboard
          </h1>
          <p className="text-sm text-[#E9DDD0]/80">
            {user
              ? `Signed in as ${user.email}. Only authorized HAMED'S ROYAL admin accounts can access store management.`
              : 'Sign in with an authorized seller Google account to manage fragrances, videos, banners, and orders.'}
          </p>
          {!user && (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="btn-chocolate w-full py-3.5 text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
            >
              Sign In with Google
            </button>
          )}
        </div>
      </main>
    );
  }

  const handleAnalyzeAndUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAnalyzingPhoto(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch('/api/analyze-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: file.type || 'image/jpeg',
          fileName: file.name,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI analysis failed.');
      }

      const analysis: ProductAnalysisResult = data.analysis;

      // Also upload to Firebase Storage if enabled
      let uploadedUrl = '';
      try {
        uploadedUrl = await uploadMediaFile(file, 'products');
      } catch {
        showToast('AI analysis complete. Paste a hosted image URL or enable Firebase Storage to store uploaded files.');
      }

      setProductForm((prev) => ({
        ...prev,
        id:
          prev.id ||
          analysis.detectedName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, ''),
        name: analysis.detectedName || prev.name,
        subtitle: analysis.subtitle || prev.subtitle,
        genderCategory: analysis.genderCategory || prev.genderCategory,
        collectionCategory: analysis.collectionCategory || prev.collectionCategory,
        dominantColor: analysis.dominantColor || prev.dominantColor,
        packagingStyle: analysis.packagingStyle || prev.packagingStyle,
        description: analysis.description || prev.description,
        volume: analysis.volumeDetected || prev.volume || '50 ML',
        images: uploadedUrl ? [uploadedUrl, ...prev.images] : prev.images,
      }));
      showToast(`Analyzed photograph: ${analysis.detectedName}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to analyze product image.');
    } finally {
      setAnalyzingPhoto(false);
      e.target.value = '';
    }
  };

  const handleUploadExtraFile = async (
    file: File,
    folder: 'products' | 'videos' | 'branding',
    onSuccess: (url: string) => void
  ) => {
    setUploadingMedia(true);
    try {
      const url = await uploadMediaFile(file, folder);
      onSuccess(url);
      showToast('Media uploaded to Firebase Storage.');
    } catch (err) {
      showToast(
        err instanceof Error
          ? `Storage upload failed: ${err.message}. You can also paste an HTTPS media URL directly.`
          : 'Storage upload failed. Paste a direct HTTPS URL instead.'
      );
    } finally {
      setUploadingMedia(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.description.trim()) {
      showToast('Please provide a product name and description.');
      return;
    }
    setSavingProduct(true);
    try {
      const finalId =
        productForm.id.trim() ||
        productForm.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '');

      await saveProductAdmin(
        {
          ...productForm,
          id: finalId,
          images:
            productForm.images.length > 0
              ? productForm.images
              : ['/assets/aistudio/file_000000006e7882a7b94e0c34babe8c1c_bc6c6388.png'],
        },
        !isEditingExisting
      );
      setProductForm(EMPTY_PRODUCT_FORM);
      setIsEditingExisting(false);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const messages = announcementsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      await saveSettingsAdmin({
        ...settingsForm,
        announcementMessages: messages,
      });
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <main className="min-h-screen royal-beige-canvas text-[#F6EFE6] py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2BA82]/30 pb-6">
          <div>
            <p className="text-[11px] tracking-[0.26em] uppercase text-[#E2BA82]">
              HAMED&apos;S ROYAL SELLER CONSOLE
            </p>
            <h1 className="font-serif-display text-3xl sm:text-4xl text-[#FAF3EA] mt-1">
              Storefront &amp; Catalog Management
            </h1>
          </div>

          {!isCatalogSeeded && (
            <button
              type="button"
              disabled={seeding}
              onClick={async () => {
                setSeeding(true);
                try {
                  await seedInitialCatalogToFirestore();
                } finally {
                  setSeeding(false);
                }
              }}
              className="btn-chocolate px-5 py-3 text-xs font-semibold tracking-[0.15em] uppercase flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? 'Syncing...' : 'Publish Starter Catalog to Firestore'}</span>
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
          {[
            { id: 'products', label: 'Products & AI Analyzer', icon: Sparkles },
            { id: 'orders', label: `Orders (${adminOrders.length})`, icon: Package },
            { id: 'homepage', label: 'Homepage, Banners & Videos', icon: Film },
            { id: 'social', label: 'Social & Store Settings', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`px-4 py-2.5 text-xs tracking-[0.14em] uppercase flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'btn-chocolate font-semibold'
                    : 'btn-chocolate-outline'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: PRODUCTS & AI PHOTO ANALYZER */}
        {activeTab === 'products' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Product Form */}
            <form
              onSubmit={handleSaveProduct}
              className="lg:col-span-6 royal-beige-surface rounded-xl border border-[#E2BA82]/30 p-6 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-[#E2BA82]/20 pb-3">
                <h2 className="font-serif-display text-2xl text-[#FAF3EA]">
                  {isEditingExisting ? `Edit ${productForm.name}` : 'Add New Fragrance'}
                </h2>
                {isEditingExisting && (
                  <button
                    type="button"
                    onClick={() => {
                      setProductForm(EMPTY_PRODUCT_FORM);
                      setIsEditingExisting(false);
                    }}
                    className="text-xs tracking-[0.14em] uppercase text-[#F0BCA7] hover:underline cursor-pointer"
                  >
                    + New Product
                  </button>
                )}
              </div>

              {/* AI Photograph Analyzer */}
              <div className="p-4 rounded-xl bg-[#352B21]/90 border border-[#E2BA82]/35 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs tracking-[0.14em] uppercase text-[#E2BA82] font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>Automatic Product Photo Analyzer</span>
                  </p>
                </div>
                <p className="text-xs text-[#E9DDD0]/75">
                  Upload an original bottle photograph to extract product name, dominant color,
                  packaging style, category, and an accurate luxury description without altering
                  bottle imagery.
                </p>
                <label className="btn-chocolate inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{analyzingPhoto ? 'Analyzing Photo...' : 'Upload & Analyze Photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAnalyzeAndUploadPhoto}
                    disabled={analyzingPhoto}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="e.g. ZAYN"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                    SKU / Document ID
                  </label>
                  <input
                    type="text"
                    value={productForm.id}
                    disabled={isEditingExisting}
                    onChange={(e) => setProductForm({ ...productForm, id: e.target.value })}
                    placeholder="Auto-generated if blank"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA] disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                    Target Collection
                  </label>
                  <select
                    value={productForm.genderCategory}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        genderCategory: e.target.value as GenderCategory,
                      })
                    }
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  >
                    <option value="Unisex">Unisex</option>
                    <option value="Men's">Men&apos;s</option>
                    <option value="Women's">Women&apos;s</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                    Category
                  </label>
                  <select
                    value={productForm.collectionCategory}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        collectionCategory: e.target.value as CollectionCategory,
                      })
                    }
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  >
                    <option value="Signature Collection">Signature Collection</option>
                    <option value="Arabian Fragrances">Arabian Fragrances</option>
                    <option value="Unisex Fragrances">Unisex Fragrances</option>
                    <option value="Men's Fragrances">Men&apos;s Fragrances</option>
                    <option value="Women's Fragrances">Women&apos;s Fragrances</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                    Volume
                  </label>
                  <input
                    type="text"
                    required
                    value={productForm.volume}
                    onChange={(e) => setProductForm({ ...productForm, volume: e.target.value })}
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: Number(e.target.value) })
                    }
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={productForm.stock}
                    onChange={(e) =>
                      setProductForm({ ...productForm, stock: Number(e.target.value) })
                    }
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                  Subtitle / Edition Line
                </label>
                <input
                  type="text"
                  value={productForm.subtitle || ''}
                  onChange={(e) => setProductForm({ ...productForm, subtitle: e.target.value })}
                  placeholder="e.g. Signature Unisex Edition"
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                />
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                  Luxury Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                    Verified Fragrance Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={productForm.verifiedNotes || ''}
                    onChange={(e) =>
                      setProductForm({ ...productForm, verifiedNotes: e.target.value })
                    }
                    placeholder="Leave blank if unverified"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                    Dominant Color
                  </label>
                  <input
                    type="text"
                    value={productForm.dominantColor || ''}
                    onChange={(e) =>
                      setProductForm({ ...productForm, dominantColor: e.target.value })
                    }
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                </div>
              </div>

              {/* Product Gallery Photos (4-5 photos supported) */}
              <div className="space-y-2.5 pt-2 border-t border-[#E7E0D5]/10">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] tracking-[0.14em] uppercase text-[#E2BA82]">
                    Product Photos ({productForm.images.length}/10)
                  </span>
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#E2BA82] hover:underline cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{uploadingMedia ? 'Uploading...' : 'Upload Photo to Storage'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleUploadExtraFile(f, 'products', (url) =>
                            setProductForm((prev) => ({
                              ...prev,
                              images: [...prev.images, url],
                            }))
                          );
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="url"
                    value={newImageUrl}
                    onChange={(e) => setNewImageUrl(e.target.value)}
                    placeholder="Or paste HTTPS image URL..."
                    className="flex-1 bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-xs text-[#FAF3EA]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newImageUrl.trim()) return;
                      setProductForm((prev) => ({
                        ...prev,
                        images: [...prev.images, newImageUrl.trim()],
                      }));
                      setNewImageUrl('');
                    }}
                    className="btn-chocolate-outline px-3 py-2 text-xs cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {productForm.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {productForm.images.map((url, idx) => (
                      <div key={`${url}-${idx}`} className="relative w-16 h-14 rounded-lg overflow-hidden border border-[#E2BA82]/35">
                        <img
                          src={url}
                          alt={`Product preview ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setProductForm((prev) => ({
                              ...prev,
                              images: prev.images.filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove image"
                          className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-[#352B21]/90 border border-[#E2BA82] text-[#FAF3EA] text-[10px] flex items-center justify-center cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Video Slot */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] tracking-[0.14em] uppercase text-[#E2BA82]">
                    Product Video URL (Optional)
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#E2BA82] hover:underline cursor-pointer">
                    <Film className="w-3.5 h-3.5" />
                    <span>Upload Video</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          handleUploadExtraFile(f, 'videos', (url) =>
                            setProductForm((prev) => ({ ...prev, videoUrl: url }))
                          );
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                <input
                  type="url"
                  value={productForm.videoUrl || ''}
                  onChange={(e) => setProductForm({ ...productForm, videoUrl: e.target.value })}
                  placeholder="https://...mp4"
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-xs text-[#FAF3EA]"
                />
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-5 pt-1 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.published}
                    onChange={(e) => setProductForm({ ...productForm, published: e.target.checked })}
                  />
                  <span>Published</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isBestSeller}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isBestSeller: e.target.checked })
                    }
                  />
                  <span>Best Selling</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={productForm.isNewArrival}
                    onChange={(e) =>
                      setProductForm({ ...productForm, isNewArrival: e.target.checked })
                    }
                  />
                  <span>New Arrival</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={savingProduct}
                className="btn-chocolate w-full py-3.5 text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
              >
                {savingProduct ? 'Saving...' : isEditingExisting ? 'Update Fragrance' : 'Publish Fragrance'}
              </button>
            </form>

            {/* Right: Catalog Inventory */}
            <div className="lg:col-span-6 space-y-4">
              <h2 className="font-serif-display text-2xl text-[#FAF3EA]">
                Catalog Inventory ({allAdminProducts.length})
              </h2>
              <div className="space-y-3">
                {allAdminProducts.map((item) => (
                  <div
                    key={item.id}
                    className="royal-beige-surface rounded-xl border border-[#E2BA82]/25 p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={item.images[0]}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-14 rounded-lg object-cover bg-[#2D241C] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-serif-display text-xl text-[#FAF3EA] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#FAF3EA]/60">
                          {item.genderCategory} · {item.volume} · ₹{item.price} · Stock {item.stock}
                        </p>
                        <p className="text-[11px] text-[#E2BA82] mt-0.5">
                          {[
                            item.published ? 'Published' : 'Draft',
                            item.isBestSeller ? 'Best Seller' : null,
                            item.isNewArrival ? 'New Arrival' : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setProductForm(item);
                          setIsEditingExisting(true);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        aria-label={`Edit ${item.name}`}
                        className="p-2 border border-[#C4A46B]/30 text-[#FAF3EA] hover:border-[#C4A46B] hover:text-[#E2BA82] cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteProductAdmin(item.id)}
                        aria-label={`Delete ${item.name}`}
                        className="p-2 border border-[#A77B72]/30 text-[#A77B72] hover:border-[#A77B72] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ORDER MANAGEMENT */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <h2 className="font-serif-display text-2xl text-[#FAF3EA]">
              Customer Orders ({adminOrders.length})
            </h2>
            {adminOrders.length === 0 ? (
              <div className="royal-beige-surface rounded-xl border border-[#E2BA82]/25 p-10 text-center text-sm text-[#FAF3EA]/65">
                Incoming customer orders will appear here.
              </div>
            ) : (
              adminOrders.map((order) => (
                <div
                  key={order.id}
                  className="royal-beige-surface rounded-xl border border-[#E2BA82]/30 p-5 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E7E0D5]/10 pb-3">
                    <div>
                      <p className="text-sm font-semibold tracking-[0.14em] text-[#E2BA82] tabular-nums">
                        {order.orderCode}
                      </p>
                      <p className="text-sm text-[#FAF3EA] mt-0.5">
                        {order.customerName} · <span className="tabular-nums">{order.mobile}</span>
                      </p>
                      <p className="text-xs text-[#FAF3EA]/65 mt-0.5">{order.fullAddress}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-lg font-semibold text-[#E2BA82] tabular-nums mr-2">
                        ₹{order.totalAmount}
                      </span>

                      <select
                        value={order.orderStatus}
                        onChange={(e) =>
                          updateOrderStatusAdmin(
                            order.id,
                            e.target.value as OrderStatus,
                            order.paymentStatus
                          )
                        }
                        className="bg-[#352B21] rounded-lg border border-[#E2BA82]/35 px-3 py-2 text-xs uppercase text-[#FAF3EA]"
                      >
                        <option value="pending">Order: Pending</option>
                        <option value="confirmed">Order: Confirmed</option>
                        <option value="shipped">Order: Shipped</option>
                        <option value="delivered">Order: Delivered</option>
                        <option value="cancelled">Order: Cancelled</option>
                      </select>

                      <select
                        value={order.paymentStatus}
                        onChange={(e) =>
                          updateOrderStatusAdmin(
                            order.id,
                            order.orderStatus,
                            e.target.value as PaymentStatus
                          )
                        }
                        className="bg-[#352B21] rounded-lg border border-[#E2BA82]/35 px-3 py-2 text-xs uppercase text-[#FAF3EA]"
                      >
                        <option value="awaiting_confirmation">Payment: Awaiting</option>
                        <option value="paid">Payment: Paid</option>
                        <option value="failed">Payment: Failed</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#FAF3EA]/75">
                    <span>Items: {order.itemsSummary}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        const items = await loadOrderItems(order.id);
                        setOrderItemsMap((prev) => ({ ...prev, [order.id]: items }));
                      }}
                      className="text-[#E2BA82] hover:underline cursor-pointer"
                    >
                      Inspect Line Items
                    </button>
                  </div>

                  {orderItemsMap[order.id] && (
                    <div className="pt-2 border-t border-[#E7E0D5]/10 space-y-1 text-xs text-[#FAF3EA]/80">
                      {orderItemsMap[order.id].map((it, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {it.productName} ({it.volume}) × {it.quantity}
                          </span>
                          <span className="tabular-nums text-[#E2BA82]">₹{it.lineTotal}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* TAB 3: HOMEPAGE, BANNERS, VIDEOS & CATEGORIES */}
        {activeTab === 'homepage' && (
          <div className="space-y-10">
            <form
              onSubmit={handleSaveSettings}
              className="royal-beige-surface rounded-xl border border-[#E2BA82]/30 p-6 space-y-6"
            >
              <h2 className="font-serif-display text-2xl text-[#FAF3EA]">
                Banners, Brand Logo &amp; Video Slots
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Brand Logo */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] tracking-[0.14em] uppercase text-[#E2BA82]">
                      Original HAMED&apos;S Brand Logo URL
                    </label>
                    <label className="text-xs text-[#E2BA82] hover:underline cursor-pointer">
                      Upload Logo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleUploadExtraFile(f, 'branding', (url) =>
                              setSettingsForm((prev) => ({ ...prev, brandLogoUrl: url }))
                            );
                          }
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="url"
                    value={settingsForm.brandLogoUrl || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, brandLogoUrl: e.target.value })
                    }
                    placeholder="Leave blank to use royal monogram SVG"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                </div>

                {/* Announcement Strip */}
                <div className="space-y-2">
                  <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82]">
                    Announcement Strip Messages (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={announcementsText}
                    onChange={(e) => setAnnouncementsText(e.target.value)}
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-xs text-[#FAF3EA]"
                  />
                </div>
              </div>

              {/* Upper & Lower Banners */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#E7E0D5]/10">
                <div className="space-y-3">
                  <p className="text-xs tracking-[0.16em] uppercase text-[#E2BA82]">
                    Upper Promotional Banner (Below Categories)
                  </p>
                  <input
                    type="text"
                    value={settingsForm.upperBannerHeadline}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, upperBannerHeadline: e.target.value })
                    }
                    placeholder="Headline"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                  <input
                    type="text"
                    value={settingsForm.upperBannerSubtext || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, upperBannerSubtext: e.target.value })
                    }
                    placeholder="Supporting subtext"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                  <input
                    type="text"
                    value={settingsForm.upperBannerCta || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, upperBannerCta: e.target.value })
                    }
                    placeholder="CTA Label (e.g. Shop Now)"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                </div>

                <div className="space-y-3">
                  <p className="text-xs tracking-[0.16em] uppercase text-[#E2BA82]">
                    Final Promotional Banner (Above Footer)
                  </p>
                  <input
                    type="text"
                    value={settingsForm.lowerBannerHeadline}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, lowerBannerHeadline: e.target.value })
                    }
                    placeholder="Headline"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                  <input
                    type="text"
                    value={settingsForm.lowerBannerSubtext || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, lowerBannerSubtext: e.target.value })
                    }
                    placeholder="Supporting subtext"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                  <input
                    type="text"
                    value={settingsForm.lowerBannerCta || ''}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, lowerBannerCta: e.target.value })
                    }
                    placeholder="CTA Label"
                    className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                </div>
              </div>

              {/* 3 Hero Video Slots + Mid & Footer Video Slots */}
              <div className="space-y-4 pt-4 border-t border-[#E7E0D5]/10">
                <p className="text-xs tracking-[0.16em] uppercase text-[#E2BA82]">
                  16:9 Promotional Videos (Hero Slider &amp; Sections)
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[0, 1, 2].map((slotIdx) => (
                    <div key={slotIdx} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#FAF3EA]/75">
                        <span>Hero Video {slotIdx + 1}</span>
                        <label className="text-[#E2BA82] hover:underline cursor-pointer">
                          Upload
                          <input
                            type="file"
                            accept="video/mp4,video/webm"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                handleUploadExtraFile(f, 'videos', (url) => {
                                  const next = [...(settingsForm.heroVideos || [])];
                                  next[slotIdx] = url;
                                  setSettingsForm((prev) => ({ ...prev, heroVideos: next }));
                                });
                              }
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                      <input
                        type="url"
                        value={settingsForm.heroVideos?.[slotIdx] || ''}
                        onChange={(e) => {
                          const next = [...(settingsForm.heroVideos || [])];
                          next[slotIdx] = e.target.value;
                          setSettingsForm({ ...settingsForm, heroVideos: next });
                        }}
                        placeholder="https://...mp4"
                        className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-xs text-[#FAF3EA]"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { key: 'midVideoOneUrl' as const, label: 'Video After Categories' },
                    { key: 'midVideoTwoUrl' as const, label: 'Video Between Collections' },
                    { key: 'footerVideoUrl' as const, label: 'Footer Showcase Video' },
                  ].map((field) => (
                    <div key={field.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-[#FAF3EA]/75">
                        <span>{field.label}</span>
                        <label className="text-[#E2BA82] hover:underline cursor-pointer">
                          Upload
                          <input
                            type="file"
                            accept="video/mp4,video/webm"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) {
                                handleUploadExtraFile(f, 'videos', (url) =>
                                  setSettingsForm((prev) => ({ ...prev, [field.key]: url }))
                                );
                              }
                              e.target.value = '';
                            }}
                          />
                        </label>
                      </div>
                      <input
                        type="url"
                        value={settingsForm[field.key] || ''}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, [field.key]: e.target.value })
                        }
                        placeholder="https://...mp4"
                        className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-xs text-[#FAF3EA]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="btn-chocolate px-8 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
              >
                {savingSettings ? 'Saving Settings...' : 'Save Homepage & Video Settings'}
              </button>
            </form>

            {/* Category Cards Manager */}
            <div className="royal-beige-surface rounded-xl border border-[#E2BA82]/30 p-6 space-y-5">
              <h2 className="font-serif-display text-2xl text-[#FAF3EA]">
                Category Cards
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="p-4 bg-[#352B21] rounded-xl border border-[#E2BA82]/25 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={cat.imageUrl}
                        alt={cat.name}
                        referrerPolicy="no-referrer"
                        className="w-14 h-12 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-serif-display text-lg text-[#FAF3EA] truncate">
                          {cat.name}
                        </p>
                        <p className="text-xs text-[#FAF3EA]/60 line-clamp-1">{cat.description}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(cat)}
                      className="btn-chocolate-outline px-3 py-1.5 text-xs cursor-pointer shrink-0"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>

              {editingCategory && (
                <div className="p-5 bg-[#352B21] rounded-xl border border-[#E2BA82]/45 space-y-4">
                  <p className="text-xs tracking-[0.16em] uppercase text-[#E2BA82]">
                    Editing Category: {editingCategory.name}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={editingCategory.name}
                      onChange={(e) =>
                        setEditingCategory({ ...editingCategory, name: e.target.value })
                      }
                      className="bg-[#31261E] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                    />
                    <input
                      type="url"
                      value={editingCategory.imageUrl}
                      onChange={(e) =>
                        setEditingCategory({ ...editingCategory, imageUrl: e.target.value })
                      }
                      className="bg-[#31261E] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={editingCategory.description}
                    onChange={(e) =>
                      setEditingCategory({ ...editingCategory, description: e.target.value })
                    }
                    className="w-full bg-[#31261E] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                  />
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        await saveCategoryAdmin(editingCategory);
                        setEditingCategory(null);
                      }}
                      className="btn-chocolate px-5 py-2 text-xs font-semibold tracking-[0.14em] uppercase flex items-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Save Category</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className="btn-chocolate-outline px-5 py-2 text-xs uppercase cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: SOCIAL & STORE SETTINGS */}
        {activeTab === 'social' && (
          <form
            onSubmit={handleSaveSettings}
            className="max-w-2xl royal-beige-surface rounded-xl border border-[#E2BA82]/30 p-6 space-y-5"
          >
            <h2 className="font-serif-display text-2xl text-[#FAF3EA]">
              Social Media &amp; Concierge Settings
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                  Instagram Handle
                </label>
                <input
                  type="text"
                  value={settingsForm.instagramHandle || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramHandle: e.target.value })
                  }
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                />
              </div>
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={settingsForm.instagramUrl}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instagramUrl: e.target.value })
                  }
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                  Facebook Page Name
                </label>
                <input
                  type="text"
                  value={settingsForm.facebookLabel || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, facebookLabel: e.target.value })
                  }
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                />
              </div>
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                  Facebook URL (When Available)
                </label>
                <input
                  type="url"
                  value={settingsForm.facebookUrl || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, facebookUrl: e.target.value })
                  }
                  placeholder="https://www.facebook.com/..."
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                  WhatsApp Number
                </label>
                <input
                  type="text"
                  value={settingsForm.whatsappNumber}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                  }
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={settingsForm.contactEmail || ''}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                  }
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA]"
                />
              </div>
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1">
                  Delivery Charge (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={settingsForm.deliveryCharge}
                  onChange={(e) =>
                    setSettingsForm({
                      ...settingsForm,
                      deliveryCharge: Number(e.target.value),
                    })
                  }
                  className="w-full bg-[#352B21] rounded-lg border border-[#E2BA82]/30 px-3 py-2 text-sm text-[#FAF3EA] tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="btn-chocolate px-8 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
            >
              {savingSettings ? 'Saving...' : 'Save Social & Store Settings'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
};
