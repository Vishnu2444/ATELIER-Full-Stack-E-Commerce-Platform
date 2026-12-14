import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCurrency } from '../context/CurrencyContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock || adding) return;
    setAdding(true);
    try {
      await addItem(product.id, 1, { openDrawer: true });
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1300);
    } catch {
      // handled by toast
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="product-card skeuo-card card-hover-animate glass-text-contrast group h-full rounded-lg bg-white/64 dark:bg-[#0B1220]/62 bg-gradient-to-br from-white/74 via-white/60 to-[#E5F4FF]/54 dark:from-[#121D30]/68 dark:via-[#0B1220]/62 dark:to-[#070C16]/68 border-[1.5px] border-azure-rich/35 ring-1 ring-azure-rich/15 dark:ring-0 dark:border-dark-outline-variant/85 p-gutter-md flex flex-col justify-between gap-gutter-md">
      <div className="flex flex-col gap-gutter-md">
        <header className="flex items-center justify-between gap-gutter-sm">
          <span className="px-gutter-sm py-gutter-xs rounded-full bg-white/70 dark:bg-dark-surface-container-high/75 text-[#062E47] dark:text-dark-on-surface-variant border border-white/80 dark:border-0 font-label text-label-sm">
            {product.category}
          </span>
          {outOfStock ? (
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-error text-on-error font-label text-label-sm">
              Sold Out
            </span>
          ) : lowStock ? (
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-lemon text-lemon-deep font-label text-label-sm">
              {product.stock} left
            </span>
          ) : product.featured ? (
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-label text-label-sm">
              Featured
            </span>
          ) : (
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-white/65 dark:bg-dark-surface-container-high/75 text-azure-rich dark:text-dark-on-surface-variant border border-white/75 dark:border-0 font-mono text-label-sm">
              {product.sku}
            </span>
          )}
        </header>

        <Link
          to={`/products/${product.slug || product.id}`}
          className="skeuo-well rounded-md bg-white/62 dark:bg-dark-surface-container-lowest/55 border border-white/75 dark:border-dark-outline-variant/60 h-44 overflow-hidden flex items-center justify-center"
        >
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-108 dark:brightness-95"
          />
        </Link>

        <div className="flex flex-col gap-gutter-xs">
          <Link to={`/products/${product.slug || product.id}`} className="hover:underline">
            <h3 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface group-hover:text-cobalt-ribbon dark:group-hover:text-cyan-glass transition-colors">
              {product.name}
            </h3>
          </Link>
          <p className="font-body text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant line-clamp-2">
            {product.description}
          </p>
        </div>
      </div>

      <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-white/60 dark:border-dark-outline-variant/60">
        <div className="flex flex-col">
          <span className="font-mono text-mono-md tabular-nums font-bold text-[#062E47] dark:text-cyan-glass">
            {formatPrice(product.priceCents, { isCents: true })}
          </span>
          <span className="font-mono text-[11px] font-medium text-[#334155] dark:text-dark-outline">
            ★ {Number(product.rating || 4.8).toFixed(1)} ({product.reviewCount || 0})
          </span>
        </div>

        <button
          type="button"
          disabled={outOfStock || adding}
          onClick={handleAdd}
          className={`add-bag-btn px-gutter-md py-gutter-xs rounded-sm font-label text-label-lg inline-flex items-center gap-1.5 ${
            outOfStock
              ? 'skeuo-well bg-light-surface-container/70 dark:bg-dark-surface-container-lowest/70 text-light-outline dark:text-dark-outline cursor-not-allowed'
              : justAdded
              ? 'skeuo-btn-cobalt animate-add-pop bg-gradient-to-r from-mint to-cyan-glass text-mint-deep border border-white/90'
              : 'skeuo-btn-cyan bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] border border-white/85'
          }`}
        >
          {outOfStock ? (
            'Unavailable'
          ) : justAdded ? (
            <>
              <span className="material-symbols-outlined text-title-md">check</span>
              <span>Added</span>
            </>
          ) : adding ? (
            <>
              <span className="material-symbols-outlined text-title-md animate-spin">progress_activity</span>
              <span>Adding...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-title-md transition-transform group-hover:scale-110">
                add_shopping_cart
              </span>
              <span>Add to Bag</span>
            </>
          )}
        </button>
      </footer>
    </article>
  );
}
