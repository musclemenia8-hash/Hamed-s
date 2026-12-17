import React, { useState } from 'react';
import { Package, ShieldCheck, User as UserIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderItem } from '../types/store';

export const AccountAndOrdersPage: React.FC<{ mode: 'account' | 'orders' }> = ({ mode }) => {
  const {
    user,
    isAdmin,
    myOrders,
    privateProfile,
    signInWithGoogle,
    signOutUser,
    cancelPendingOrder,
    loadOrderItems,
    navigate,
  } = useStore();

  const [expandedOrderItems, setExpandedOrderItems] = useState<Record<string, OrderItem[]>>({});
  const [loadingItemsId, setLoadingItemsId] = useState<string | null>(null);

  const handleToggleItems = async (orderId: string) => {
    if (expandedOrderItems[orderId]) {
      const copy = { ...expandedOrderItems };
      delete copy[orderId];
      setExpandedOrderItems(copy);
      return;
    }
    setLoadingItemsId(orderId);
    try {
      const items = await loadOrderItems(orderId);
      setExpandedOrderItems((prev) => ({ ...prev, [orderId]: items }));
    } finally {
      setLoadingItemsId(null);
    }
  };

  if (!user) {
    return (
      <main className="min-h-[65vh] royal-beige-canvas text-[#F6EFE6] py-20 px-4">
        <div className="max-w-md mx-auto card-3d-shell rounded-[12px] overflow-hidden text-center">
          <div className="p-8 space-y-4">
            <UserIcon className="w-10 h-10 text-[#F0BCA7] mx-auto" strokeWidth={1.4} />
            <h1 className="font-serif-display text-3xl text-[#FAF3EA]">
              {mode === 'orders' ? 'My Orders' : 'My Account'}
            </h1>
            <p className="text-sm text-[#E9DDD0]/80">
              Sign in with your Google account to view your private order history, saved delivery
              details, and synced wishlist.
            </p>
          </div>
          <div className="dusty-peach-lower px-8 py-5">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="btn-chocolate w-full py-3.5 text-xs font-semibold tracking-[0.18em] uppercase cursor-pointer"
            >
              Sign In with Google
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] royal-beige-canvas text-[#F6EFE6] py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Account Header */}
        <section className="card-3d-shell rounded-[12px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-[11px] tracking-[0.22em] uppercase text-[#E2BA82]">
              HAMED&apos;S ROYAL MEMBER
            </p>
            <h1 className="font-serif-display text-3xl text-[#FAF3EA]">
              {user.displayName || 'Valued Guest'}
            </h1>
            <p className="text-sm text-[#E9DDD0]/75">{user.email}</p>
            {privateProfile?.city && (
              <p className="text-xs text-[#E9DDD0]/60 pt-1">
                Saved Address: {privateProfile.houseNumber}, {privateProfile.locality},{' '}
                {privateProfile.city}, {privateProfile.state} - {privateProfile.pinCode}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="btn-chocolate px-5 py-2.5 text-xs font-semibold tracking-[0.15em] uppercase flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Seller Admin</span>
              </button>
            )}
            <button
              type="button"
              onClick={signOutUser}
              className="btn-chocolate-outline px-5 py-2.5 text-xs tracking-[0.15em] uppercase cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </section>

        {/* Orders List */}
        <section className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#E2BA82]/25 pb-3">
            <div className="flex items-center gap-2.5">
              <Package className="w-5 h-5 text-[#F0BCA7]" strokeWidth={1.6} />
              <h2 className="font-serif-display text-2xl sm:text-3xl text-[#FAF3EA]">
                Order History
              </h2>
            </div>
            <span className="text-xs tracking-[0.14em] uppercase text-[#E9DDD0]/65 tabular-nums">
              {myOrders.length} {myOrders.length === 1 ? 'Order' : 'Orders'}
            </span>
          </div>

          {myOrders.length === 0 ? (
            <div className="card-3d-shell rounded-[12px] p-10 text-center space-y-4">
              <p className="font-serif-display text-2xl text-[#FAF3EA]/90">
                No orders placed yet
              </p>
              <button
                type="button"
                onClick={() => navigate('shop')}
                className="btn-chocolate px-6 py-3 text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
              >
                Explore Fragrances
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myOrders.map((order) => (
                <article
                  key={order.id}
                  className="card-3d-shell rounded-[12px] overflow-hidden"
                >
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F6EFE6]/10 pb-3">
                      <div>
                        <p className="text-sm font-semibold tracking-[0.12em] text-[#F0BCA7] tabular-nums">
                          {order.orderCode}
                        </p>
                        <p className="text-xs text-[#E9DDD0]/75 mt-0.5">
                          {order.itemsSummary}
                        </p>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <p className="text-base font-semibold text-[#FAF3EA] tabular-nums">
                          ₹{order.totalAmount}
                        </p>
                        <p className="text-[11px] tracking-[0.14em] uppercase text-[#EBC894]">
                          Order: {order.orderStatus} · Payment: {order.paymentStatus.replace('_', ' ')}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-[#E9DDD0]/80 space-y-1">
                      <p>
                        <span className="text-[#E9DDD0]/60">Recipient:</span> {order.customerName} (
                        {order.mobile})
                      </p>
                      <p>
                        <span className="text-[#E9DDD0]/60">Delivery Address:</span>{' '}
                        {order.fullAddress}
                      </p>
                    </div>

                    {expandedOrderItems[order.id] && (
                      <div className="pt-3 border-t border-[#F6EFE6]/10 space-y-2">
                        {expandedOrderItems[order.id].map((item, idx) => (
                          <div
                            key={`${item.productId}-${idx}`}
                            className="flex items-center justify-between text-xs text-[#E9DDD0]/85"
                          >
                            <span>
                              {item.productName} ({item.volume}) × {item.quantity}
                            </span>
                            <span className="tabular-nums text-[#F0BCA7]">₹{item.lineTotal}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="dusty-peach-lower px-5 py-3 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleToggleItems(order.id)}
                      className="btn-chocolate-secondary px-4 py-2 text-[11px] tracking-[0.14em] uppercase cursor-pointer"
                    >
                      {loadingItemsId === order.id
                        ? 'Loading...'
                        : expandedOrderItems[order.id]
                        ? 'Hide Items'
                        : 'View Line Items'}
                    </button>

                    {order.orderStatus === 'pending' && (
                      <button
                        type="button"
                        onClick={() => cancelPendingOrder(order.id)}
                        className="btn-chocolate px-4 py-2 text-[11px] tracking-[0.14em] uppercase cursor-pointer"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
