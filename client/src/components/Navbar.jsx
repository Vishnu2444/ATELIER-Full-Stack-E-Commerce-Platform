import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { user, isAdmin } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [bagBump, setBagBump] = useState(false);
  const prevCountRef = useRef(cart.itemCount);

  useEffect(() => {
    if (cart.itemCount > prevCountRef.current) {
      setBagBump(true);
      const t = setTimeout(() => setBagBump(false), 420);
      prevCountRef.current = cart.itemCount;
      return () => clearTimeout(t);
    }
    prevCountRef.current = cart.itemCount;
    return undefined;
  }, [cart.itemCount]);

  const searchValue = searchParams.get('search') || '';

  const handleSearchChange = (e) => {
    const val = e.target.value;
    if (location.pathname !== '/') {
      navigate(val ? `/?search=${encodeURIComponent(val)}` : '/');
      return;
    }
    const next = new URLSearchParams(searchParams);
    if (val) {
      next.set('search', val);
    } else {
      next.delete('search');
    }
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-white/74 dark:bg-[#0B1220]/75 bg-gradient-to-r from-white/82 via-white/70 to-[#E6F4FF]/68 dark:from-[#121D30]/80 dark:via-[#0B1220]/74 dark:to-[#070C16]/78 border-b border-white/85 dark:border-dark-outline-variant/85 skeuo-card transition-colors duration-surface-enter">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap lg:flex-nowrap items-center justify-between gap-gutter-md lg:gap-gutter-lg">
        {/* Brand + Primary Nav */}
        <div className="flex items-center gap-gutter-lg lg:gap-gutter-xl">
          <Link to="/" className="flex items-center gap-gutter-sm group">
            <span className="skeuo-btn-cobalt w-9 h-9 rounded-sm bg-gradient-to-br from-cobalt-ribbon to-azure-rich text-frost-white-pure flex items-center justify-center font-headline text-title-lg border border-white/40 group-hover:scale-105 transition-transform">
              A
            </span>
            <span className="font-title text-title-lg tracking-widest text-[#062E47] dark:text-dark-on-surface">
              ATELIER
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-gutter-lg">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `font-label text-label-lg pb-gutter-xs transition-all duration-150 ${
                  isActive
                    ? 'text-[#062E47] dark:text-cyan-glass border-b-2 border-cobalt-ribbon dark:border-cyan-glass'
                    : 'text-[#1E293B] dark:text-dark-on-surface-variant hover:text-[#062E47] dark:hover:text-dark-on-surface hover:-translate-y-0.5'
                }`
              }
            >
              Catalog
            </NavLink>
            <NavLink
              to="/orders"
              className={({ isActive }) =>
                `font-label text-label-lg pb-gutter-xs transition-all duration-150 ${
                  isActive
                    ? 'text-[#062E47] dark:text-cyan-glass border-b-2 border-cobalt-ribbon dark:border-cyan-glass'
                    : 'text-[#1E293B] dark:text-dark-on-surface-variant hover:text-[#062E47] dark:hover:text-dark-on-surface hover:-translate-y-0.5'
                }`
              }
            >
              Orders
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/admin"
                className={({ isActive }) =>
                  `font-label text-label-lg pb-gutter-xs transition-all duration-150 ${
                    isActive
                      ? 'text-[#062E47] dark:text-cyan-glass border-b-2 border-cobalt-ribbon dark:border-cyan-glass'
                      : 'text-[#1E293B] dark:text-dark-on-surface-variant hover:text-[#062E47] dark:hover:text-dark-on-surface hover:-translate-y-0.5'
                  }`
                }
              >
                Admin
              </NavLink>
            )}
          </nav>
        </div>

        {/* Recessed Search Bar */}
        <div className="order-3 lg:order-2 w-full lg:w-auto lg:flex-1 lg:max-w-md">
          <label className="block w-full">
            <span className="sr-only">Search catalog</span>
            <div className="skeuo-well flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-white/85 dark:bg-[#101827]/85 border border-azure-rich/20 dark:border-dark-outline-variant/80 focus-within:ring-2 focus-within:ring-cyan-glass transition-shadow">
              <span
                className="material-symbols-outlined text-title-md text-azure-rich dark:text-dark-on-surface-variant"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="catalog-search"
                type="search"
                placeholder="Search objects, SKUs, categories..."
                value={searchValue}
                onChange={handleSearchChange}
                className="w-full bg-transparent border-0 p-0 text-[#041E30] dark:text-[#F8FAFC] placeholder:text-[#334155] dark:placeholder:text-[#94A3B8] font-body text-body-md focus:ring-0"
              />
            </div>
          </label>
        </div>

        {/* Right Controls: Mechanical Dark Mode Toggle + Account/Sign In + Bag */}
        <div className="order-2 lg:order-3 flex items-center gap-gutter-sm sm:gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span
              id="mode-readout"
              className="font-mono text-label-sm font-bold text-azure-rich dark:text-cyan-glass hidden xl:inline"
            >
              {isDark ? 'POLAR' : 'FROST'}
            </span>
            <button
              id="theme-toggle"
              type="button"
              role="switch"
              aria-checked={isDark}
              aria-label="Toggle Polar Night dark mode"
              onClick={toggleTheme}
              className="skeuo-toggle-track relative inline-flex items-center justify-between w-24 h-10 p-gutter-xs rounded-full bg-[#CBE7FA]/80 dark:bg-dark-surface-container-lowest/85 border border-white/80 dark:border-dark-outline-variant transition-colors duration-toggle-snap ease-toggle-snap hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-ribbon"
            >
              <span
                className="flex items-center justify-center w-8 h-8 text-[#062E47] dark:text-dark-on-surface-variant"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-title-md">light_mode</span>
              </span>
              <span
                className="flex items-center justify-center w-8 h-8 text-azure-rich dark:text-cyan-glass"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined text-title-md">dark_mode</span>
              </span>
              <span
                className={`skeuo-toggle-puck absolute left-1 top-1 w-10 h-8 rounded-full bg-gradient-to-b from-white to-ice-glow dark:from-polar-night-mid dark:to-polar-night flex items-center justify-center gap-gutter-xs transition-transform duration-toggle-snap ease-toggle-snap border border-white dark:border-dark-outline-variant ${
                  isDark ? 'translate-x-12' : 'translate-x-0'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-cobalt-ribbon dark:bg-cyan-glass" />
                <span className="w-0.5 h-3 rounded-full bg-azure-rich/30 dark:bg-dark-outline" />
                <span className="w-0.5 h-3 rounded-full bg-azure-rich/30 dark:bg-dark-outline" />
              </span>
            </button>
          </div>

          <Link
            to={user ? '/account' : '/login'}
            className="skeuo-btn-surface inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-white/68 dark:bg-dark-surface-container/65 bg-gradient-to-b from-white/80 to-[#EAF6FF]/70 dark:from-dark-surface-container-high/75 dark:to-dark-surface-container/65 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              person
            </span>
            <span className="hidden sm:inline">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
          </Link>

          <button
            id="bag-button"
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open shopping bag"
            className={`skeuo-btn-surface inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-full bg-white/68 dark:bg-dark-surface-container/65 bg-gradient-to-b from-white/80 to-[#EAF6FF]/70 dark:from-dark-surface-container-high/75 dark:to-dark-surface-container/65 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-label-lg ${
              bagBump ? 'ring-2 ring-cyan-glass' : ''
            }`}
          >
            <span
              className={`material-symbols-outlined text-title-md transition-transform ${
                bagBump ? 'scale-125 text-cobalt-ribbon dark:text-cyan-glass' : ''
              }`}
              aria-hidden="true"
            >
              shopping_bag
            </span>
            <span className="hidden sm:inline">Bag</span>
            <span
              id="bag-count"
              className={`px-gutter-sm py-gutter-xs rounded-full bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-mono text-mono-md tabular-nums leading-none ${
                bagBump ? 'animate-bag-bump' : ''
              }`}
            >
              {cart.itemCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
