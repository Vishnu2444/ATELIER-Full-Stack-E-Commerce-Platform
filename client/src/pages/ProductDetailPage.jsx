import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useCurrency } from '../context/CurrencyContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const { addItem } = useCart();
  const { formatPrice } = useCurrency();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setQuantity(1);

    apiRequest(`/products/${encodeURIComponent(idOrSlug)}`)
      .then((data) => {
        if (cancelled) return;
        setProduct(data.product);
        return apiRequest(`/products?category=${encodeURIComponent(data.product.category)}&limit=4`);
      })
      .then((relData) => {
        if (cancelled || !relData) return;
        setRelated(
          (relData.products || [])
            .filter((p) => String(p.id) !== String(idOrSlug) && p.slug !== idOrSlug)
            .slice(0, 3)
        );
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Product not found');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [idOrSlug]);

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl">
        <div className="skeuo-chassis rounded-xl p-gutter-xl bg-white/55 dark:bg-polar-night/48">
          Loading product details...
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl">
        <div className="skeuo-chassis rounded-xl p-gutter-xl bg-white/58 dark:bg-polar-night/50 text-center flex flex-col items-center gap-gutter-md">
          <h2 className="font-headline text-headline-md text-[#062E47] dark:text-dark-on-surface">
            Object Not Found
          </h2>
          <p className="text-[#1E293B] dark:text-dark-on-surface-variant">{error}</p>
          <Link
            to="/"
            className="skeuo-btn-cyan px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg"
          >
            Back to Catalog
          </Link>
        </div>
      </main>
    );
  }

  const outOfStock = product.stock <= 0;
  const maxQty = Math.max(1, product.stock);
  const specs = product.specs && typeof product.specs === 'object' ? Object.entries(product.specs) : [];

  const handleAdd = async () => {
    if (outOfStock || adding) return;
    setAdding(true);
    try {
      await addItem(product.id, quantity, { openDrawer: true });
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1300);
    } finally {
      setAdding(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
      <div>
        <Link
          to="/"
          className="skeuo-btn-surface inline-flex items-center gap-2 px-gutter-md py-gutter-xs rounded-full bg-white/65 dark:bg-dark-surface-container/65 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-body-sm"
        >
          <span className="material-symbols-outlined text-title-md">arrow_back</span>
          <span>Back to catalog</span>
        </Link>
      </div>

      <section className="skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 bg-gradient-to-br from-white/68 via-white/54 to-[#E5F4FF]/48 dark:from-polar-night-mid/54 dark:via-polar-night/48 dark:to-polar-night-deep/54 border border-white/80 ring-1 ring-azure-rich/10 dark:ring-0 dark:border-dark-outline-variant/85 p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-6 skeuo-well rounded-lg overflow-hidden bg-white/65 dark:bg-dark-surface-container-lowest/55 border border-white/80 dark:border-dark-outline-variant aspect-[4/3] group">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        <div className="lg:col-span-6 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-white/75 dark:bg-dark-surface-container-high/80 text-[#062E47] dark:text-dark-on-surface font-label text-label-sm">
              {product.category}
            </span>
            <span className="font-mono text-label-sm text-[#334155] dark:text-dark-on-surface-variant">
              SKU: {product.sku}
            </span>
            {outOfStock ? (
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-error text-on-error font-label text-label-sm">
                Out of Stock
              </span>
            ) : (
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-mint/40 text-mint-deep dark:bg-mint-deep dark:text-mint-glow font-label text-label-sm">
                {product.stock} in stock
              </span>
            )}
          </div>

          <h1 className="font-display text-headline-lg sm:text-display-lg-mobile text-[#062E47] dark:text-dark-on-surface">
            {product.name}
          </h1>

          <div className="flex items-center gap-2 font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant">
            <span className="text-cobalt-ribbon dark:text-cyan-glass">★</span>
            <strong className="text-[#062E47] dark:text-dark-on-surface">{Number(product.rating || 4.8).toFixed(1)}</strong>
            <span>({product.reviewCount || 0} verified reviews)</span>
          </div>

          <div className="font-mono text-headline-lg text-[#062E47] dark:text-cyan-glass tabular-nums">
            {formatPrice(product.priceCents, { isCents: true })}
          </div>

          <p className="font-body text-body-md text-[#0F172A] dark:text-dark-on-surface-variant leading-relaxed">
            {product.description}
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md pt-2">
            <div className="skeuo-well inline-flex items-center rounded-md bg-white/70 dark:bg-dark-surface-container-lowest/75 border border-white/80 dark:border-dark-outline-variant h-11">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={outOfStock || quantity <= 1}
                aria-label="Decrease quantity"
                className="w-10 h-full font-mono text-title-lg text-[#062E47] dark:text-dark-on-surface disabled:opacity-40"
              >
                −
              </button>
              <span className="min-w-[36px] text-center font-mono text-title-md text-[#062E47] dark:text-dark-on-surface">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                disabled={outOfStock || quantity >= maxQty}
                aria-label="Increase quantity"
                className="w-10 h-full font-mono text-title-lg text-[#062E47] dark:text-dark-on-surface disabled:opacity-40"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock || adding}
              onClick={handleAdd}
              className={`flex-1 min-w-[220px] h-11 inline-flex items-center justify-center gap-2 px-gutter-lg rounded-md font-label text-label-lg disabled:opacity-50 ${
                justAdded
                  ? 'skeuo-btn-cobalt animate-add-pop bg-gradient-to-r from-mint to-cyan-glass text-mint-deep'
                  : 'skeuo-btn-cyan bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47]'
              }`}
            >
              <span className="material-symbols-outlined text-title-md">
                {justAdded ? 'check' : 'shopping_bag'}
              </span>
              <span>
                {outOfStock ? 'Out of Stock' : justAdded ? 'Added to Bag ✓' : adding ? 'Adding...' : 'Add to Shopping Bag'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 font-body text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-md text-azure-rich dark:text-cyan-glass">
                local_shipping
              </span>
              <span>24h Dispatch</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-md text-azure-rich dark:text-cyan-glass">
                verified_user
              </span>
              <span>2-Year Warranty</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-md text-azure-rich dark:text-cyan-glass">
                assignment_return
              </span>
              <span>30-Day Returns</span>
            </div>
          </div>

          {specs.length > 0 && (
            <div className="skeuo-well rounded-md bg-white/55 dark:bg-dark-surface-container-low/60 border border-white/75 dark:border-dark-outline-variant p-gutter-md mt-2">
              <h3 className="font-mono text-label-sm uppercase tracking-widest text-azure-rich dark:text-cyan-glass mb-2">
                Specifications
              </h3>
              <div className="divide-y divide-azure-rich/10 dark:divide-dark-outline-variant/50">
                {specs.map(([key, val]) => (
                  <div key={key} className="py-2 flex justify-between text-body-sm">
                    <span className="text-[#334155] dark:text-dark-on-surface-variant">{key}</span>
                    <span className="font-semibold text-[#062E47] dark:text-dark-on-surface">{String(val)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-display text-headline-md text-[#062E47] dark:text-dark-on-surface">
            More in {product.category}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
