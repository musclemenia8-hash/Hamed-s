import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, ExternalLink, Lock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';

export const CheckoutPage: React.FC = () => {
  const {
    user,
    privateProfile,
    checkoutLines,
    cart,
    products,
    settings,
    signInWithGoogle,
    placeOrder,
    navigate,
  } = useStore();

  const activeLines =
    checkoutLines.length > 0
      ? checkoutLines
      : cart
          .map((entry) => {
            const p = products.find((item) => item.id === entry.productId);
            return p ? { product: p, quantity: entry.quantity } : null;
          })
          .filter((x): x is { product: NonNullable<typeof x>['product']; quantity: number } => x !== null);

  const isFromCart = checkoutLines.length === 0;

  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [houseNumber, setHouseNumber] = useState('');
  const [locality, setLocality] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderCode: string;
    whatsappUrl: string;
    totalAmount: number;
  } | null>(null);

  const waAnchorRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
    if (privateProfile) {
      if (privateProfile.mobile && !mobile) setMobile(privateProfile.mobile);
      if (privateProfile.houseNumber && !houseNumber) setHouseNumber(privateProfile.houseNumber);
      if (privateProfile.locality && !locality) setLocality(privateProfile.locality);
      if (privateProfile.city && !city) setCity(privateProfile.city);
      if (privateProfile.state && !stateName) setStateName(privateProfile.state);
      if (privateProfile.pinCode && !pinCode) setPinCode(privateProfile.pinCode);
    }
  }, [user, privateProfile]);

  const subtotal = activeLines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const deliveryCharge = activeLines.length > 0 ? Number(settings.deliveryCharge || 0) : 0;
  const totalAmount = subtotal + deliveryCharge;

  if (confirmedOrder) {
    return (
      <main className="min-h-[70vh] royal-beige-canvas text-[#F6EFE6] py-16 px-4">
        <div className="max-w-xl mx-auto royal-beige-surface rounded-[12px] border border-[#E2BA82]/40 p-8 sm:p-10 text-center space-y-6">
          <CheckCircle2 className="w-12 h-12 text-[#F0BCA7] mx-auto" strokeWidth={1.5} />
          <div className="space-y-2">
            <p className="text-xs tracking-[0.22em] uppercase text-[#E2BA82]">
              Order Saved · Awaiting Payment Confirmation
            </p>
            <h1 className="font-serif-display text-3xl sm:text-4xl text-[#FAF3EA]">
              Order {confirmedOrder.orderCode}
            </h1>
            <p className="text-sm text-[#E9DDD0]/80 leading-relaxed">
              Your order details have been securely saved. Complete your Prepaid confirmation by
              sending your prefilled order summary to our concierge on WhatsApp. Payment status
              remains awaiting confirmation until verified by HAMED&apos;S ROYAL.
            </p>
          </div>

          <div className="rounded-lg bg-[#352B21] border border-[#E2BA82]/30 p-4 text-sm flex items-center justify-between">
            <span className="text-[#E9DDD0]/80">Final Payable Amount</span>
            <span className="text-lg font-semibold text-[#F0BCA7] tabular-nums">
              ₹{confirmedOrder.totalAmount}
            </span>
          </div>

          <div className="space-y-3 pt-2">
            <a
              href={confirmedOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-chocolate w-full py-3.5 px-6 text-xs font-semibold tracking-[0.18em] uppercase flex items-center justify-center gap-2"
            >
              <span>Send Order on WhatsApp</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => navigate('orders')}
              className="btn-chocolate-outline w-full py-3 text-xs tracking-[0.16em] uppercase cursor-pointer"
            >
              View My Orders
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (activeLines.length === 0) {
    return (
      <main className="min-h-[65vh] royal-beige-canvas text-[#F6EFE6] py-20 px-4 text-center space-y-5">
        <h1 className="font-serif-display text-3xl text-[#FAF3EA]">
          No Items Selected for Checkout
        </h1>
        <p className="text-sm text-[#E9DDD0]/75">
          Select a fragrance with Buy Now or add items to your bag first.
        </p>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="btn-chocolate px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
        >
          Browse Fragrances
        </button>
      </main>
    );
  }

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      await signInWithGoogle();
      return;
    }

    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[0-9+\s-]{8,18}$/.test(mobile.trim())) {
      setErrorMsg('Please enter a valid mobile number.');
      return;
    }
    if (
      !houseNumber.trim() ||
      !locality.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !/^[0-9]{4,10}$/.test(pinCode.trim())
    ) {
      setErrorMsg('Please complete all delivery address fields including a valid PIN Code.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await placeOrder(
        {
          customerName,
          mobile,
          houseNumber,
          locality,
          city,
          state: stateName,
          pinCode,
        },
        activeLines,
        isFromCart
      );

      setConfirmedOrder({
        orderCode: result.orderCode,
        whatsappUrl: result.whatsappUrl,
        totalAmount,
      });

      setTimeout(() => {
        if (waAnchorRef.current) {
          waAnchorRef.current.href = result.whatsappUrl;
          waAnchorRef.current.click();
        }
      }, 150);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="royal-beige-canvas text-[#F6EFE6] py-10 sm:py-14">
      <a
        ref={waAnchorRef}
        href="https://wa.me/919423566924"
        target="_blank"
        rel="noopener noreferrer"
        className="hidden"
        aria-hidden="true"
      >
        WhatsApp
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-[#EBC894] hover:text-[#F0BCA7] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Shopping</span>
        </button>

        <div className="mb-8 space-y-2">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E2BA82]">
            HAMED&apos;S ROYAL CONCIERGE CHECKOUT
          </p>
          <h1 className="font-serif-display text-3xl sm:text-4xl text-[#FAF3EA]">
            Delivery &amp; Order Confirmation
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Customer Form */}
          <form
            onSubmit={handleConfirmOrder}
            className="lg:col-span-7 royal-beige-surface rounded-[12px] border border-[#E2BA82]/30 p-6 sm:p-8 space-y-6"
          >
            {!user && (
              <div className="p-4 rounded-lg bg-[#D99B84]/15 border border-[#EAB099]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs tracking-[0.14em] uppercase text-[#F0BCA7] font-semibold">
                    Account Verification
                  </p>
                  <p className="text-xs text-[#E9DDD0]/85">
                    Sign in with Google to save your order privately and track its status.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="btn-chocolate px-5 py-2.5 text-xs font-semibold tracking-[0.14em] uppercase whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Sign In with Google
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/35 px-3.5 py-2.5 text-sm text-[#FAF3EA] focus:outline-none focus:border-[#EAB099]"
                />
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={20}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/35 px-3.5 py-2.5 text-sm text-[#FAF3EA] focus:outline-none focus:border-[#EAB099]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                  House / Flat Number *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={houseNumber}
                  onChange={(e) => setHouseNumber(e.target.value)}
                  placeholder="House / Flat / Building"
                  className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/35 px-3.5 py-2.5 text-sm text-[#FAF3EA] focus:outline-none focus:border-[#EAB099]"
                />
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                  Locality / Street *
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  placeholder="Area, street, or landmark"
                  className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/35 px-3.5 py-2.5 text-sm text-[#FAF3EA] focus:outline-none focus:border-[#EAB099]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/35 px-3.5 py-2.5 text-sm text-[#FAF3EA] focus:outline-none focus:border-[#EAB099]"
                />
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                  State *
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="State"
                  className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/35 px-3.5 py-2.5 text-sm text-[#FAF3EA] focus:outline-none focus:border-[#EAB099]"
                />
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  maxLength={12}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="400001"
                  className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/35 px-3.5 py-2.5 text-sm text-[#FAF3EA] tabular-nums focus:outline-none focus:border-[#EAB099]"
                />
              </div>
            </div>

            {/* Payment Option */}
            <div className="pt-4 border-t border-[#F6EFE6]/10 space-y-3">
              <p className="text-[11px] tracking-[0.18em] uppercase text-[#E2BA82]">
                Payment Method
              </p>
              <div className="p-4 rounded-lg bg-[#352B21] border border-[#EAB099]/65 flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#F0BCA7] mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-[#FAF3EA]">
                    Prepaid (WhatsApp Order Confirmation)
                  </p>
                  <p className="text-xs text-[#E9DDD0]/75 leading-relaxed">
                    Your order is saved immediately and opens a prefilled WhatsApp message to{' '}
                    <span className="tabular-nums text-[#FAF3EA]">
                      {settings.whatsappNumber || '+91 94235 66924'}
                    </span>
                    . Prepaid payment details are confirmed directly with our concierge; payment
                    is only marked paid once verified.
                  </p>
                </div>
              </div>
            </div>

            {errorMsg && <p className="text-sm text-[#F0BCA7]">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="btn-chocolate w-full py-4 disabled:opacity-50 text-xs font-semibold tracking-[0.2em] uppercase cursor-pointer"
            >
              {!user
                ? 'Sign In with Google to Confirm Order'
                : submitting
                ? 'Saving Order...'
                : 'Confirm Order & Open WhatsApp'}
            </button>
          </form>

          {/* Order Summary */}
          <aside className="lg:col-span-5 card-3d-shell rounded-[12px] overflow-hidden">
            <div className="p-6 sm:p-7 space-y-5 text-[#FAF3EA]">
              <h2 className="font-serif-display font-medium text-2xl text-[#FAF3EA] border-b border-[#E2BA82]/25 pb-3">
                Order Summary
              </h2>

              <div className="space-y-4">
                {activeLines.map(({ product, quantity }) => (
                  <div key={product.id} className="flex items-center gap-4">
                    <div className="w-16 h-14 rounded-lg overflow-hidden bg-[#2D241C] border border-[#E2BA82]/40 shrink-0">
                      <OptimizedPicture
                        src={product.images[0]}
                        alt={product.name}
                        thumbOnly
                        sizes="64px"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif-display font-medium text-lg text-[#FAF3EA] truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-[#E9DDD0]/75">
                        {product.volume} · Qty {quantity}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#F0BCA7] tabular-nums shrink-0">
                      ₹{product.price * quantity}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="dusty-peach-lower p-6 sm:p-7 space-y-2.5 text-sm text-[#160C09]">
              <div className="flex justify-between text-[#2A1713] font-medium">
                <span>Subtotal</span>
                <span className="tabular-nums font-semibold">₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-[#2A1713] font-medium">
                <span>Delivery Charges</span>
                <span className="tabular-nums font-semibold">
                  {deliveryCharge === 0 ? 'Complimentary' : `₹${deliveryCharge}`}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#2A1713]/25 text-base font-bold text-[#160C09]">
                <span>Final Total</span>
                <span className="text-xl tabular-nums">₹{totalAmount}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
};
