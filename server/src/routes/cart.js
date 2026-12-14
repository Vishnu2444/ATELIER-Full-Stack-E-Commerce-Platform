import express from 'express';

const FREE_SHIPPING_THRESHOLD_CENTS = 15000;
const FLAT_SHIPPING_CENTS = 1200;
const TAX_RATE = 0.08;

export function getCartOwnerKey(req) {
  if (req.user?.id) {
    return `user:${req.user.id}`;
  }
  const sessionHeader = req.headers['x-cart-session'];
  const cleanSession = String(sessionHeader || 'anonymous').trim().slice(0, 128) || 'anonymous';
  return `session:${cleanSession}`;
}

export function buildCartResponse(db, ownerKey) {
  const rows = db
    .prepare(
      `SELECT ci.product_id, ci.quantity, p.sku, p.name, p.slug, p.category,
              p.price_cents, p.stock, p.image_url
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.owner_key = ?
       ORDER BY ci.id ASC`
    )
    .all(ownerKey);

  const items = rows.map((r) => ({
    productId: r.product_id,
    sku: r.sku,
    name: r.name,
    slug: r.slug,
    category: r.category,
    priceCents: r.price_cents,
    stock: r.stock,
    imageUrl: r.image_url,
    quantity: r.quantity,
    lineTotalCents: r.price_cents * r.quantity,
  }));

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalCents = items.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const shippingCents =
    subtotalCents === 0 ? 0 : subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS;
  const taxCents = Math.round(subtotalCents * TAX_RATE);
  const totalCents = subtotalCents + shippingCents + taxCents;

  return {
    items,
    itemCount,
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents,
    freeShippingThresholdCents: FREE_SHIPPING_THRESHOLD_CENTS,
  };
}

export function mergeGuestCartToUser(db, sessionId, userId) {
  if (!sessionId || !userId) return;
  const guestKey = `session:${String(sessionId).trim().slice(0, 128)}`;
  const userKey = `user:${userId}`;

  const guestItems = db
    .prepare('SELECT product_id, quantity FROM cart_items WHERE owner_key = ?')
    .all(guestKey);

  if (guestItems.length === 0) return;

  db.exec('BEGIN');
  try {
    for (const item of guestItems) {
      const product = db.prepare('SELECT id, stock FROM products WHERE id = ?').get(item.product_id);
      if (!product || product.stock <= 0) continue;

      const existing = db
        .prepare('SELECT quantity FROM cart_items WHERE owner_key = ? AND product_id = ?')
        .get(userKey, item.product_id);

      const mergedQty = Math.min(product.stock, (existing?.quantity || 0) + item.quantity);
      if (mergedQty <= 0) continue;

      db.prepare(
        `INSERT INTO cart_items (owner_key, product_id, quantity, updated_at)
         VALUES (?, ?, ?, datetime('now'))
         ON CONFLICT(owner_key, product_id) DO UPDATE SET
           quantity = excluded.quantity,
           updated_at = datetime('now')`
      ).run(userKey, item.product_id, mergedQty);
    }
    db.prepare('DELETE FROM cart_items WHERE owner_key = ?').run(guestKey);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function createCartRoutes(db) {
  const router = express.Router();

  router.get('/cart', (req, res) => {
    const ownerKey = getCartOwnerKey(req);
    res.json(buildCartResponse(db, ownerKey));
  });

  router.post('/cart/items', (req, res) => {
    const ownerKey = getCartOwnerKey(req);
    const productId = Number(req.body?.productId);
    const quantity = req.body?.quantity !== undefined ? parseInt(req.body.quantity, 10) : 1;

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'Valid productId is required' });
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive integer' });
    }

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    if (product.stock <= 0) {
      return res.status(400).json({ error: `${product.name} is currently out of stock` });
    }

    const existing = db
      .prepare('SELECT quantity FROM cart_items WHERE owner_key = ? AND product_id = ?')
      .get(ownerKey, productId);

    const nextQty = (existing?.quantity || 0) + quantity;
    if (nextQty > product.stock) {
      return res.status(400).json({
        error: `Only ${product.stock} unit(s) of ${product.name} available`,
      });
    }

    db.prepare(
      `INSERT INTO cart_items (owner_key, product_id, quantity, updated_at)
       VALUES (?, ?, ?, datetime('now'))
       ON CONFLICT(owner_key, product_id) DO UPDATE SET
         quantity = excluded.quantity,
         updated_at = datetime('now')`
    ).run(ownerKey, productId, nextQty);

    res.json(buildCartResponse(db, ownerKey));
  });

  router.patch('/cart/items/:productId', (req, res) => {
    const ownerKey = getCartOwnerKey(req);
    const productId = Number(req.params.productId);
    const quantity = parseInt(req.body?.quantity, 10);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'Invalid productId' });
    }
    if (!Number.isInteger(quantity) || quantity < 0) {
      return res.status(400).json({ error: 'Quantity must be 0 or greater' });
    }

    if (quantity === 0) {
      db.prepare('DELETE FROM cart_items WHERE owner_key = ? AND product_id = ?').run(ownerKey, productId);
      return res.json(buildCartResponse(db, ownerKey));
    }

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    if (quantity > product.stock) {
      return res.status(400).json({
        error: `Only ${product.stock} unit(s) of ${product.name} available`,
      });
    }

    const existing = db
      .prepare('SELECT id FROM cart_items WHERE owner_key = ? AND product_id = ?')
      .get(ownerKey, productId);
    if (!existing) {
      return res.status(404).json({ error: 'Item not found in cart' });
    }

    db.prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ?").run(
      quantity,
      existing.id
    );
    res.json(buildCartResponse(db, ownerKey));
  });

  router.delete('/cart/items/:productId', (req, res) => {
    const ownerKey = getCartOwnerKey(req);
    const productId = Number(req.params.productId);
    db.prepare('DELETE FROM cart_items WHERE owner_key = ? AND product_id = ?').run(ownerKey, productId);
    res.json(buildCartResponse(db, ownerKey));
  });

  router.delete('/cart', (req, res) => {
    const ownerKey = getCartOwnerKey(req);
    db.prepare('DELETE FROM cart_items WHERE owner_key = ?').run(ownerKey);
    res.json(buildCartResponse(db, ownerKey));
  });

  return router;
}
