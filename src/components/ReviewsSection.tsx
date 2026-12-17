import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ReviewsSection: React.FC = () => {
  const { reviews, products, user, signInWithGoogle, submitReview } = useStore();
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || 'zayn');
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!user) {
      await signInWithGoogle();
      return;
    }

    const nameToUse = (customerName || user.displayName || '').trim();
    if (nameToUse.length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (comment.trim().length < 5) {
      setErrorMsg('Please write a brief review (at least 5 characters).');
      return;
    }

    const product = products.find((p) => p.id === selectedProductId) || products[0];
    if (!product) return;

    setSubmitting(true);
    try {
      await submitReview({
        productId: product.id,
        productName: product.name,
        customerName: nameToUse,
        rating,
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-16 sm:py-20 royal-beige-band">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#E2BA82]">
            CLIENT IMPRESSIONS
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#FAF3EA] tracking-wide">
            THE HAMED&apos;S EXPERIENCE
          </h2>
        </div>

        {/* Review Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="card-3d-shell rounded-[12px] overflow-hidden flex flex-col justify-between"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[#E8C58E]" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5"
                        fill={i < review.rating ? 'currentColor' : 'none'}
                        strokeWidth={1.6}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] tracking-[0.14em] uppercase text-[#EFE5D8]/70">
                    {review.isDemo ? 'Sample Review' : review.reviewDateLabel}
                  </span>
                </div>
                <p className="text-sm text-[#FAF3EA]/92 leading-relaxed">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>

              <div className="dusty-peach-lower px-5 py-3 flex items-center justify-between gap-2 text-xs text-[#160C09]">
                <span className="font-semibold">{review.customerName}</span>
                <span className="font-semibold tracking-[0.14em] uppercase text-[#2A1713]">
                  {review.productName}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Submit Genuine Customer Review */}
        <div className="max-w-2xl mx-auto royal-beige-surface rounded-[12px] border border-[#E2BA82]/30 p-6 sm:p-8">
          <div className="space-y-1.5 mb-5">
            <h3 className="font-serif-display text-2xl text-[#FAF3EA]">
              Share Your Experience
            </h3>
            <p className="text-xs text-[#E9DDD0]/70">
              {user
                ? 'Write a genuine review for your HAMED’S ROYAL fragrance.'
                : 'Sign in with Google to submit a customer review.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                  Fragrance
                </label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/30 px-3.5 py-2.5 text-sm text-[#FAF3EA] focus:outline-none focus:border-[#EAB099]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.volume})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                  Your Name
                </label>
                <input
                  type="text"
                  value={customerName || user?.displayName || ''}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  maxLength={100}
                  className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/30 px-3.5 py-2.5 text-sm text-[#FAF3EA] placeholder:text-[#E9DDD0]/40 focus:outline-none focus:border-[#EAB099]"
                />
              </div>
            </div>

            <div>
              <span className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                Rating
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((starVal) => (
                  <button
                    key={starVal}
                    type="button"
                    onClick={() => setRating(starVal)}
                    aria-label={`Rate ${starVal} stars`}
                    className="p-1.5 text-[#EBC894] cursor-pointer"
                  >
                    <Star
                      className="w-5 h-5"
                      fill={starVal <= rating ? 'currentColor' : 'none'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] tracking-[0.14em] uppercase text-[#E2BA82] mb-1.5">
                Your Review
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Describe your impression of the fragrance and presentation..."
                maxLength={1000}
                className="w-full rounded-lg bg-[#352B21] border border-[#E2BA82]/30 px-3.5 py-2.5 text-sm text-[#FAF3EA] placeholder:text-[#E9DDD0]/40 focus:outline-none focus:border-[#EAB099]"
              />
            </div>

            {errorMsg && <p className="text-xs text-[#F0BCA7]">{errorMsg}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="btn-chocolate px-6 py-3 disabled:opacity-50 text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
            >
              {!user ? 'Sign In with Google to Review' : submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
