import { Link, useNavigate } from 'react-router-dom';
import { useCurrency } from '../context/CurrencyContext';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const threshold = cart.freeShippingThresholdCents || 15000;
  const remainingForFree = Math.max(0, threshold - cart.subtotalCents);
  const progressPct = Math.min(100, Math.round((cart.subtotalCents / threshold) * 100));

  const goCheckout = () => {
    setDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-polar-night-deep/45 backdrop-blur-sm flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={() => setDrawerOpen(false)}
    >
      <div
        className="animate-drawer-in w-full max-w-md h-full skeuo-chassis bg-white/75 dark:bg-polar-night/72 bg-gradient-to-b from-white/80 to-ice-glow/65 dark:from-polar-night/78 dark:to-polar-night-deep/82 border-l border-white/85 dark:border-dark-outline-variant flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-gutter-lg py-gutter-md border-b border-white/60 dark:border-dark-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-[#062E47] dark:text-cyan-glass">
              shopping_bag
            </span>
            <h2 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface">
              Shopping Bag ({cart.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close shopping bag"
            className="skeuo-btn-surface w-9 h-9 rounded-full bg-white/70 dark:bg-dark-surface-container/70 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <div className="px-gutter-lg py-gutter-md bg-white/45 dark:bg-dark-surface-container-low/55 border-b border-white/50 dark:border-dark-outline-variant">
          <div className="font-body text-body-sm font-medium text-[#1E293B] dark:text-dark-on-surface-variant mb-2">
            {remainingForFree === 0 && cart.subtotalCents > 0
              ? 'You unlocked complimentary studio shipping.'
              : `Add ${formatPrice(remainingForFree, { isCents: true })} more for complimentary shipping.`}
          </div>
          <div className="skeuo-well h-2 rounded-full bg-light-surface-container/70 dark:bg-dark-surface-container-lowest/70 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                remainingForFree === 0 && cart.subtotalCents > 0
                  ? 'bg-gradient-to-r from-mint to-mint-glow'
                  : 'bg-gradient-to-r from-cobalt-ribbon to-cyan-glass'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-gutter-lg py-gutter-md flex flex-col gap-gutter-md">
          {cart.items.length === 0 ? (
            <div className="my-auto text-center py-12 flex flex-col items-center gap-gutter-md">
              <span className="material-symbols-outlined text-display-lg text-azure-rich/40 dark:text-cyan-glass/40">
                shopping_bag
              </span>
              <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant">
                Your shopping bag is currently empty.
              </p>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="skeuo-btn-cyan px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg"
              >
                Explore Objects
              </button>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.productId}
                className="skeuo-card card-hover-animate rounded-md bg-white/60 dark:bg-dark-surface-container/55 border border-white/80 dark:border-dark-outline-variant p-gutter-md grid grid-cols-[72px_1fr] gap-gutter-md"
              >
                <Link
                  to={`/products/${item.slug || item.productId}`}
                  onClick={() => setDrawerOpen(false)}
                  className="skeuo-well w-[72px] h-[72px] rounded-sm overflow-hidden bg-white/75 dark:bg-dark-surface-container-lowest/70"
                >
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                </Link>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-start gap-2">
                    <Link
                      to={`/products/${item.slug || item.productId}`}
                      onClick={() => setDrawerOpen(false)}
                      className="font-title text-title-md text-[#062E47] dark:text-dark-on-surface hover:underline"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#475569] hover:text-error dark:text-dark-outline dark:hover:text-red-400 transition-transform hover:scale-110 active:scale-95"
                    >
                      <span className="material-symbols-outlined text-title-md">delete</span>
                    </button>
                  </div>

                  <div className="font-mono text-[11px] text-[#334155] dark:text-dark-on-surface-variant">
                    {item.sku} · {formatPrice(item.priceCents, { isCents: true })} each
                  </div>

                  <div className="flex justify-between items-center mt-1">
                    <div className="skeuo-well inline-flex items-center rounded-sm bg-white/70 dark:bg-dark-surface-container-lowest/75 border border-white/80 dark:border-dark-outline-variant h-8">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        aria-label="Decrease item quantity"
                        className="w-8 h-full text-[#062E47] dark:text-dark-on-surface font-mono hover:bg-white/60 dark:hover:bg-dark-surface-container/60 transition-colors"
                      >
                        −
                      </button>
                      <span className="min-w-[28px] text-center font-mono text-body-sm font-semibold text-[#062E47] dark:text-dark-on-surface">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={item.quantity >= item.stock}
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        aria-label="Increase item quantity"
                        className="w-8 h-full text-[#062E47] dark:text-dark-on-surface font-mono hover:bg-white/60 dark:hover:bg-dark-surface-container/60 transition-colors disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    <strong className="font-mono text-mono-md tabular-nums text-[#062E47] dark:text-cyan-glass">
                      {formatPrice(item.lineTotalCents, { isCents: true })}
                    </strong>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="px-gutter-lg py-gutter-md border-t border-white/60 dark:border-dark-outline-variant bg-white/55 dark:bg-dark-surface-container-low/75">
            <div className="flex flex-col gap-1.5 font-body text-body-md mb-4">
              <div className="flex justify-between text-[#1E293B] dark:text-dark-on-surface-variant">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatPrice(cart.subtotalCents, { isCents: true })}</span>
              </div>
              <div className="flex justify-between text-[#1E293B] dark:text-dark-on-surface-variant">
                <span>Shipping</span>
                <span className="font-mono tabular-nums">
                  {cart.shippingCents === 0 ? 'Complimentary' : formatPrice(cart.shippingCents, { isCents: true })}
                </span>
              </div>
              <div className="flex justify-between text-[#1E293B] dark:text-dark-on-surface-variant">
                <span>Estimated Tax (8%)</span>
                <span className="font-mono tabular-nums">{formatPrice(cart.taxCents, { isCents: true })}</span>
              </div>
              <div className="flex justify-between font-bold text-title-lg text-[#062E47] dark:text-dark-on-surface pt-2 border-t border-white/60 dark:border-dark-outline-variant">
                <span>Total</span>
                <span className="font-mono tabular-nums text-[#062E47] dark:text-cyan-glass">
                  {formatPrice(cart.totalCents, { isCents: true })}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-[1fr_1.4fr] gap-gutter-sm">
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="skeuo-btn-surface inline-flex items-center justify-center py-2.5 rounded-md bg-white/75 dark:bg-dark-surface-container/75 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-label-lg"
              >
                Full Bag
              </Link>
              <button
                type="button"
                onClick={goCheckout}
                className="skeuo-btn-cobalt inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-label text-label-lg"
              >
                <span>Checkout</span>
                <span className="material-symbols-outlined text-title-md">arrow_forward</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
