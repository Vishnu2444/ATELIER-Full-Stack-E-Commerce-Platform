import { useCurrency } from '../context/CurrencyContext';

export default function FilterBar({
  minPrice,
  maxPrice,
  inStockOnly,
  featuredOnly,
  onPriceRangeChange,
  onInStockChange,
  onFeaturedChange,
  onReset,
}) {
  const { formatPrice } = useCurrency();

  const PRICE_PRESETS = [
    { id: 'all', label: 'All Prices', min: '', max: '' },
    {
      id: 'under-150',
      label: `Under ${formatPrice(150, { isCents: false })}`,
      min: '',
      max: '149.99',
    },
    {
      id: '150-250',
      label: `${formatPrice(150, { isCents: false })}–${formatPrice(250, { isCents: false })}`,
      min: '150',
      max: '250',
    },
    {
      id: '250-plus',
      label: `${formatPrice(250, { isCents: false })}+`,
      min: '250.01',
      max: '',
    },
  ];

  const activePreset =
    PRICE_PRESETS.find((p) => p.min === minPrice && p.max === maxPrice)?.id || 'custom';

  return (
    <aside className="lg:col-span-3 skeuo-chassis glass-text-contrast rounded-lg bg-white/64 dark:bg-[#0B1220]/62 bg-gradient-to-b from-white/74 via-white/60 to-[#E5F4FF]/54 dark:from-[#121D30]/68 dark:via-[#0B1220]/62 dark:to-[#070C16]/68 border-[1.5px] border-azure-rich/30 dark:border-dark-outline-variant/85 p-gutter-lg flex flex-col gap-gutter-md lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-mono text-label-sm font-bold uppercase tracking-widest text-[#035388] dark:text-cyan-glass">
          Filters
        </h2>
        <button
          id="reset-filters-btn"
          type="button"
          onClick={onReset}
          className="font-label text-body-sm font-bold text-azure-rich dark:text-cyan-glass hover:text-[#041E30] dark:hover:text-sky-glass transition-transform active:scale-95"
        >
          Reset
        </button>
      </div>

      {/* Price Range Presets */}
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-label-sm uppercase tracking-wider text-[#1E293B] dark:text-dark-on-surface-variant">
          Price Range
        </span>
        <div className="grid grid-cols-2 gap-gutter-xs" role="group" aria-label="Filter by price range">
          {PRICE_PRESETS.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onPriceRangeChange(preset.min, preset.max)}
                className={`price-btn px-gutter-sm py-gutter-xs rounded-sm font-label text-body-sm text-center transition-all duration-150 ${
                  active
                    ? 'skeuo-btn-cobalt bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure'
                    : 'skeuo-well bg-white/65 dark:bg-dark-surface-container-lowest/60 text-[#0F172A] dark:text-dark-on-surface-variant border border-azure-rich/25 dark:border-dark-outline-variant hover:bg-white/85 dark:hover:bg-dark-surface-container/70'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dispatch & Status */}
      <div className="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-azure-rich/20 dark:border-dark-outline-variant/80">
        <span className="font-mono text-label-sm uppercase tracking-wider text-[#1E293B] dark:text-dark-on-surface-variant">
          Dispatch &amp; Status
        </span>
        <label className="skeuo-well flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-white/65 dark:bg-dark-surface-container-lowest/60 border border-azure-rich/25 dark:border-dark-outline-variant cursor-pointer hover:bg-white/85 dark:hover:bg-dark-surface-container/60 transition-colors">
          <span className="font-body text-body-sm font-semibold text-[#0F172A] dark:text-dark-on-surface">
            Featured Only
          </span>
          <input
            id="filter-featured"
            type="checkbox"
            checked={featuredOnly}
            onChange={(e) => onFeaturedChange(e.target.checked)}
            className="rounded-sm border-azure-rich/40 dark:border-dark-outline text-cobalt-ribbon dark:text-cyan-glass focus:ring-cyan-glass"
          />
        </label>
        <label className="skeuo-well flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-white/65 dark:bg-dark-surface-container-lowest/60 border border-azure-rich/25 dark:border-dark-outline-variant cursor-pointer hover:bg-white/85 dark:hover:bg-dark-surface-container/60 transition-colors">
          <span className="font-body text-body-sm font-semibold text-[#0F172A] dark:text-dark-on-surface">
            In Stock Only
          </span>
          <input
            id="filter-in-stock"
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockChange(e.target.checked)}
            className="rounded-sm border-azure-rich/40 dark:border-dark-outline text-cobalt-ribbon dark:text-cyan-glass focus:ring-cyan-glass"
          />
        </label>
      </div>
    </aside>
  );
}
