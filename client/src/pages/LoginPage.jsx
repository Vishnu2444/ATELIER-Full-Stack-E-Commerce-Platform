import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const INPUT_CLS =
  'skeuo-well w-full rounded-md bg-white/90 dark:bg-[#101827]/90 border border-azure-rich/25 dark:border-dark-outline-variant text-[#041E30] dark:text-[#F8FAFC] placeholder:text-[#475569] dark:placeholder:text-[#94A3B8] font-body text-body-md px-3 py-2 focus:ring-2 focus:ring-cyan-glass';

export default function LoginPage() {
  const { login, register } = useAuth();
  const { fetchCart } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = mode === 'login' ? await login(email, password) : await register({ name, email, password });
      await fetchCart();
      addToast(`Welcome${user?.name ? `, ${user.name}` : ''}`, 'success');
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const quickLogin = async (demoEmail, demoPass) => {
    setError('');
    setSubmitting(true);
    try {
      const user = await login(demoEmail, demoPass);
      await fetchCart();
      addToast(`Signed in as ${user.name}`, 'success');
      navigate(redirect === '/' && user.role === 'admin' ? '/admin' : redirect, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-lg mx-auto w-full px-gutter-lg py-gutter-xl">
      <div className="skeuo-chassis rounded-xl bg-white/60 dark:bg-polar-night/52 bg-gradient-to-br from-white/70 via-white/55 to-[#E5F4FF]/48 dark:from-polar-night-mid/55 dark:via-polar-night/50 dark:to-polar-night-deep/55 border border-white/80 dark:border-dark-outline-variant p-gutter-xl">
        <div className="grid grid-cols-2 gap-gutter-sm mb-gutter-lg">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`py-2.5 rounded-md font-label text-label-lg inline-flex items-center justify-center gap-2 transition-all ${
              mode === 'login'
                ? 'skeuo-btn-cobalt bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure'
                : 'skeuo-well bg-white/55 dark:bg-dark-surface-container-lowest/65 text-[#062E47] dark:text-dark-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-title-md">lock</span>
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`py-2.5 rounded-md font-label text-label-lg inline-flex items-center justify-center gap-2 transition-all ${
              mode === 'register'
                ? 'skeuo-btn-cobalt bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure'
                : 'skeuo-well bg-white/55 dark:bg-dark-surface-container-lowest/65 text-[#062E47] dark:text-dark-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-title-md">person_add</span>
            <span>Create Account</span>
          </button>
        </div>

        <h1 className="font-display text-headline-lg text-[#062E47] dark:text-dark-on-surface">
          {mode === 'login' ? 'Welcome back' : 'Create your Atelier account'}
        </h1>
        <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant mt-1 mb-5">
          {mode === 'login'
            ? 'Access your saved shipping details, orders, and cart across sessions.'
            : 'Register to place orders, track fulfillment, and save shipping details.'}
        </p>

        {error && (
          <div className="p-3 rounded-md bg-error/10 border border-error/30 text-error font-body text-body-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          {mode === 'register' && (
            <label className="flex flex-col gap-1">
              <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">Full Name</span>
              <input
                className={INPUT_CLS}
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jordan Taylor"
              />
            </label>
          )}

          <label className="flex flex-col gap-1">
            <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">
              Email Address
            </span>
            <input
              type="email"
              className={INPUT_CLS}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="font-label text-body-sm text-[#1E293B] dark:text-dark-on-surface-variant">Password</span>
            <input
              type="password"
              className={INPUT_CLS}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="skeuo-btn-cyan mt-2 py-3 rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg disabled:opacity-50"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/60 dark:border-dark-outline-variant">
          <div className="font-mono text-label-sm uppercase tracking-widest text-azure-rich dark:text-cyan-glass mb-3">
            Demo Accounts
          </div>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              disabled={submitting}
              onClick={() => quickLogin('alex@atelier.store', 'Customer123!')}
              className="skeuo-btn-surface py-2 rounded-md bg-white/70 dark:bg-dark-surface-container/70 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-body-sm"
            >
              Demo Customer
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => quickLogin('admin@atelier.store', 'Admin123!')}
              className="skeuo-btn-surface py-2 rounded-md bg-white/70 dark:bg-dark-surface-container/70 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-body-sm"
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
