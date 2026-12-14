import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import { createDatabase } from '../src/db.js';
import { createApp } from '../src/app.js';

let db;
let server;
let baseUrl;

async function request(path, { method = 'GET', body, token, sessionId } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (sessionId) headers['X-Cart-Session'] = sessionId;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  return { status: res.status, data };
}

before(async () => {
  db = createDatabase(':memory:');
  const app = createApp(db);
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}/api`;
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (db) {
    db.close();
  }
});

describe('E-Commerce Full-Stack End-to-End Workflows', () => {
  let adminToken;
  let customerToken;
  let createdProductId;
  let createdOrderId;

  it('1. Catalog browsing, filtering, sorting, pagination, and slug lookup', async () => {
    const health = await request('/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.products, 12);

    const cats = await request('/categories');
    assert.equal(cats.status, 200);
    assert.equal(cats.data.categories.length, 4);

    const paged = await request('/products?limit=5&page=1&sort=price_asc');
    assert.equal(paged.status, 200);
    assert.equal(paged.data.products.length, 5);
    assert.equal(paged.data.pagination.total, 12);
    assert.equal(paged.data.pagination.totalPages, 3);
    assert.ok(paged.data.products[0].priceCents <= paged.data.products[1].priceCents);

    const filtered = await request('/products?category=Workspace&inStock=true&search=Keyboard');
    assert.equal(filtered.status, 200);
    assert.equal(filtered.data.products.length, 1);
    assert.equal(filtered.data.products[0].sku, 'ATL-WRK-002');

    const bySlug = await request('/products/studio-reference-anc-headphones');
    assert.equal(bySlug.status, 200);
    assert.equal(bySlug.data.product.sku, 'ATL-AUD-001');
  });

  it('2. Authentication, role guards, and product management CRUD', async () => {
    // Unauthenticated admin endpoint blocked
    const unauthCreate = await request('/products', {
      method: 'POST',
      body: { name: 'Unauthorized', description: 'Nope', category: 'Workspace', price: 10, stock: 5 },
    });
    assert.equal(unauthCreate.status, 401);

    // Register a brand new customer
    const reg = await request('/auth/register', {
      method: 'POST',
      body: { name: 'Taylor Swiftwater', email: 'taylor@example.com', password: 'Password123!' },
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.data.user.role, 'customer');
    customerToken = reg.data.token;

    // Duplicate email rejected
    const dupReg = await request('/auth/register', {
      method: 'POST',
      body: { name: 'Taylor Two', email: 'taylor@example.com', password: 'Password123!' },
    });
    assert.equal(dupReg.status, 409);

    // Customer cannot create product
    const custCreate = await request('/products', {
      method: 'POST',
      token: customerToken,
      body: { name: 'Blocked', description: 'Nope', category: 'Workspace', price: 10, stock: 5 },
    });
    assert.equal(custCreate.status, 403);

    // Admin login
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: 'admin@atelier.store', password: 'Admin123!' },
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, 'admin');
    adminToken = adminLogin.data.token;

    // Admin creates a product
    const created = await request('/products', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Anodized Aluminum Monitor Stand',
        sku: 'ATL-WRK-900',
        category: 'Workspace',
        price: 179,
        stock: 8,
        description: 'Machined desktop riser with concealed cable tray.',
        featured: true,
      },
    });
    assert.equal(created.status, 201);
    createdProductId = created.data.product.id;
    assert.equal(created.data.product.priceCents, 17900);

    // Admin updates product and adjusts stock
    const updated = await request(`/products/${createdProductId}`, {
      method: 'PUT',
      token: adminToken,
      body: { price: 185, stock: 6 },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.product.priceCents, 18500);
    assert.equal(updated.data.product.stock, 6);

    const stockPatch = await request(`/products/${createdProductId}/stock`, {
      method: 'PATCH',
      token: adminToken,
      body: { stock: 5 },
    });
    assert.equal(stockPatch.status, 200);
    assert.equal(stockPatch.data.product.stock, 5);
  });

  it('3. Guest cart, stock validation, and automatic merge on login', async () => {
    const guestSession = 'guest-e2e-session-001';

    // Reject adding out-of-stock product (product 12 has 0 stock)
    const oosRes = await request('/cart/items', {
      method: 'POST',
      sessionId: guestSession,
      body: { productId: 12, quantity: 1 },
    });
    assert.equal(oosRes.status, 400);

    // Reject exceeding available stock
    const overRes = await request('/cart/items', {
      method: 'POST',
      sessionId: guestSession,
      body: { productId: createdProductId, quantity: 99 },
    });
    assert.equal(overRes.status, 400);

    // Add 2 units of newly created product as guest
    const addGuest = await request('/cart/items', {
      method: 'POST',
      sessionId: guestSession,
      body: { productId: createdProductId, quantity: 2 },
    });
    assert.equal(addGuest.status, 200);
    assert.equal(addGuest.data.itemCount, 2);
    assert.equal(addGuest.data.subtotalCents, 37000);
    assert.equal(addGuest.data.shippingCents, 0); // Free shipping over $150

    // Customer logs in with guest session header -> merges cart!
    const loginRes = await request('/auth/login', {
      method: 'POST',
      sessionId: guestSession,
      body: { email: 'taylor@example.com', password: 'Password123!' },
    });
    assert.equal(loginRes.status, 200);
    customerToken = loginRes.data.token;

    const userCart = await request('/cart', { token: customerToken });
    assert.equal(userCart.status, 200);
    assert.equal(userCart.data.itemCount, 2);
    assert.equal(userCart.data.items[0].productId, createdProductId);

    // Update quantity via PATCH
    const patchCart = await request(`/cart/items/${createdProductId}`, {
      method: 'PATCH',
      token: customerToken,
      body: { quantity: 3 },
    });
    assert.equal(patchCart.status, 200);
    assert.equal(patchCart.data.itemCount, 3);
  });

  it('4. Checkout, atomic stock deduction, profile update, cancellation, and admin fulfillment', async () => {
    // Update user default shipping address
    const prof = await request('/auth/me', {
      method: 'PUT',
      token: customerToken,
      body: {
        name: 'Taylor Swiftwater',
        address: {
          line1: '500 Howard Street',
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94105',
          country: 'US',
        },
      },
    });
    assert.equal(prof.status, 200);
    assert.equal(prof.data.user.address.city, 'San Francisco');

    // Place order
    const orderRes = await request('/orders', {
      method: 'POST',
      token: customerToken,
      body: {
        shippingAddress: prof.data.user.address,
        paymentMethod: 'card',
        notes: 'Leave at reception',
      },
    });
    assert.equal(orderRes.status, 201);
    createdOrderId = orderRes.data.order.id;
    assert.equal(orderRes.data.order.status, 'pending');
    assert.equal(orderRes.data.order.items.length, 1);
    assert.equal(orderRes.data.order.subtotalCents, 55500);

    // Cart should now be empty
    const emptyCart = await request('/cart', { token: customerToken });
    assert.equal(emptyCart.data.itemCount, 0);

    // Product stock should have decreased from 5 -> 2
    const prodAfterOrder = await request(`/products/${createdProductId}`);
    assert.equal(prodAfterOrder.data.product.stock, 2);

    // Customer cannot mark order as shipped
    const forbiddenShip = await request(`/orders/${createdOrderId}/status`, {
      method: 'PATCH',
      token: customerToken,
      body: { status: 'shipped' },
    });
    assert.equal(forbiddenShip.status, 403);

    // Admin views all orders and marks order as shipped
    const adminOrders = await request('/orders?scope=all', { token: adminToken });
    assert.equal(adminOrders.status, 200);
    assert.equal(adminOrders.data.orders.length, 1);

    const shipped = await request(`/orders/${createdOrderId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'shipped' },
    });
    assert.equal(shipped.status, 200);
    assert.equal(shipped.data.order.status, 'shipped');

    // Second order: customer places and cancels while pending -> restores stock!
    await request('/cart/items', {
      method: 'POST',
      token: customerToken,
      body: { productId: createdProductId, quantity: 2 },
    });
    const order2 = await request('/orders', {
      method: 'POST',
      token: customerToken,
      body: { shippingAddress: prof.data.user.address },
    });
    assert.equal(order2.status, 201);

    const prodZeroStock = await request(`/products/${createdProductId}`);
    assert.equal(prodZeroStock.data.product.stock, 0);

    const cancelled = await request(`/orders/${order2.data.order.id}/status`, {
      method: 'PATCH',
      token: customerToken,
      body: { status: 'cancelled' },
    });
    assert.equal(cancelled.status, 200);
    assert.equal(cancelled.data.order.status, 'cancelled');

    const prodRestored = await request(`/products/${createdProductId}`);
    assert.equal(prodRestored.data.product.stock, 2);

    // Admin deletes test product cleanly
    const del = await request(`/products/${createdProductId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(del.status, 200);
    assert.equal(del.data.deleted, true);
  });

  it('5. Store currency settings (public read, admin-only update, validation)', async () => {
    const initial = await request('/settings');
    assert.equal(initial.status, 200);
    assert.equal(initial.data.currency, 'USD');
    assert.ok(initial.data.supportedCurrencies.some((c) => c.code === 'EUR'));

    // Customer cannot change store currency
    const custPatch = await request('/settings', {
      method: 'PATCH',
      token: customerToken,
      body: { currency: 'EUR' },
    });
    assert.equal(custPatch.status, 403);

    // Unsupported currency rejected
    const badCurrency = await request('/settings', {
      method: 'PATCH',
      token: adminToken,
      body: { currency: 'XYZ' },
    });
    assert.equal(badCurrency.status, 400);

    // Admin updates currency to INR
    const updated = await request('/settings', {
      method: 'PATCH',
      token: adminToken,
      body: { currency: 'INR' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.currency, 'INR');

    const persisted = await request('/settings');
    assert.equal(persisted.data.currency, 'INR');
  });
});
