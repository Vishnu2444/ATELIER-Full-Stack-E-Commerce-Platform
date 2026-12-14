import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Footer() {
  const { isAdmin } = useAuth();
  const { cart } = useCart();

  const linkClass =
    'skeuo-btn-surface inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/75 dark:bg-[#111B2E]/75 text-[#041E30] dark:text-[#E2E8F0] border border-azure-rich/30 dark:border-dark-outline-variant font-label text-body-sm hover:text-cobalt-ribbon dark:hover:text-cyan-glass';

  return (
    <footer className="mt-auto border-t-[1.5px] border-azure-rich/30 dark:border-dark-outline-variant/85 bg-white/64 dark:bg-[#0B1220]/65 skeuo-card glass-text-contrast">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-lg flex flex-wrap justify-between items-center gap-gutter-md font-body text-body-sm text-[#0F172A] dark:text-[#CBD5E1]">
        <div>
          <strong className="font-title tracking-widest text-[#041E30] dark:text-[#F8FAFC]">ATELIER</strong> —
          Curated hardware, desk objects &amp; everyday essentials.
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-2.5" style={{ textShadow: 'none' }}>
          <Link to="/" className={linkClass}>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              storefront
            </span>
            <span>Catalog</span>
          </Link>
          <Link to="/cart" className={linkClass}>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              shopping_bag
            </span>
            <span>Bag{cart.itemCount > 0 ? ` (${cart.itemCount})` : ''}</span>
          </Link>
          <Link to="/orders" className={linkClass}>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              inventory_2
            </span>
            <span>Orders</span>
          </Link>
          <Link to="/account" className={linkClass}>
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              person
            </span>
            <span>Account</span>
          </Link>
          {isAdmin && (
            <Link to="/admin" className={linkClass}>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                admin_panel_settings
              </span>
              <span>Admin</span>
            </Link>
          )}
        </nav>
      </div>
    </footer>
  );
}
