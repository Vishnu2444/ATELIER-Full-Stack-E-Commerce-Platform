import express from 'express';
import { serializeProduct } from '../db.js';

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `product-${Date.now()}`;
}

function parsePriceToCents(body) {
  if (body.priceCents !== undefined && body.priceCents !== null && body.priceCents !== '') {
    return Math.round(Number(body.priceCents));
  }
  if (body.price !== undefined && body.price !== null && body.price !== '') {
    return Math.round(Number(body.price) * 100);
  }
  return NaN;
}

export function createProductRoutes(db, { requireAdmin }) {
  const router = express.Router();

  router.get('/categories', (_req, res) => {
    const categories = db
      .prepare(
        `SELECT category AS name, COUNT(*) AS count, SUM(stock) AS totalStock
         FROM products
         GROUP BY category
         ORDER BY category ASC`
      )
      .all();
    res.json({ categories });
  });

  router.get('/products', (req, res) => {
    const {
      search = '',
      category = '',
      minPrice = '',
      maxPrice = '',
      inStock = '',
      featured = '',
      sort = 'featured',
      page = '1',
      limit = '12',
    } = req.query;

    const conditions = [];
    const params = [];

    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      conditions.push('(name LIKE ? OR description LIKE ? OR category LIKE ? OR sku LIKE ?)');
      params.push(q, q, q, q);
    }

    if (category && String(category).trim()) {
      conditions.push('category = ?');
      params.push(String(category).trim());
    }

    if (minPrice !== '' && !Number.isNaN(Number(minPrice))) {
      conditions.push('price_cents >= ?');
      params.push(Math.round(Number(minPrice) * 100));
    }

    if (maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
      conditions.push('price_cents <= ?');
      params.push(Math.round(Number(maxPrice) * 100));
    }

    if (inStock === 'true') {
      conditions.push('stock > 0');
    }

    if (featured === 'true') {
      conditions.push('featured = 1');
    }

    const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const sortMap = {
      featured: 'featured DESC, id ASC',
      newest: 'id DESC',
      price_asc: 'price_cents ASC, id ASC',
      price_desc: 'price_cents DESC, id ASC',
      rating_desc: 'rating DESC, review_count DESC',
    };
    const orderSql = sortMap[sort] || sortMap.featured;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const offset = (pageNum - 1) * limitNum;

    const total = db.prepare(`SELECT COUNT(*) AS count FROM products ${whereSql}`).get(...params).count;
    const rows = db
      .prepare(`SELECT * FROM products ${whereSql} ORDER BY ${orderSql} LIMIT ? OFFSET ?`)
      .all(...params, limitNum, offset);

    res.json({
      products: rows.map(serializeProduct),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  });

  router.get('/products/:idOrSlug', (req, res) => {
    const param = String(req.params.idOrSlug);
    const isNumeric = /^\d+$/.test(param);
    const row = isNumeric
      ? db.prepare('SELECT * FROM products WHERE id = ?').get(Number(param))
      : db.prepare('SELECT * FROM products WHERE slug = ?').get(param);

    if (!row) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ product: serializeProduct(row) });
  });

  router.post('/products', requireAdmin, (req, res) => {
    const {
      name,
      description,
      category,
      stock = 0,
      sku,
      slug,
      imageUrl = '/products/headphones.svg',
      featured = false,
      specs = {},
    } = req.body || {};

    const priceCents = parsePriceToCents(req.body || {});
    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Product name is required' });
    }
    if (!description || !String(description).trim()) {
      return res.status(400).json({ error: 'Product description is required' });
    }
    if (!category || !String(category).trim()) {
      return res.status(400).json({ error: 'Product category is required' });
    }
    if (!Number.isFinite(priceCents) || priceCents < 0) {
      return res.status(400).json({ error: 'Valid non-negative price is required' });
    }
    const stockNum = parseInt(stock, 10);
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      return res.status(400).json({ error: 'Valid non-negative stock is required' });
    }

    const baseSlug = slugify(slug || name);
    let finalSlug = baseSlug;
    let suffix = 1;
    while (db.prepare('SELECT id FROM products WHERE slug = ?').get(finalSlug)) {
      suffix += 1;
      finalSlug = `${baseSlug}-${suffix}`;
    }

    const finalSku =
      sku && String(sku).trim()
        ? String(sku).trim().toUpperCase()
        : `ATL-${String(category).replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'OBJ'}-${Date.now().toString().slice(-4)}`;

    if (db.prepare('SELECT id FROM products WHERE sku = ?').get(finalSku)) {
      return res.status(409).json({ error: `SKU ${finalSku} already exists` });
    }

    const info = db
      .prepare(
        `INSERT INTO products (
          sku, name, slug, description, category, price_cents, stock, image_url, featured, specs_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        finalSku,
        String(name).trim(),
        finalSlug,
        String(description).trim(),
        String(category).trim(),
        priceCents,
        stockNum,
        String(imageUrl || '/products/headphones.svg').trim(),
        featured ? 1 : 0,
        JSON.stringify(typeof specs === 'object' && specs !== null ? specs : {})
      );

    const created = db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ product: serializeProduct(created) });
  });

  router.put('/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const body = req.body || {};
    const nextName = body.name !== undefined ? String(body.name).trim() : existing.name;
    const nextDesc = body.description !== undefined ? String(body.description).trim() : existing.description;
    const nextCategory = body.category !== undefined ? String(body.category).trim() : existing.category;
    const nextSku = body.sku !== undefined ? String(body.sku).trim().toUpperCase() : existing.sku;
    const nextImage = body.imageUrl !== undefined ? String(body.imageUrl).trim() : existing.image_url;
    const nextFeatured = body.featured !== undefined ? (body.featured ? 1 : 0) : existing.featured;

    let nextPriceCents = existing.price_cents;
    if (body.priceCents !== undefined || body.price !== undefined) {
      nextPriceCents = parsePriceToCents(body);
    }
    const nextStock = body.stock !== undefined ? parseInt(body.stock, 10) : existing.stock;

    if (!nextName || !nextDesc || !nextCategory) {
      return res.status(400).json({ error: 'Name, description, and category cannot be empty' });
    }
    if (!Number.isFinite(nextPriceCents) || nextPriceCents < 0) {
      return res.status(400).json({ error: 'Valid non-negative price is required' });
    }
    if (!Number.isFinite(nextStock) || nextStock < 0) {
      return res.status(400).json({ error: 'Valid non-negative stock is required' });
    }

    const skuConflict = db.prepare('SELECT id FROM products WHERE sku = ? AND id != ?').get(nextSku, id);
    if (skuConflict) {
      return res.status(409).json({ error: `SKU ${nextSku} already exists` });
    }

    const nextSpecs =
      body.specs !== undefined
        ? JSON.stringify(typeof body.specs === 'object' && body.specs !== null ? body.specs : {})
        : existing.specs_json;

    db.prepare(
      `UPDATE products
       SET sku = ?, name = ?, description = ?, category = ?, price_cents = ?, stock = ?,
           image_url = ?, featured = ?, specs_json = ?, updated_at = datetime('now')
       WHERE id = ?`
    ).run(nextSku, nextName, nextDesc, nextCategory, nextPriceCents, nextStock, nextImage, nextFeatured, nextSpecs, id);

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ product: serializeProduct(updated) });
  });

  router.patch('/products/:id/stock', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const stock = parseInt(req.body?.stock, 10);
    if (!Number.isFinite(stock) || stock < 0) {
      return res.status(400).json({ error: 'Valid non-negative stock is required' });
    }

    db.prepare("UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ?").run(stock, id);
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ product: serializeProduct(updated) });
  });

  router.delete('/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM products WHERE id = ?').run(id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ deleted: true, id });
  });

  return router;
}
