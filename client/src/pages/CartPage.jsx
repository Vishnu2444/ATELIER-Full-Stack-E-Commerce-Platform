import { Link } from 'react-router-dom';
import { useCurrency } from '../context/CurrencyContext';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { cart, updateQuantity, removeItem, clearCart } = useCart();
  const { formatPrice } = useCurrency();

  return (
    <main className="max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-display text-headline-lg text-[#062E47] dark:text-dark-on-surface">
            Your Shopping Bag
          </h1>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant mt-1">
            Review quantities and shipping totals before checkout.
          </p>
        </div>
        {cart.items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="skeuo-btn-surface px-gutter-md py-gutter-xs rounded-md bg-white/70 dark:bg-dark-surface-container/70 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-body-sm"
          >
            Clear Bag
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-display-lg text-azure-rich/40 dark:text-cyan-glass/40">
            shopping_bag
          </span>
          <h3 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface">Your bag is empty</h3>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant">
            Add curated objects from the catalog to start an order.
          </p>
          <Link
            to="/"
            className="skeuo-btn-cyan px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <div className="lg:col-span-8 skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/60 dark:border-dark-outline-variant font-mono text-label-sm uppercase tracking-wider text-azure-rich dark:text-dark-on-surface-variant">
                  <th className="p-4">Product</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Quantity</th>
                  <th className="p-4">Subtotal</th>
                  <th className="p-4" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/50 dark:divide-dark-outline-variant/50">
                {cart.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-14 h-14 rounded-sm object-cover skeuo-well"
                        />
                        <div>
                          <Link
                            to={`/products/${item.slug || item.productId}`}
                            className="font-title text-title-md text-[#062E47] dark:text-dark-on-surface hover:underline"
                          >
                            {item.name}
                          </Link>
                          <div className="font-mono text-[11px] text-[#334155] dark:text-dark-on-surface-variant">
                            {item.sku} · {item.stock} available
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-body-md text-[#062E47] dark:text-dark-on-surface">
                      {formatPrice(item.priceCents, { isCents: true })}
                    </td>
                    <td className="p-4">
                      <div className="skeuo-well inline-flex items-center rounded-sm bg-white/70 dark:bg-dark-surface-container-lowest/75 border border-white/80 dark:border-dark-outline-variant h-8">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-full font-mono text-[#062E47] dark:text-dark-on-surface"
                        >
                          −
                        </button>
                        <span className="min-w-[28px] text-center font-mono text-body-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.stock}
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-full font-mono text-[#062E47] dark:text-dark-on-surface disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-mono-md text-[#062E47] dark:text-cyan-glass">
                      {formatPrice(item.lineTotalCents, { isCents: true })}
                    </td>
                    <td className="p-4">
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#475569] hover:text-error dark:text-dark-outline dark:hover:text-red-400 transition-transform hover:scale-110"
                      >
                        <span className="material-symbols-outlined text-title-md">delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className="lg:col-span-4 skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface">Order Summary</h2>
            <div className="flex flex-col gap-2 font-body text-body-md">
              <div className="flex justify-between text-[#1E293B] dark:text-dark-on-surface-variant">
                <span>Items ({cart.itemCount})</span>
                <span className="font-mono tabular-nums">{formatPrice(cart.subtotalCents, { isCents: true })}</span>
              </div>
              <div className="flex justify-between text-[#1E293B] dark:text-dark-on-surface-variant">
                <span>Shipping</span>
                <span className="font-mono tabular-nums">
                  {cart.shippingCents === 0 ? 'Complimentary' : formatPrice(cart.shippingCents, { isCents: true })}
                </span>
              </div>
              <div className="flex justify-between text-[#1E293B] dark:text-dark-on-surface-variant">
                <span>Tax (8%)</span>
                <span className="font-mono tabular-nums">{formatPrice(cart.taxCents, { isCents: true })}</span>
              </div>
              <div className="flex justify-between font-bold text-title-lg text-[#062E47] dark:text-dark-on-surface pt-3 border-t border-white/60 dark:border-dark-outline-variant">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums text-[#062E47] dark:text-cyan-glass">
                  {formatPrice(cart.totalCents, { isCents: true })}
                </span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="skeuo-btn-cobalt inline-flex items-center justify-center gap-2 py-3 rounded-md bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-label text-label-lg"
            >
              <span>Proceed to Checkout</span>
              <span className="material-symbols-outlined text-title-md">arrow_forward</span>
            </Link>
            <Link
              to="/"
              className="skeuo-btn-surface inline-flex items-center justify-center py-2.5 rounded-md bg-white/70 dark:bg-dark-surface-container/70 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-label-lg"
            >
              Continue Browsing
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}
