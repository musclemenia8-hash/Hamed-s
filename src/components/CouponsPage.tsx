import React, { useState } from 'react';
import { ArrowRight, Check, Copy, TicketPercent } from 'lucide-react';
import { useStore, formatWhatsAppNumberForLink } from '../context/StoreContext';

interface OfferCoupon {
  code: string;
  title: string;
  benefit: string;
  description: string;
  eligibility: string;
}

const ROYAL_COUPONS: OfferCoupon[] = [
  {
    code: 'ROYAL10',
    title: 'Signature Welcome Privilege',
    benefit: '10% Off First Order',
    description:
      "Enjoy an exclusive house privilege on any 50 ML signature creation when confirming your order with HAMED'S ROYAL concierge.",
    eligibility: 'Valid across ZAYN, RAZEN, and ZAHRA 50 ML Eau de Parfum editions',
  },
  {
    code: 'DUOROYAL',
    title: 'Twin Flacon Collector Offer',
    benefit: '₹150 Savings on 2+ Bottles',
    description:
      'Curate two or more signature fragrances in a single bag and mention this code during WhatsApp order verification.',
    eligibility: 'Applicable on orders with 2 or more 50 ML fragrances',
  },
  {
    code: 'PANINDIA',
    title: 'Complimentary Royal Dispatch',
    benefit: 'Free Pan-India Delivery',
    description:
      'Protective luxury dispatch across India at zero delivery fee, directly coordinated by our fragrance desk.',
    eligibility: 'Automatically applied on all prepaid orders',
  },
];

export const CouponsPage: React.FC = () => {
  const { settings, navigate, showToast } = useStore();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const waHref = `https://wa.me/${formatWhatsAppNumberForLink(settings.whatsappNumber || '+91 94235 66924')}`;

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      showToast(`Coupon code ${code} copied`);
      setTimeout(() => setCopiedCode(null), 2200);
    } catch {
      showToast(`Use code ${code} at checkout confirmation`);
    }
  };

  return (
    <main className="royal-beige-canvas text-[#F6EFE6] py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E8C58E]">
            HAMED&apos;S ROYAL PRIVILEGES
          </p>
          <h1 className="font-serif-display text-3xl sm:text-5xl text-[#FAF3EA]">
            Exclusive Fragrance Coupons
          </h1>
          <p className="text-sm text-[#EFE5D8]/85 leading-relaxed">
            Present any active house privilege code when confirming your Prepaid order via our
            WhatsApp concierge.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ROYAL_COUPONS.map((coupon) => {
            const isCopied = copiedCode === coupon.code;
            return (
              <article
                key={coupon.code}
                className="dusty-peach-card rounded-[12px] overflow-hidden flex flex-col justify-between"
              >
                <div className="p-5 sm:p-6 space-y-3 text-[#160C09]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.18em] uppercase font-semibold text-[#2A1713]">
                      <TicketPercent className="w-3.5 h-3.5" />
                      <span>House Privilege</span>
                    </span>
                    <span className="text-[11px] font-bold tracking-[0.14em] uppercase px-2.5 py-0.5 rounded bg-[#43271A] text-[#F5D699] border border-[#E8C58E]/50">
                      {coupon.code}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="font-serif-display text-2xl font-semibold text-[#160C09]">
                      {coupon.benefit}
                    </p>
                    <h2 className="text-xs tracking-[0.14em] uppercase font-semibold text-[#2A1713]">
                      {coupon.title}
                    </h2>
                  </div>

                  <p className="text-xs text-[#1E100C] leading-relaxed">{coupon.description}</p>
                  <p className="text-[11px] text-[#2A1713]/90 font-medium pt-1">
                    {coupon.eligibility}
                  </p>
                </div>

                <div className="dusty-peach-lower p-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(coupon.code)}
                    className="btn-chocolate flex-1 py-2.5 px-4 text-[11px] font-semibold tracking-[0.16em] uppercase flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isCopied ? 'Copied' : 'Copy Code'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        <div className="upper-peach-rose-banner rounded-[12px] p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="space-y-1">
            <h2 className="font-serif-display text-xl sm:text-2xl font-semibold text-[#1C0F0B]">
              Ready to Select Your Signature Fragrance?
            </h2>
            <p className="text-xs sm:text-sm text-[#2F1811] font-medium">
              Explore our 50 ML collection or message our concierge directly on WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('shop', { categoryFilter: 'All', genderFilter: 'All' })}
              className="btn-chocolate px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase inline-flex items-center gap-2 cursor-pointer"
            >
              <span>All Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-chocolate-outline px-5 py-2.5 text-[11px] font-semibold tracking-[0.16em] uppercase"
            >
              WhatsApp Desk
            </a>
          </div>
        </div>
      </div>
    </main>
  );
};
