import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useCurrency } from '../context/CurrencyContext';
import FilterBar from '../components/FilterBar';
import ProductCard from '../components/ProductCard';

export default function CatalogPage() {
  const { formatPrice } = useCurrency();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const featuredOnly = searchParams.get('featured') === 'true';
  const sort = searchParams.get('sort') || 'featured';
  const page = Number(searchParams.get('page') || 1);

  const updateParam = (key, value, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    if (value === '' || value === false || value === null || value === undefined) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (resetPage) next.set('page', '1');
    setSearchParams(next, { replace: true });
  };

  const updatePriceRange = (min, max) => {
    const next = new URLSearchParams(searchParams);
    if (min) next.set('minPrice', min);
    else next.delete('minPrice');
    if (max) next.set('maxPrice', max);
    else next.delete('maxPrice');
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    let cancelled = false;
    apiRequest('/categories')
      .then((data) => {
        if (!cancelled) setCategories(data.categories || []);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (category) qs.set('category', category);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (inStockOnly) qs.set('inStock', 'true');
    if (featuredOnly) qs.set('featured', 'true');
    if (sort) qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('limit', '9');

    apiRequest(`/products?${qs.toString()}`)
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products || []);
        setPagination(data.pagination || { page: 1, limit: 9, total: 0, totalPages: 1 });
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Unable to load products');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [search, category, minPrice, maxPrice, inStockOnly, featuredOnly, sort, page]);

  const totalCatalogCount = categories.reduce((sum, c) => sum + c.count, 0);

  return (
    <main id="top" className="max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
      {/* Hero Chassis Panel (Translucent Frosted Glass) */}
      <section className="skeuo-chassis glass-text-contrast rounded-xl bg-white/64 dark:bg-[#0B1220]/62 bg-gradient-to-br from-white/74 via-white/60 to-[#E5F4FF]/54 dark:from-[#121D30]/68 dark:via-[#0B1220]/62 dark:to-[#070C16]/68 border border-white/85 ring-1 ring-azure-rich/15 dark:ring-0 dark:border-dark-outline-variant/85 p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="inline-flex items-center gap-gutter-sm self-start px-gutter-md py-gutter-xs rounded-full bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure skeuo-btn-cobalt" style={{ textShadow: 'none' }}>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-mono text-label-sm uppercase tracking-widest">Winter Collection 2026</span>
          </div>

          <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-balance text-[#041E30] dark:text-[#F8FAFC]">
            Objects engineered for calm, tactile workspaces.
          </h1>

          <p className="font-body text-body-md font-medium text-pretty max-w-prose text-[#0F172A] dark:text-[#E2E8F0]">
            Precision audio, anodized desk instruments, and warm kitchen tools crafted in small batches with
            transparent inventory and fast dispatch.
          </p>

          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm" style={{ textShadow: 'none' }}>
            <a
              href="#catalog"
              className="skeuo-btn-cyan inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#041E30] border border-white font-label text-label-lg"
            >
              <span>Browse Catalog</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </a>

            <Link
              to="/orders"
              className="skeuo-btn-cobalt inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure border border-white/30 font-label text-label-lg"
            >
              <span>Track Orders</span>
            </Link>
          </div>
        </div>

        {/* 2x2 Recessed Stat Wells */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-gutter-md">
          <div className="skeuo-well card-hover-animate rounded-lg bg-white/64 dark:bg-[#0D1626]/65 border border-white/80 dark:border-dark-outline-variant/85 p-gutter-lg flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-headline-md tabular-nums text-[#041E30] dark:text-cyan-glass">
                {totalCatalogCount || 12}
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cobalt-ribbon to-cyan-glass" />
            </div>
            <span className="font-body text-body-sm font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              Curated SKUs
            </span>
          </div>

          <div className="skeuo-well card-hover-animate rounded-lg bg-white/64 dark:bg-[#0D1626]/65 border border-white/80 dark:border-dark-outline-variant/85 p-gutter-lg flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-headline-md tabular-nums text-[#041E30] dark:text-cyan-glass">
                {categories.length || 4}
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cyan-glass to-cobalt-ribbon" />
            </div>
            <span className="font-body text-body-sm font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              Design Categories
            </span>
          </div>

          <div className="skeuo-well card-hover-animate rounded-lg bg-white/64 dark:bg-[#0D1626]/65 border border-white/80 dark:border-dark-outline-variant/85 p-gutter-lg flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-headline-md tabular-nums text-[#041E30] dark:text-cyan-glass">24h</span>
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cyan-glass to-cobalt-ribbon" />
            </div>
            <span className="font-body text-body-sm font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              Studio Dispatch
            </span>
          </div>

          <div className="skeuo-well card-hover-animate rounded-lg bg-white/64 dark:bg-[#0D1626]/65 border border-white/80 dark:border-dark-outline-variant/85 p-gutter-lg flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-mono text-headline-md text-[#041E30] dark:text-cyan-glass">Free</span>
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-cobalt-ribbon to-cyan-glass" />
            </div>
            <span className="font-body text-body-sm font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
              Shipping Over {formatPrice(15000, { isCents: true })}
            </span>
          </div>
        </div>
      </section>

      {/* Catalog Workspace: Sidebar + Product Grid */}
      <section id="catalog" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <FilterBar
          minPrice={minPrice}
          maxPrice={maxPrice}
          inStockOnly={inStockOnly}
          featuredOnly={featuredOnly}
          onPriceRangeChange={updatePriceRange}
          onInStockChange={(val) => updateParam('inStock', val)}
          onFeaturedChange={(val) => updateParam('featured', val)}
          onReset={resetAllFilters}
        />

        <div className="lg:col-span-9 flex flex-col gap-gutter-md">
          {/* Filter Summary Bar */}
          <div className="skeuo-card glass-text-contrast rounded-lg bg-white/64 dark:bg-[#0B1220]/62 bg-gradient-to-r from-white/74 via-white/60 to-[#E5F4FF]/54 dark:from-[#121D30]/68 dark:via-[#0B1220]/62 dark:to-[#070C16]/68 border border-white/85 ring-1 ring-azure-rich/15 dark:ring-0 dark:border-dark-outline-variant/85 px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
            <p id="catalog-count" className="font-body text-body-md font-medium text-[#0F172A] dark:text-[#E2E8F0]">
              {loading ? (
                'Loading catalog...'
              ) : (
                <>
                  Showing{' '}
                  <span className="font-mono tabular-nums font-bold text-[#041E30] dark:text-[#F8FAFC]">
                    {products.length}
                  </span>{' '}
                  of{' '}
                  <span className="font-mono tabular-nums font-bold text-[#041E30] dark:text-[#F8FAFC]">
                    {pagination.total}
                  </span>{' '}
                  objects
                  {category ? ` in ${category}` : ''}
                  {search ? ` matching “${search}”` : ''}
                </>
              )}
            </p>

            <div className="flex items-center gap-gutter-sm" style={{ textShadow: 'none' }}>
              <label
                htmlFor="sort-select"
                className="font-body text-body-sm font-bold text-[#0F172A] dark:text-[#E2E8F0]"
              >
                Sort by
              </label>
              <select
                id="sort-select"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="skeuo-well rounded-md bg-white/88 dark:bg-[#101827]/90 border border-azure-rich/25 dark:border-dark-outline-variant text-[#041E30] dark:text-[#F8FAFC] font-label text-label-lg px-gutter-md py-gutter-xs focus:ring-2 focus:ring-cyan-glass"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating_desc">Top Rated</option>
              </select>
            </div>
          </div>

          {error ? (
            <div className="skeuo-chassis rounded-lg bg-white/60 dark:bg-polar-night/50 border border-white/80 dark:border-dark-outline-variant p-gutter-xl text-center">
              <h3 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface">
                Could not load catalog
              </h3>
              <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant mt-2">{error}</p>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="skeuo-card h-80 rounded-lg bg-white/45 dark:bg-polar-night/40 border border-white/70 dark:border-dark-outline-variant animate-pulse"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="skeuo-chassis rounded-lg bg-white/60 dark:bg-polar-night/50 border border-white/80 dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <h3 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface">
                No matching objects found
              </h3>
              <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant">
                Try clearing your search query or adjusting your price and category filters.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="skeuo-btn-cyan px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg"
              >
                Show all products
              </button>
            </div>
          ) : (
            <>
              <div
                id="product-grid"
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch"
              >
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-gutter-sm pt-gutter-md">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', page - 1, { resetPage: false })}
                    className="skeuo-btn-surface px-gutter-md py-gutter-xs rounded-sm bg-white/70 dark:bg-dark-surface-container/65 text-[#062E47] dark:text-dark-on-surface border border-white/80 dark:border-dark-outline-variant font-label text-body-sm disabled:opacity-45"
                  >
                    Previous
                  </button>
                  <span className="font-mono text-body-sm font-semibold text-[#0F172A] dark:text-dark-on-surface-variant px-gutter-sm">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => updateParam('page', page + 1, { resetPage: false })}
                    className="skeuo-btn-surface px-gutter-md py-gutter-xs rounded-sm bg-white/70 dark:bg-dark-surface-container/65 text-[#062E47] dark:text-dark-on-surface border border-white/80 dark:border-dark-outline-variant font-label text-body-sm disabled:opacity-45"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
