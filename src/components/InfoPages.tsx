import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore, formatWhatsAppNumberForLink } from '../context/StoreContext';
import { OptimizedPicture } from './OptimizedPicture';

export const CategoriesPage: React.FC = () => {
  const { categories, navigate } = useStore();

  const handleOpenCategory = (name: string) => {
    if (name === "Men's Fragrances") {
      navigate('shop', { categoryFilter: 'All', genderFilter: "Men's" });
    } else if (name === "Women's Fragrances") {
      navigate('shop', { categoryFilter: 'All', genderFilter: "Women's" });
    } else if (name === 'Unisex Fragrances') {
      navigate('shop', { categoryFilter: 'All', genderFilter: 'Unisex' });
    } else {
      navigate('shop', { categoryFilter: name, genderFilter: 'All' });
    }
  };

  return (
    <main className="royal-beige-canvas text-[#F6EFE6] py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E2BA82]">
            HAMED&apos;S ROYAL COLLECTIONS
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#FAF3EA]">
            Shop by Category
          </h1>
          <p className="text-sm text-[#E9DDD0]/80">
            Explore every olfactory chapter across Men&apos;s, Women&apos;s, Unisex, Signature, and
            Arabian collections.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {categories.map((cat) => (
            <article
              key={cat.id}
              className="group dusty-peach-card rounded-[12px] overflow-hidden flex flex-col"
            >
              <div className="p-2.5 pb-0">
                <div className="aspect-[4/3] rounded-[9px] bg-[#2B221B] border border-[#E2BA82]/55 overflow-hidden">
                  <OptimizedPicture
                    src={cat.imageUrl}
                    alt={cat.name}
                    sizes="(max-width: 640px) 92vw, 380px"
                    className={`w-full h-full object-cover ${
                      cat.slug === 'mens-fragrances' || cat.slug === 'womens-fragrances'
                        ? 'object-top'
                        : 'object-center'
                    } transition-transform duration-700 group-hover:scale-[1.015]`}
                  />
                </div>
              </div>
              <div className="mt-2.5 dusty-peach-lower p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3 text-[#160C09]">
                <div className="space-y-1.5">
                  <h2 className="font-serif-display text-xl font-semibold text-[#160C09]">
                    {cat.name}
                  </h2>
                  <p className="text-xs text-[#2A1713] leading-relaxed">{cat.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenCategory(cat.name)}
                  className="btn-chocolate inline-flex items-center justify-center gap-2 px-4 py-2 text-[11px] font-semibold tracking-[0.16em] uppercase cursor-pointer w-fit"
                >
                  <span>Shop Collection</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
};

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();
  return (
    <main className="royal-beige-canvas text-[#F6EFE6] py-14 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-4">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E2BA82]">
            OUR HOUSE
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#FAF3EA]">
            About HAMED&apos;S ROYAL
          </h1>
          <p className="font-serif-display italic text-xl text-[#F0BCA7]">
            THE ART OF LUXURY
          </p>
        </div>

        <div className="aspect-video rounded-xl border border-[#D8B476]/35 overflow-hidden shadow-2xl">
          <OptimizedPicture
            src="/assets/aistudio/file_000000009a2c8211abce7cc134b7a092_40f55e05.png"
            alt="HAMED'S ROYAL luxury fragrance showcase"
            priority
            sizes="(max-width: 1024px) 94vw, 896px"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="royal-beige-surface rounded-xl border border-[#E2BA82]/25 p-7 sm:p-9 space-y-6 text-base text-[#E9DDD0]/88 leading-relaxed">
          <p>
            HAMED&apos;S ROYAL is dedicated to presenting signature 50 ML fragrances inspired by
            timeless Arabian luxury. Each creation—from ZAYN and RAZEN to ZAHRA—is housed
            in sculpted glass and finished with restrained antique gold detailing.
          </p>
          <p>
            Every fragrance tells a story. Our atelier focuses on clean visual presentation, curated
            collections across Men&apos;s, Women&apos;s, and Unisex editions, and direct concierge
            service across India.
          </p>
        </div>

        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="btn-chocolate px-8 py-3.5 text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
          >
            Explore Signature Fragrances
          </button>
        </div>
      </div>
    </main>
  );
};

export const ContactPage: React.FC = () => {
  const { settings } = useStore();
  const waHref = `https://wa.me/${formatWhatsAppNumberForLink(settings.whatsappNumber || '+91 94235 66924')}`;

  return (
    <main className="royal-beige-canvas text-[#FAF3EA] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E2BA82]">
            CONCIERGE DESK
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#FAF3EA]">
            Contact HAMED&apos;S ROYAL
          </h1>
          <p className="text-sm text-[#EFE5D8]/85">
            Reach our fragrance concierge directly for order inquiries, Pan-India shipping updates,
            or personal recommendations.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="card-3d-shell rounded-[12px] overflow-hidden flex flex-col justify-between">
            <div className="p-5 space-y-1.5">
              <p className="text-xs tracking-[0.18em] uppercase text-[#E2BA82]">WhatsApp Concierge</p>
              <p className="text-lg font-medium tabular-nums text-[#FAF3EA]">
                {settings.whatsappNumber || '+91 94235 66924'}
              </p>
            </div>
            <div className="dusty-peach-lower px-5 py-3.5">
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chocolate inline-flex items-center px-4 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="card-3d-shell rounded-[12px] overflow-hidden flex flex-col justify-between">
            <div className="p-5 space-y-1.5">
              <p className="text-xs tracking-[0.18em] uppercase text-[#E2BA82]">Instagram</p>
              <p className="text-lg font-medium text-[#FAF3EA]">
                {settings.instagramHandle || '@hameds.royal'}
              </p>
            </div>
            <div className="dusty-peach-lower px-5 py-3.5">
              <a
                href={settings.instagramUrl || 'https://www.instagram.com/hameds.royal/'}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-chocolate inline-flex items-center px-4 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase"
              >
                Visit Instagram Profile
              </a>
            </div>
          </div>

          <div className="card-3d-shell rounded-[12px] overflow-hidden flex flex-col justify-between">
            <div className="p-5 space-y-1.5">
              <p className="text-xs tracking-[0.18em] uppercase text-[#E2BA82]">Facebook</p>
              <p className="text-lg font-medium text-[#FAF3EA]">
                {settings.facebookLabel || "HAMED's Royal"}
              </p>
            </div>
            <div className="dusty-peach-lower px-5 py-3.5 text-[#160C09]">
              {settings.facebookUrl ? (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-chocolate inline-flex items-center px-4 py-2 text-[11px] font-semibold tracking-[0.14em] uppercase"
                >
                  Visit Facebook Page
                </a>
              ) : (
                <p className="text-xs font-medium">
                  Search HAMED&apos;s Royal on Facebook.
                </p>
              )}
            </div>
          </div>

          <div className="card-3d-shell rounded-[12px] overflow-hidden flex flex-col justify-between">
            <div className="p-5 space-y-2">
              <p className="text-xs tracking-[0.18em] uppercase text-[#E2BA82]">Email</p>
              <p className="text-base font-medium text-[#FAF3EA] break-all">
                {settings.contactEmail || 'concierge@hamedsroyal.com'}
              </p>
            </div>
            <div className="dusty-peach-lower px-5 py-3 text-[#160C09]">
              <p className="text-xs font-medium">Pan-India Customer Support</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export const PoliciesPage: React.FC = () => {
  const sections = [
    {
      title: 'Shipping Policy',
      body: "HAMED'S ROYAL offers Pan-India delivery on all 50 ML signature fragrances. Orders placed via checkout are confirmed through our WhatsApp concierge and dispatched carefully with protective packaging.",
    },
    {
      title: 'No Return Policy',
      body: 'Due to hygiene, integrity, and the artisanal nature of fine fragrances, all products sold by HAMED’S ROYAL are strictly non-returnable once dispatched, subject to applicable consumer protection laws and statutory rights.',
    },
    {
      title: 'No Exchange Policy',
      body: 'Fragrances are strictly non-exchangeable after order dispatch, subject to applicable consumer protection laws and statutory rights.',
    },
    {
      title: 'Privacy Policy',
      body: 'Customer names, mobile numbers, and delivery addresses collected during checkout are used solely to fulfill and coordinate orders and are stored securely with strict access controls.',
    },
    {
      title: 'Terms & Conditions',
      body: 'All product prices are listed in Indian Rupees (INR). Prepaid orders initiated via WhatsApp are verified by our team prior to dispatch; opening WhatsApp does not by itself constitute completed payment.',
    },
  ];

  return (
    <main className="royal-beige-canvas text-[#F6EFE6] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E2BA82]">
            CUSTOMER POLICIES
          </p>
          <h1 className="font-serif-display text-4xl sm:text-5xl text-[#FAF3EA]">
            Store Policies
          </h1>
        </div>

        <div className="space-y-6">
          {sections.map((sec) => (
            <section
              key={sec.title}
              className="card-3d-shell rounded-[12px] overflow-hidden"
            >
              <div className="p-5 sm:p-6 space-y-2">
                <h2 className="font-serif-display font-medium text-2xl text-[#E8C58E]">{sec.title}</h2>
                <p className="text-sm text-[#E9DDD0]/88 leading-relaxed">{sec.body}</p>
              </div>
              <div className="dusty-peach-lower px-5 py-2 text-[11px] tracking-[0.14em] uppercase font-semibold text-[#160C09]">
                HAMED&apos;S ROYAL Assurance
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
};
