import crypto from 'node:crypto';
import express from 'express';

const FREE_SHIPPING_THRESHOLD_CENTS = 15000;
const FLAT_SHIPPING_CENTS = 1200;
const TAX_RATE = 0.08;
const VALID_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

function serializeOrder(orderRow, itemRows) {
  let shippingAddress = {};
  try {
    shippingAddress = JSON.parse(orderRow.shipping_address_json || '{}');
  } catch {
    shippingAddress = {};
  }

  return {
    id: orderRow.id,
    orderNumber: orderRow.order_number,
    userId: orderRow.user_id,
    customerName: orderRow.customer_name || undefined,
    customerEmail: orderRow.customer_email || undefined,
    status: orderRow.status,
    subtotalCents: orderRow.subtotal_cents,
    shippingCents: orderRow.shipping_cents,
    taxCents: orderRow.tax_cents,
    totalCents: orderRow.total_cents,
    shippingAddress,
    paymentMethod: orderRow.payment_method,
    notes: orderRow.notes,
    createdAt: orderRow.created_at,
    updatedAt: orderRow.updated_at,
    items: (itemRows || []).map((item) => ({
      id: item.id,
      productId: item.product_id,
      productName: item.product_name,
      productSku: item.product_sku,
      imageUrl: item.image_url,
      unitPriceCents: item.unit_price_cents,
      quantity: item.quantity,
      lineTotalCents: item.line_total_cents,
    })),
  };
}

function hydrateOrders(db, orderRows) {
  if (orderRows.length === 0) return [];
  const getItems = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC');
  return orderRows.map((o) => serializeOrder(o, getItems.all(o.id)));
}

