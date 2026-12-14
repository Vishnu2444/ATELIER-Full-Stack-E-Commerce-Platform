import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const INPUT_CLS =
  'skeuo-well w-full rounded-md bg-white/90 dark:bg-[#101827]/90 border border-azure-rich/25 dark:border-dark-outline-variant text-[#041E30] dark:text-[#F8FAFC] placeholder:text-[#475569] dark:placeholder:text-[#94A3B8] font-body text-body-md px-3 py-2 focus:ring-2 focus:ring-cyan-glass disabled:opacity-60';

export default function AccountPage() {
  const { user, loading, isAdmin, updateProfile, logout } = useAuth();
  const { fetchCart } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('US');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login?redirect=/account', { replace: true });
    }
    if (user) {
      setName(user.name || '');
      setLine1(user.address?.line1 || '');
      setLine2(user.address?.line2 || '');
      setCity(user.address?.city || '');
      setState(user.address?.state || '');
      setPostalCode(user.address?.postalCode || '');
      setCountry(user.address?.country || 'US');
    }
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name,
        address: { line1, line2, city, state, postalCode, country },
      });
      addToast('Account profile updated', 'success');
    } catch (err) {
      addToast(err.message || 'Could not update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    logout();
    await fetchCart();
    addToast('Signed out', 'info');
    navigate('/');
  };

  return (
    <main className="max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-display text-headline-lg text-[#062E47] dark:text-dark-on-surface">Account Settings</h1>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant mt-1">
            Signed in as <strong className="text-[#062E47] dark:text-cyan-glass">{user.email}</strong> ({user.role})
          </p>
        </div>

        <div className="flex flex-wrap gap-gutter-sm">
          <Link
            to="/orders"
            className="skeuo-btn-surface inline-flex items-center gap-2 px-gutter-md py-2 rounded-md bg-white/70 dark:bg-dark-surface-container/70 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-title-md">inventory_2</span>
            <span>My Orders</span>
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="skeuo-btn-cobalt inline-flex items-center gap-2 px-gutter-md py-2 rounded-md bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-title-md">shield</span>
              <span>Admin Studio</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-gutter-md py-2 rounded-md bg-error/15 text-error border border-error/30 font-label text-label-lg hover:bg-error/25 transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined text-title-md">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <div className="max-w-3xl skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-xl">
        <h2 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface mb-4">
          Profile &amp; Default Shipping Address
        </h2>
        <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
                Full Name
              </span>
              <input className={INPUT_CLS} required value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">Email</span>
              <input className={INPUT_CLS} disabled value={user.email} />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
              Street Address
            </span>
            <input
              className={INPUT_CLS}
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="123 Mercer Street"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
              Apartment / Suite (Optional)
            </span>
            <input
              className={INPUT_CLS}
              value={line2}
              onChange={(e) => setLine2(e.target.value)}
              placeholder="Suite 4B"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">City</span>
              <input className={INPUT_CLS} value={city} onChange={(e) => setCity(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
                State / Region
              </span>
              <input className={INPUT_CLS} value={state} onChange={(e) => setState(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
                Postal Code
              </span>
              <input className={INPUT_CLS} value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">Country</span>
              <input className={INPUT_CLS} value={country} onChange={(e) => setCountry(e.target.value)} />
            </label>
          </div>

          <div>
            <button
              type="submit"
              disabled={saving}
              className="skeuo-btn-cyan inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg"
            >
              <span className="material-symbols-outlined text-title-md">save</span>
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
