import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const PRESET_IMAGES = [
  { label: 'Headphones', url: '/products/headphones.svg' },
  { label: 'Keyboard', url: '/products/keyboard.svg' },
  { label: 'Kettle', url: '/products/kettle.svg' },
  { label: 'Desk Lamp', url: '/products/lamp.svg' },
  { label: 'Watch', url: '/products/watch.svg' },
  { label: 'Grinder', url: '/products/grinder.svg' },
  { label: 'Leather Folio', url: '/products/folio.svg' },
  { label: 'Speaker', url: '/products/speaker.svg' },
  { label: 'Skillet', url: '/products/skillet.svg' },
  { label: 'Light Bar', url: '/products/lightbar.svg' },
  { label: 'Carryall Tote', url: '/products/tote.svg' },
  { label: 'Titanium Pen', url: '/products/pen.svg' },
];

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: 'Workspace',
  price: '',
  stock: '10',
  imageUrl: '/products/headphones.svg',
  description: '',
  featured: false,
};

const INPUT_CLS =
  'skeuo-well w-full rounded-md bg-white/90 dark:bg-[#101827]/90 border border-azure-rich/25 dark:border-dark-outline-variant text-[#041E30] dark:text-[#F8FAFC] placeholder:text-[#475569] dark:placeholder:text-[#94A3B8] font-body text-body-md px-3 py-2 focus:ring-2 focus:ring-cyan-glass';

