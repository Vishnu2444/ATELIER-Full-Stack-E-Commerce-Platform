import express from 'express';
import { hashPassword, serializeUser, verifyPassword } from '../db.js';
import { signToken } from '../utils/auth.js';
import { mergeGuestCartToUser } from './cart.js';

export function createAuthRoutes(db, { requireAuth }) {
  const router = express.Router();

  router.post('/auth/register', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const address = req.body?.address && typeof req.body.address === 'object' ? req.body.address : {};

    if (!name) {
      return res.status(400).json({ error: 'Full name is required' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid email address is required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }

    const info = db
      .prepare('INSERT INTO users (name, email, password_hash, role, address_json) VALUES (?, ?, ?, ?, ?)')
      .run(name, email, hashPassword(password), 'customer', JSON.stringify(address));

    const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
    const sessionHeader = req.headers['x-cart-session'];
    if (sessionHeader) {
      mergeGuestCartToUser(db, sessionHeader, userRow.id);
    }

    const token = signToken({ sub: userRow.id, role: userRow.role });
    res.status(201).json({ token, user: serializeUser(userRow) });
  });

  router.post('/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const sessionHeader = req.headers['x-cart-session'];
    if (sessionHeader) {
      mergeGuestCartToUser(db, sessionHeader, userRow.id);
    }

    const token = signToken({ sub: userRow.id, role: userRow.role });
    res.json({ token, user: serializeUser(userRow) });
  });

  router.get('/auth/me', requireAuth, (req, res) => {
    res.json({ user: req.user });
  });

  router.put('/auth/me', requireAuth, (req, res) => {
    const name = req.body?.name !== undefined ? String(req.body.name).trim() : req.user.name;
    if (!name) {
      return res.status(400).json({ error: 'Name cannot be empty' });
    }

    const address =
      req.body?.address !== undefined && typeof req.body.address === 'object'
        ? req.body.address
        : req.user.address;

    db.prepare('UPDATE users SET name = ?, address_json = ? WHERE id = ?').run(
      name,
      JSON.stringify(address || {}),
      req.user.id
    );

    const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    res.json({ user: serializeUser(updated) });
  });

  return router;
}