export function createOrderRoutes(db, { requireAuth }) {
  const router = express.Router();

  router.get('/orders', requireAuth, (req, res) => {
    const wantsAll = req.query.scope === 'all' && req.user.role === 'admin';
    const rows = wantsAll
      ? db
          .prepare(
            `SELECT o.*, u.name AS customer_name, u.email AS customer_email
             FROM orders o
             JOIN users u ON u.id = o.user_id
             ORDER BY o.id DESC`
          )
          .all()
      : db
          .prepare(
            `SELECT o.*, u.name AS customer_name, u.email AS customer_email
             FROM orders o
             JOIN users u ON u.id = o.user_id
             WHERE o.user_id = ?
             ORDER BY o.id DESC`
          )
          .all(req.user.id);

    res.json({ orders: hydrateOrders(db, rows) });
  });

  router.get('/orders/:id', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    const row = db
      .prepare(
        `SELECT o.*, u.name AS customer_name, u.email AS customer_email
         FROM orders o
         JOIN users u ON u.id = o.user_id
         WHERE o.id = ?`
      )
      .get(id);

    if (!row) {
      return res.status(404).json({ error: 'Order not found' });
    }
    if (row.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(row.id);
    res.json({ order: serializeOrder(row, items) });
  });

  router.post('/orders', requireAuth, (req, res) => {
    const shippingAddress = req.body?.shippingAddress || {};
    const paymentMethod = String(req.body?.paymentMethod || 'card').trim() || 'card';
    const notes = String(req.body?.notes || '').trim();

    if (
      !shippingAddress.line1 ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.postalCode
    ) {
      return res.status(400).json({
        error: 'Complete shipping address (street, city, state, postal code) is required',
      });
    }

    const ownerKey = `user:${req.user.id}`;
    const cartRows = db
      .prepare(
        `SELECT ci.product_id, ci.quantity
         FROM cart_items ci
         WHERE ci.owner_key = ?
         ORDER BY ci.id ASC`
      )
      .all(ownerKey);

    if (cartRows.length === 0) {
      return res.status(400).json({ error: 'Your shopping bag is empty' });
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      const resolvedItems = [];
      let subtotalCents = 0;

      for (const row of cartRows) {
        const product = db.prepare('SELECT * FROM products WHERE id = ?').get(row.product_id);
        if (!product) {
          throw Object.assign(new Error('One of the items in your bag is no longer available'), { status: 400 });
        }
        if (product.stock < row.quantity) {
          throw Object.assign(
            new Error(`Insufficient stock for ${product.name} (${product.stock} available)`),
            { status: 400 }
          );
        }

        const lineTotalCents = product.price_cents * row.quantity;
        subtotalCents += lineTotalCents;

        resolvedItems.push({
          product,
          quantity: row.quantity,
          lineTotalCents,
        });
      }

      const shippingCents = subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : FLAT_SHIPPING_CENTS;
      const taxCents = Math.round(subtotalCents * TAX_RATE);
      const totalCents = subtotalCents + shippingCents + taxCents;
      const orderNumber = `ATL-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const orderInfo = db
        .prepare(
          `INSERT INTO orders (
            order_number, user_id, status, subtotal_cents, shipping_cents, tax_cents, total_cents,
            shipping_address_json, payment_method, notes
          ) VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          orderNumber,
          req.user.id,
          subtotalCents,
          shippingCents,
          taxCents,
          totalCents,
          JSON.stringify({
            fullName: shippingAddress.fullName || req.user.name,
            line1: String(shippingAddress.line1).trim(),
            line2: String(shippingAddress.line2 || '').trim(),
            city: String(shippingAddress.city).trim(),
            state: String(shippingAddress.state).trim(),
            postalCode: String(shippingAddress.postalCode).trim(),
            country: String(shippingAddress.country || 'US').trim(),
          }),
          paymentMethod,
          notes
        );

      const orderId = orderInfo.lastInsertRowid;
      const insertOrderItem = db.prepare(
        `INSERT INTO order_items (
          order_id, product_id, product_name, product_sku, image_url, unit_price_cents, quantity, line_total_cents
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const deductStock = db.prepare(
        "UPDATE products SET stock = stock - ?, updated_at = datetime('now') WHERE id = ?"
      );

      for (const entry of resolvedItems) {
        insertOrderItem.run(
          orderId,
          entry.product.id,
          entry.product.name,
          entry.product.sku,
          entry.product.image_url,
          entry.product.price_cents,
          entry.quantity,
          entry.lineTotalCents
        );
        deductStock.run(entry.quantity, entry.product.id);
      }

      db.prepare('DELETE FROM cart_items WHERE owner_key = ?').run(ownerKey);
      db.exec('COMMIT');

      const createdOrder = db
        .prepare(
          `SELECT o.*, u.name AS customer_name, u.email AS customer_email
           FROM orders o
           JOIN users u ON u.id = o.user_id
           WHERE o.id = ?`
        )
        .get(orderId);
      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(orderId);
      res.status(201).json({ order: serializeOrder(createdOrder, items) });
    } catch (err) {
      db.exec('ROLLBACK');
      res.status(err.status || 500).json({ error: err.message || 'Order creation failed' });
    }
  });

  router.patch('/orders/:id/status', requireAuth, (req, res) => {
    const id = Number(req.params.id);
    const nextStatus = String(req.body?.status || '').trim().toLowerCase();

    if (!VALID_STATUSES.includes(nextStatus)) {
      return res.status(400).json({ error: `Status must be one of: ${VALID_STATUSES.join(', ')}` });
    }

    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const isAdmin = req.user.role === 'admin';
    const isOwner = order.user_id === req.user.id;

    if (!isAdmin) {
      if (!isOwner) {
        return res.status(403).json({ error: 'Access denied' });
      }
      if (nextStatus !== 'cancelled' || order.status !== 'pending') {
        return res.status(403).json({ error: 'Customers can only cancel pending orders' });
      }
    }

    db.exec('BEGIN IMMEDIATE');
    try {
      if (nextStatus === 'cancelled' && order.status !== 'cancelled') {
        const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(order.id);
        const restore = db.prepare(
          "UPDATE products SET stock = stock + ?, updated_at = datetime('now') WHERE id = ?"
        );
        for (const item of items) {
          if (item.product_id) {
            restore.run(item.quantity, item.product_id);
          }
        }
      }

      db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(nextStatus, order.id);
      db.exec('COMMIT');

      const updated = db
        .prepare(
          `SELECT o.*, u.name AS customer_name, u.email AS customer_email
           FROM orders o
           JOIN users u ON u.id = o.user_id
           WHERE o.id = ?`
        )
        .get(order.id);
      const items = db.prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC').all(order.id);
      res.json({ order: serializeOrder(updated, items) });
    } catch (err) {
      db.exec('ROLLBACK');
      res.status(500).json({ error: err.message || 'Could not update order status' });
    }
  });

  return router;
}