export default function AdminPage() {
  const { user, loading: authLoading, isAdmin } = useAuth();
  const { currency, supportedCurrencies, updateCurrency, formatPrice } = useCurrency();
  const { addToast } = useToast();

  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingCurrency, setUpdatingCurrency] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [prodData, orderData] = await Promise.all([
        apiRequest('/products?limit=50&sort=newest'),
        apiRequest('/orders?scope=all'),
      ]);
      setProducts(prodData.products || []);
      setOrders(orderData.orders || []);
    } catch (err) {
      addToast(err.message || 'Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, addToast]);

  useEffect(() => {
    if (!authLoading) loadAll();
  }, [authLoading, loadAll]);

  if (!authLoading && (!user || !isAdmin)) {
    return (
      <main className="max-w-xl mx-auto w-full px-gutter-lg py-gutter-xl">
        <div className="skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-display-lg text-cobalt-ribbon dark:text-cyan-glass">
            admin_panel_settings
          </span>
          <h2 className="font-headline text-headline-md text-[#062E47] dark:text-dark-on-surface">
            Admin Studio Access Required
          </h2>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant">
            Sign in with an administrator account to manage inventory, SKUs, and customer orders.
          </p>
          <Link
            to="/login?redirect=/admin"
            className="skeuo-btn-cobalt px-gutter-lg py-gutter-sm rounded-md bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-label text-label-lg"
          >
            Go to Sign In
          </Link>
        </div>
      </main>
    );
  }

  const handleCurrencyChange = async (e) => {
    const nextCode = e.target.value;
    setUpdatingCurrency(true);
    try {
      await updateCurrency(nextCode);
      addToast(`Store currency updated to ${nextCode}`, 'success');
    } catch (err) {
      addToast(err.message || 'Could not update currency', 'error');
    } finally {
      setUpdatingCurrency(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: (product.priceCents / 100).toFixed(2),
      stock: String(product.stock),
      imageUrl: product.imageUrl,
      description: product.description,
      featured: Boolean(product.featured),
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        sku: form.sku || undefined,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        imageUrl: form.imageUrl,
        description: form.description,
        featured: form.featured,
      };
      if (editingId) {
        await apiRequest(`/products/${editingId}`, { method: 'PUT', body: payload });
        addToast('Product updated', 'success');
      } else {
        await apiRequest('/products', { method: 'POST', body: payload });
        addToast('Product created', 'success');
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      addToast(err.message || 'Could not save product', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStock = async (product, delta) => {
    const nextStock = Math.max(0, product.stock + delta);
    try {
      await apiRequest(`/products/${product.id}/stock`, {
        method: 'PATCH',
        body: { stock: nextStock },
      });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? { ...p, stock: nextStock } : p)));
      addToast(`Stock set to ${nextStock} for ${product.sku}`, 'info');
    } catch (err) {
      addToast(err.message || 'Failed to update stock', 'error');
    }
  };

  const handleDeleteProduct = async (product) => {
    try {
      await apiRequest(`/products/${product.id}`, { method: 'DELETE' });
      addToast(`Deleted ${product.name}`, 'info');
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      addToast(err.message || 'Failed to delete product', 'error');
    }
  };

  const handleOrderStatusChange = async (orderId, status) => {
    try {
      const data = await apiRequest(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status },
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      addToast(`Order ${data.order.orderNumber} marked ${status}`, 'success');
      if (status === 'cancelled') loadAll();
    } catch (err) {
      addToast(err.message || 'Failed to update order status', 'error');
    }
  };

  const totalInventoryUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock <= 5).length;
  const totalRevenueCents = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalCents, 0);
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending' || o.status === 'processing').length;

  return (
    <main className="max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-gutter-md glass-text-contrast">
        <div>
          <h1 className="font-display text-headline-lg text-[#041E30] dark:text-[#F8FAFC]">Admin Studio</h1>
          <p className="font-body text-body-md font-medium text-[#0F172A] dark:text-[#E2E8F0] mt-1">
            Manage product inventory, store currency, SKUs, and customer order fulfillment.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm" style={{ textShadow: 'none' }}>
          {/* Store Currency Switcher */}
          <div className="skeuo-card rounded-md bg-white/75 dark:bg-[#101827]/78 border border-white/85 dark:border-dark-outline-variant px-3 py-1.5 flex items-center gap-2">
            <span className="material-symbols-outlined text-title-md text-azure-rich dark:text-cyan-glass">
              currency_exchange
            </span>
            <label htmlFor="admin-currency-select" className="font-mono text-label-sm font-bold uppercase text-[#0F172A] dark:text-[#E2E8F0]">
              Currency
            </label>
            <select
              id="admin-currency-select"
              value={currency}
              disabled={updatingCurrency}
              onChange={handleCurrencyChange}
              className="skeuo-well rounded-sm bg-white/90 dark:bg-[#101827]/90 border border-azure-rich/25 dark:border-dark-outline-variant text-[#041E30] dark:text-cyan-glass font-mono text-body-sm font-semibold px-2.5 py-1 focus:ring-2 focus:ring-cyan-glass"
            >
              {supportedCurrencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol}) — {c.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="skeuo-btn-cyan inline-flex items-center gap-2 px-gutter-lg py-2.5 rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-title-md">add</span>
            <span>New Product</span>
          </button>
        </div>
      </div>

      {/* KPI Wells */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <div className="skeuo-well card-hover-animate rounded-lg bg-white/56 dark:bg-dark-surface-container-low/55 border border-white/80 dark:border-dark-outline-variant p-gutter-lg">
          <div className="font-mono text-label-sm uppercase text-azure-rich dark:text-dark-on-surface-variant">
            Catalog SKUs
          </div>
          <div className="font-mono text-headline-md text-[#062E47] dark:text-cyan-glass mt-1">{products.length}</div>
        </div>
        <div className="skeuo-well card-hover-animate rounded-lg bg-white/56 dark:bg-dark-surface-container-low/55 border border-white/80 dark:border-dark-outline-variant p-gutter-lg">
          <div className="font-mono text-label-sm uppercase text-azure-rich dark:text-dark-on-surface-variant">
            Units in Stock
          </div>
          <div className="font-mono text-headline-md text-[#062E47] dark:text-cyan-glass mt-1">
            {totalInventoryUnits}{' '}
            <span className="text-body-sm text-light-secondary dark:text-lemon">({lowStockCount} low/out)</span>
          </div>
        </div>
        <div className="skeuo-well card-hover-animate rounded-lg bg-white/56 dark:bg-dark-surface-container-low/55 border border-white/80 dark:border-dark-outline-variant p-gutter-lg">
          <div className="font-mono text-label-sm uppercase text-azure-rich dark:text-dark-on-surface-variant">
            Gross Revenue ({currency})
          </div>
          <div className="font-mono text-headline-md text-[#062E47] dark:text-cyan-glass mt-1">
            {formatPrice(totalRevenueCents, { isCents: true })}
          </div>
        </div>
        <div className="skeuo-well card-hover-animate rounded-lg bg-white/56 dark:bg-dark-surface-container-low/55 border border-white/80 dark:border-dark-outline-variant p-gutter-lg">
          <div className="font-mono text-label-sm uppercase text-azure-rich dark:text-dark-on-surface-variant">
            Active Orders
          </div>
          <div className="font-mono text-headline-md text-[#062E47] dark:text-cyan-glass mt-1">
            {pendingOrdersCount} <span className="text-body-sm opacity-75">pending</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-gutter-sm">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={`inline-flex items-center gap-2 px-gutter-md py-2 rounded-md font-label text-label-lg ${
            tab === 'products'
              ? 'skeuo-btn-cobalt bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure'
              : 'skeuo-btn-surface bg-white/65 dark:bg-dark-surface-container/65 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant'
          }`}
        >
          <span className="material-symbols-outlined text-title-md">inventory_2</span>
          <span>Products ({products.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`inline-flex items-center gap-2 px-gutter-md py-2 rounded-md font-label text-label-lg ${
            tab === 'orders'
              ? 'skeuo-btn-cobalt bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure'
              : 'skeuo-btn-surface bg-white/65 dark:bg-dark-surface-container/65 text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant'
          }`}
        >
          <span className="material-symbols-outlined text-title-md">receipt_long</span>
          <span>Orders ({orders.length})</span>
        </button>
      </div>

      {loading ? (
        <p className="text-[#0F172A] dark:text-[#E2E8F0]">Loading studio data...</p>
      ) : tab === 'products' ? (
        <div className="skeuo-chassis glass-text-contrast rounded-xl bg-white/68 dark:bg-[#0B1220]/66 border border-white/85 dark:border-dark-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/60 dark:border-dark-outline-variant font-mono text-label-sm uppercase tracking-wider text-azure-rich dark:text-dark-on-surface-variant">
                <th className="p-4">Product</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price ({currency})</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/50 dark:divide-dark-outline-variant/50">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-white/30 dark:hover:bg-dark-surface-container/35 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img src={p.imageUrl} alt={p.name} className="w-11 h-11 rounded-sm object-cover skeuo-well" />
                      <div>
                        <div className="font-title text-title-md text-[#062E47] dark:text-dark-on-surface">{p.name}</div>
                        {p.featured && (
                          <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure font-label text-[10px]">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-mono text-body-sm">{p.sku}</td>
                  <td className="p-4 text-body-md">{p.category}</td>
                  <td className="p-4 font-mono text-mono-md text-[#062E47] dark:text-cyan-glass">
                    {formatPrice(p.priceCents, { isCents: true })}
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickStock(p, -1)}
                        aria-label={`Decrease stock for ${p.name}`}
                        className="skeuo-btn-surface w-7 h-7 rounded-sm bg-white/75 dark:bg-dark-surface-container border border-white/85 dark:border-dark-outline-variant font-mono"
                      >
                        −
                      </button>
                      <span
                        className={`font-mono text-label-sm px-2.5 py-0.5 rounded-full ${
                          p.stock === 0
                            ? 'bg-error text-on-error'
                            : p.stock <= 5
                            ? 'bg-lemon text-lemon-deep'
                            : 'bg-mint/40 text-mint-deep dark:bg-mint-deep dark:text-mint-glow'
                        }`}
                      >
                        {p.stock}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuickStock(p, 1)}
                        aria-label={`Increase stock for ${p.name}`}
                        className="skeuo-btn-surface w-7 h-7 rounded-sm bg-white/75 dark:bg-dark-surface-container border border-white/85 dark:border-dark-outline-variant font-mono"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="skeuo-btn-surface inline-flex items-center gap-1 px-3 py-1 rounded-sm bg-white/75 dark:bg-dark-surface-container text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-body-sm"
                      >
                        <span className="material-symbols-outlined text-title-md">edit</span>
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p)}
                        aria-label={`Delete ${p.name}`}
                        className="p-1.5 rounded-sm bg-error/15 text-error border border-error/30 hover:bg-error/25 transition-transform active:scale-95"
                      >
                        <span className="material-symbols-outlined text-title-md">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : orders.length === 0 ? (
        <div className="skeuo-chassis rounded-xl bg-white/58 dark:bg-polar-night/48 border border-white/80 dark:border-dark-outline-variant p-gutter-xl text-center">
          <h3 className="font-title text-title-lg text-[#062E47] dark:text-dark-on-surface">
            No customer orders yet
          </h3>
          <p className="font-body text-body-md text-[#1E293B] dark:text-dark-on-surface-variant mt-1">
            Orders placed via checkout will appear here for fulfillment.
          </p>
        </div>
      ) : (
        <div className="skeuo-chassis glass-text-contrast rounded-xl bg-white/68 dark:bg-[#0B1220]/66 border border-white/85 dark:border-dark-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/60 dark:border-dark-outline-variant font-mono text-label-sm uppercase tracking-wider text-azure-rich dark:text-dark-on-surface-variant">
                <th className="p-4">Order #</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/50 dark:divide-dark-outline-variant/50">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-white/30 dark:hover:bg-dark-surface-container/35 transition-colors">
                  <td className="p-4 font-mono text-mono-md text-[#062E47] dark:text-cyan-glass">
                    {order.orderNumber}
                  </td>
                  <td className="p-4">
                    <div className="font-semibold text-[#062E47] dark:text-dark-on-surface">{order.customerName}</div>
                    <div className="text-body-sm text-[#334155] dark:text-dark-on-surface-variant">
                      {order.customerEmail}
                    </div>
                  </td>
                  <td className="p-4 font-body text-body-md">
                    {order.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                  </td>
                  <td className="p-4 font-mono text-mono-md">{formatPrice(order.totalCents, { isCents: true })}</td>
                  <td className="p-4 font-mono text-body-sm text-[#334155] dark:text-dark-on-surface-variant">
                    {new Date(order.createdAt + 'Z').toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <select
                      className="skeuo-well rounded-md bg-white/75 dark:bg-dark-surface-container-lowest/80 border border-white/85 dark:border-dark-outline-variant text-[#062E47] dark:text-dark-on-surface font-label text-body-sm px-3 py-1.5"
                      value={order.status}
                      aria-label={`Status for ${order.orderNumber}`}
                      onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                    >
                      <option value="pending">pending</option>
                      <option value="processing">processing</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-polar-night-deep/60 backdrop-blur-sm grid place-items-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="animate-modal-in w-full max-w-2xl max-h-[90vh] overflow-y-auto skeuo-chassis rounded-xl bg-white/90 dark:bg-[#0E1626]/90 border border-white/90 dark:border-dark-outline-variant p-gutter-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-headline text-headline-md text-[#041E30] dark:text-[#F8FAFC]">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="skeuo-btn-surface w-8 h-8 rounded-full bg-white/90 dark:bg-dark-surface-container text-[#041E30] dark:text-[#F8FAFC] border border-azure-rich/20 dark:border-dark-outline-variant flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex flex-col gap-gutter-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-body-sm font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                    Product Name
                  </span>
                  <input
                    className={INPUT_CLS}
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-body-sm font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                    SKU (auto if blank)
                  </span>
                  <input
                    className={`${INPUT_CLS} font-mono`}
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="ATL-WRK-099"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-body-sm font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                    Category
                  </span>
                  <input
                    className={INPUT_CLS}
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-body-sm font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                    Artwork / Image URL
                  </span>
                  <select
                    className={INPUT_CLS}
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  >
                    {PRESET_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label} ({img.url})
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-body-sm font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                    Base Price (USD)
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className={INPUT_CLS}
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-body-sm font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                    Stock Quantity
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className={INPUT_CLS}
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-body-sm font-bold text-[#0F172A] dark:text-[#E2E8F0]">
                  Description
                </span>
                <textarea
                  className={INPUT_CLS}
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </label>

              <label className="flex items-center gap-2 font-body text-body-md font-semibold text-[#0F172A] dark:text-[#E2E8F0]">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="rounded-sm border-azure-rich/40 dark:border-dark-outline text-cobalt-ribbon dark:text-cyan-glass focus:ring-cyan-glass"
                />
                <span>Feature this product in catalog spotlight</span>
              </label>

              <div className="flex justify-end gap-gutter-sm pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="skeuo-btn-surface px-gutter-md py-2 rounded-md bg-white/75 dark:bg-dark-surface-container text-[#062E47] dark:text-dark-on-surface border border-white/85 dark:border-dark-outline-variant font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="skeuo-btn-cyan px-gutter-lg py-2 rounded-md bg-gradient-to-r from-[#8BE9F9] via-sky-glass to-ice-glow text-[#062E47] font-label text-label-lg"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
