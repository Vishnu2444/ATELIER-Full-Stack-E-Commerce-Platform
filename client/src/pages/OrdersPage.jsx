import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STATUS_BADGE = {
  pending: 'bg-lemon text-lemon-deep',
  processing: 'bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure',
  shipped: 'bg-sky-glass text-azure-deep',
  delivered: 'bg-mint text-mint-deep',
  cancelled: 'bg-error text-on-error',
};

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const { formatPrice } = useCurrency();
  const { addToast } = useToast();
  const [searchParams] = useSearchParams();
  const placedOrderNumber = searchParams.get('placed');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await apiRequest('/orders');
      setOrders(data.orders || []);
    } catch (err) {
      addToast(err.message || 'Could not load orders', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, addToast]);

  useEffect(() => {
    if (!authLoading) loadOrders();
  }, [authLoading, loadOrders]);

  const cancelOrder = async (orderId) => {
    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status: 'cancelled' },
      });
      addToast('Order cancelled and inventory restored', 'info');
      loadOrders();
    } catch (err) {
      addToast(err.message || 'Could not cancel order', 'error');
    }
  };

  if (!authLoading && !user) {
    return (
      <main className="max-w-xl mx-auto w-full px-gutter-lg py-gutter-xl">
        <div className="skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-display-lg text-azure-rich/40 dark:text-cyan-glass/40">
            inventory_2
          </span>
          <h2 className="font-headline text-headline-md text-[#062E47] dark:text-dark-on-surface">
            Sign in to view your orders
          </h2>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant">
            Track shipments, inspect receipts, or cancel pending orders from your account.
          </p>
          <Link
            to="/login?redirect=/orders"
            className="skeuo-btn-cobalt px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-label text-label-lg"
          >
            Sign In
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-display text-headline-lg text-[#062E47] dark:text-dark-on-surface">Order History</h1>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant mt-1">
            Track fulfillment progress and itemized order receipts.
          </p>
        </div>
        <Link
          to="/"
          className="skeuo-btn-surface px-gutter-md py-2 rounded-md bg-white/70 dark:bg-dark-surface-container/70 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-label-lg"
        >
          Continue Shopping
        </Link>
      </div>

      {placedOrderNumber && (
        <div className="skeuo-card rounded-lg bg-mint/30 dark:bg-mint-deep/70 border border-mint/60 p-gutter-md flex items-center gap-3">
          <span className="material-symbols-outlined text-headline-md text-success dark:text-mint-glow">
            check_circle
          </span>
          <div>
            <strong className="font-title text-title-md text-[#062E47] dark:text-dark-on-surface">
              Order {placedOrderNumber} confirmed!
            </strong>
            <div className="font-body text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
              Inventory has been reserved and your studio dispatch is queued.
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-[#1E293B] dark:text-dark-on-surface-variant">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-display-lg text-azure-rich/40 dark:text-cyan-glass/40">
            inventory_2
          </span>
          <h3 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface">No orders placed yet</h3>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant">
            Your completed orders will appear here.
          </p>
          <Link
            to="/"
            className="skeuo-btn-cyan px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-md">
          {orders.map((order) => (
            <article
              key={order.id}
              className="skeuo-chassis card-hover-animate rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
            >
              <div className="flex flex-wrap justify-between items-center gap-3 pb-3 border-b border-white/60 dark:border-dark-outline-variant">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-title-md text-[#062E47] dark:text-cyan-glass">
                    {order.orderNumber}
                  </span>
                  <span
                    className={`px-3 py-0.5 rounded-full font-label text-label-sm capitalize ${
                      STATUS_BADGE[order.status] || 'bg-sky-glass text-azure-deep'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="font-mono text-body-sm text-[#334155] dark:text-dark-on-surface-variant">
                    {new Date(order.createdAt + 'Z').toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <strong className="font-mono text-title-lg text-[#062E47] dark:text-cyan-glass">
                    {formatPrice(order.totalCents, { isCents: true })}
                  </strong>
                  {order.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => cancelOrder(order.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-sm bg-error/15 text-error border border-error/30 font-label text-body-sm hover:bg-error/25 transition-transform active:scale-95"
                    >
                      <span className="material-symbols-outlined text-title-md">cancel</span>
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="skeuo-well rounded-md bg-white/55 dark:bg-dark-surface-container-low/65 p-2.5 flex items-center gap-3"
                  >
                    <img src={item.imageUrl} alt={item.productName} className="w-12 h-12 rounded-sm object-cover" />
                    <div className="text-body-sm">
                      <div className="font-semibold text-[#062E47] dark:text-dark-on-surface">{item.productName}</div>
                      <div className="font-mono text-[11px] text-[#334155] dark:text-dark-on-surface-variant">
                        {item.quantity} × {formatPrice(item.unitPriceCents, { isCents: true })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-white/50 dark:border-dark-outline-variant/60 flex flex-wrap justify-between gap-2 text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
                <span>
                  Ship to: {order.shippingAddress?.fullName}, {order.shippingAddress?.line1},{' '}
                  {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}
                </span>
                <span className="font-mono">
                  Subtotal {formatPrice(order.subtotalCents, { isCents: true })} · Shipping{' '}
                  {order.shippingCents === 0 ? 'Free' : formatPrice(order.shippingCents, { isCents: true })} · Tax{' '}
                  {formatPrice(order.taxCents, { isCents: true })}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
