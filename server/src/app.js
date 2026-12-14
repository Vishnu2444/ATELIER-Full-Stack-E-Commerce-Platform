import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import { createAuthMiddleware } from './utils/auth.js';
import { createAuthRoutes } from './routes/auth.js';
import { createProductRoutes } from './routes/products.js';
import { createCartRoutes } from './routes/cart.js';
import { createOrderRoutes } from './routes/orders.js';
import { createSettingsRoutes } from './routes/settings.js';

export function createApp(db) {
  const app = express();
  const auth = createAuthMiddleware(db);

  app.use(cors());
  app.use(express.json());
  app.use(auth.optionalAuth);

  app.get('/api/health', (_req, res) => {
    const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
    res.json({ status: 'ok', products: productCount });
  });

  app.use('/api', createAuthRoutes(db, auth));
  app.use('/api', createProductRoutes(db, auth));
  app.use('/api', createCartRoutes(db));
  app.use('/api', createOrderRoutes(db, auth));
  app.use('/api', createSettingsRoutes(db, auth));

  const clientDist = path.resolve(process.cwd(), 'client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
