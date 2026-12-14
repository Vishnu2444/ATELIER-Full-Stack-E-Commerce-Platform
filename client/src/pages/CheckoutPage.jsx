import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const INPUT_CLS =
  'skeuo-well w-full rounded-md bg-white/90 dark:bg-[#101827]/90 border border-azure-rich/25 dark:border-dark-outline-variant text-[#041E30] dark:text-[#F8FAFC] placeholder:text-[#475569] dark:placeholder:text-[#94A3B8] font-body text-body-md px-3 py-2 focus:ring-2 focus:ring-cyan-glass';

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const { cart, fetchCart } = useCart();
  const { formatPrice } = useCurrency();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('US');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.name || '');
      setLine1(user.address?.line1 || '');
      setLine2(user.address?.line2 || '');
      setCity(user.address?.city || '');
      setState(user.address?.state || '');
      setPostalCode(user.address?.postalCode || '');
      setCountry(user.address?.country || 'US');
    }
  }, [user]);

  if (!authLoading && !user) {
    return (
      <main className="max-w-xl mx-auto w-full px-gutter-lg py-gutter-xl">
        <div className="skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-display-lg text-cobalt-ribbon dark:text-cyan-glass">
            lock
          </span>
          <h2 className="font-headline text-headline-md text-[#062E47] dark:text-dark-on-surface">
            Sign in to complete checkout
          </h2>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant">
            Your current bag items will stay preserved and merge automatically when you sign in or register.
          </p>
          <Link
            to="/login?redirect=/checkout"
            className="skeuo-btn-cobalt px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-label text-label-lg"
          >
            Sign In or Create Account
          </Link>
        </div>
      </main>
    );
  }

  if (cart.items.length === 0) {
    return (
      <main className="max-w-xl mx-auto w-full px-gutter-lg py-gutter-xl">
        <div className="skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <h2 className="font-headline text-headline-md text-[#062E47] dark:text-dark-on-surface">
            Your shopping bag is empty
          </h2>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant">
            Add items to your bag before checking out.
          </p>
          <Link
            to="/"
            className="skeuo-btn-cyan px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg"
          >
            Return to Catalog
          </Link>
        </div>
      </main>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await apiRequest('/orders', {
        method: 'POST',
        body: {
          shippingAddress: { fullName, line1, line2, city, state, postalCode, country },
          paymentMethod,
          notes,
        },
      });
      await fetchCart();
      addToast(`Order ${data.order.orderNumber} confirmed!`, 'success');
      navigate(`/orders?placed=${encodeURIComponent(data.order.orderNumber)}`, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to place order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
      <div>
        <h1 className="font-display text-headline-lg text-[#062E47] dark:text-dark-on-surface">Checkout</h1>
        <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant mt-1">
          Confirm shipping destination and place your order.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <form
          onSubmit={handlePlaceOrder}
          className="lg:col-span-7 skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-md"
        >
          <h2 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface">1. Shipping Destination</h2>

          {error && (
            <div className="p-3 rounded-md bg-error/10 border border-error/30 text-error font-body text-body-sm">
              {error}
            </div>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
              Recipient Name
            </span>
            <input className={INPUT_CLS} required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
              Street Address
            </span>
            <input
              className={INPUT_CLS}
              required
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="742 Valencia Street"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
              Apartment / Suite (Optional)
            </span>
            <input className={INPUT_CLS} value={line2} onChange={(e) => setLine2(e.target.value)} />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">City</span>
              <input className={INPUT_CLS} required value={city} onChange={(e) => setCity(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
                State / Region
              </span>
              <input className={INPUT_CLS} required value={state} onChange={(e) => setState(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
                Postal Code
              </span>
              <input
                className={INPUT_CLS}
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
                Country
              </span>
              <input className={INPUT_CLS} required value={country} onChange={(e) => setCountry(e.target.value)} />
            </label>
          </div>

          <h2 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface pt-2">
            2. Payment &amp; Delivery Notes
          </h2>

          <label className="flex flex-col gap-1">
            <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
              Payment Method
            </span>
            <select className={INPUT_CLS} value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="card">Credit / Debit Card</option>
              <option value="express">Express Studio Pay</option>
              <option value="invoice">Corporate Net-30 Invoice</option>
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
              Order Notes (Optional)
            </span>
            <textarea
              className={INPUT_CLS}
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Gate code, gift note, or delivery instructions..."
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="skeuo-btn-cobalt mt-2 py-3 rounded-md bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-label text-label-lg inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-title-md">check_circle</span>
            <span>
              {submitting ? 'Placing Order...' : `Place Order · ${formatPrice(cart.totalCents, { isCents: true })}`}
            </span>
          </button>
        </form>

        <aside className="lg:col-span-5 skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface">
            Bag Summary ({cart.itemCount})
          </h2>

          <div className="flex flex-col gap-3">
            {cart.items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between gap-3 text-body-md">
                <div className="flex items-center gap-3">
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-11 h-11 rounded-sm object-cover skeuo-well"
                  />
                  <div>
                    <div className="font-semibold text-[#062E47] dark:text-dark-on-surface">{item.name}</div>
                    <div className="font-mono text-[11px] text-[#334155] dark:text-dark-on-surface-variant">
                      Qty {item.quantity}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-mono-md text-[#062E47] dark:text-cyan-glass">
                  {formatPrice(item.lineTotalCents, { isCents: true })}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-white/60 dark:border-dark-outline-variant pt-3 flex flex-col gap-2 font-body text-body-md">
            <div className="flex justify-between text-[#1E293B] dark:text-dark-on-surface-variant">
              <span>Subtotal</span>
              <span className="font-mono">{formatPrice(cart.subtotalCents, { isCents: true })}</span>
            </div>
            <div className="flex justify-between text-[#1E293B] dark:text-dark-on-surface-variant">
              <span>Shipping</span>
              <span className="font-mono">
                {cart.shippingCents === 0 ? 'Complimentary' : formatPrice(cart.shippingCents, { isCents: true })}
              </span>
            </div>
            <div className="flex justify-between text-[#1E293B] dark:text-dark-on-surface-variant">
              <span>Tax (8%)</span>
              <span className="font-mono">{formatPrice(cart.taxCents, { isCents: true })}</span>
            </div>
            <div className="flex justify-between font-bold text-title-lg text-[#062E47] dark:text-dark-on-surface pt-2 border-t border-white/60 dark:border-dark-outline-variant">
              <span>Total</span>
              <span className="font-mono text-[#062E47] dark:text-cyan-glass">
                {formatPrice(cart.totalCents, { isCents: true })}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
