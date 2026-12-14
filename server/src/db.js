import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

const SEED_PRODUCTS = [
  {
    sku: 'ATL-AUD-001',
    name: 'Studio Reference ANC Headphones',
    slug: 'studio-reference-anc-headphones',
    description:
      'Closed-back wireless headphones with custom 40mm beryllium-coated drivers, adaptive noise cancellation, and 45-hour USB-C battery life.',
    category: 'Audio & Tech',
    priceCents: 32900,
    stock: 18,
    imageUrl: '/products/headphones.svg',
    featured: 1,
    rating: 4.9,
    reviewCount: 142,
    specs: {
      Drivers: '40mm Dynamic',
      Battery: '45 hours ANC on',
      Connectivity: 'Bluetooth 5.4 / USB-C Lossless',
      Weight: '265g',
    },
  },
  {
    sku: 'ATL-WRK-002',
    name: 'Tactile 75% Aluminum Keyboard',
    slug: 'tactile-75-aluminum-keyboard',
    description:
      'CNC-machined anodized aluminum mechanical keyboard with gasket-mounted brass plate, hot-swappable switches, and PBT dye-sub keycaps.',
    category: 'Workspace',
    priceCents: 21500,
    stock: 14,
    imageUrl: '/products/keyboard.svg',
    featured: 1,
    rating: 4.8,
    reviewCount: 98,
    specs: {
      Layout: '75% Compact (84 keys)',
      Chassis: 'CNC 6063 Aluminum',
      Switches: 'Hot-swap Tactile',
      Firmware: 'QMK / VIA Compatible',
    },
  },
  {
    sku: 'ATL-KIT-003',
    name: 'Precision Gooseneck Pour-Over Kettle',
    slug: 'precision-gooseneck-pour-over-kettle',
    description:
      'Variable-temperature electric kettle with PID degree control, counterbalanced spout for steady laminar flow, and matte steel body.',
    category: 'Kitchen & Brew',
    priceCents: 16500,
    stock: 22,
    imageUrl: '/products/kettle.svg',
    featured: 1,
    rating: 4.9,
    reviewCount: 214,
    specs: {
      Capacity: '900 ml',
      TempRange: '40°C – 100°C PID',
      Power: '1200W Quick Heat',
      Material: '304 Stainless Steel',
    },
  },
  {
    sku: 'ATL-WRK-004',
    name: 'Cantilever Architectural Desk Lamp',
    slug: 'cantilever-architectural-desk-lamp',
    description:
      'Articulated aluminum task light with high-CRI 97+ warm-to-daylight dimming, friction-hinge arm, and weighted steel base.',
    category: 'Workspace',
    priceCents: 24500,
    stock: 9,
    imageUrl: '/products/lamp.svg',
    featured: 1,
    rating: 4.7,
    reviewCount: 64,
    specs: {
      CRI: '97+ Full Spectrum',
      ColorTemp: '2700K – 5000K Stepless',
      Reach: '68 cm Articulated',
      Finish: 'Matte Obsidian',
    },
  },
  {
    sku: 'ATL-EDC-005',
    name: 'Monolith Automatic Field Watch',
    slug: 'monolith-automatic-field-watch',
    description:
      'Brushed titanium field timepiece featuring sapphire crystal, luminous hands, 100m water resistance, and vegetable-tanned leather strap.',
    category: 'Everyday Carry',
    priceCents: 39000,
    stock: 5,
    imageUrl: '/products/watch.svg',
    featured: 1,
    rating: 4.9,
    reviewCount: 51,
    specs: {
      Case: '39mm Grade 2 Titanium',
      Movement: 'Automatic 24-Jewel',
      Crystal: 'Domed Sapphire AR',
      Strap: '20mm Full-Grain Leather',
    },
  },
  {
    sku: 'ATL-KIT-006',
    name: 'Flat-Burr Single-Dose Espresso Grinder',
    slug: 'flat-burr-single-dose-espresso-grinder',
    description:
      'Low-retention 64mm DLC flat-burr coffee grinder with stepless micrometric dial and magnetic dosing cup for espresso and filter.',
    category: 'Kitchen & Brew',
    priceCents: 48000,
    stock: 7,
    imageUrl: '/products/grinder.svg',
    featured: 0,
    rating: 4.8,
    reviewCount: 87,
    specs: {
      Burrs: '64mm DLC Coated Flat',
      Retention: '< 0.2g Zero-Retention',
      Adjustment: 'Stepless Micrometric',
      RPM: '1400 RPM Brushless',
    },
  },
  {
    sku: 'ATL-EDC-007',
    name: 'Saddle-Stitched Leather Tech Folio',
    slug: 'saddle-stitched-leather-tech-folio',
    description:
      'Structured Italian calfskin organizer built for 14-inch laptops, notebooks, cables, and styluses with microsuede lining.',
    category: 'Everyday Carry',
    priceCents: 14500,
    stock: 26,
    imageUrl: '/products/folio.svg',
    featured: 0,
    rating: 4.6,
    reviewCount: 73,
    specs: {
      Fit: 'Up to 14" Laptop + Tablet',
      Leather: 'Full-Grain Vegetable Tanned',
      Closure: 'Solid Brass Snap',
      Dimensions: '35 × 25 × 2.5 cm',
    },
  },
  {
    sku: 'ATL-AUD-008',
    name: 'Acoustic Bookshelf Wireless Speaker',
    slug: 'acoustic-bookshelf-wireless-speaker',
    description:
      'Room-filling bi-amplified tabletop speaker with woven acoustic grille, AirPlay 2, optical input, and warm midrange tuning.',
    category: 'Audio & Tech',
    priceCents: 29500,
    stock: 11,
    imageUrl: '/products/speaker.svg',
    featured: 0,
    rating: 4.8,
    reviewCount: 112,
    specs: {
      Amplification: '90W Class-D Bi-Amp',
      Inputs: 'Wi-Fi, Bluetooth, Optical, 3.5mm',
      Woofer: '5.25" Kevlar Cone',
      Dimensions: '21 × 30 × 18 cm',
    },
  },
  {
    sku: 'ATL-KIT-009',
    name: 'Seasoned Cast-Iron Chef Skillet 10"',
    slug: 'seasoned-cast-iron-chef-skillet',
    description:
      'CNC-machined smooth interior cast-iron skillet pre-seasoned with organic flaxseed oil for even heat retention from stovetop to oven.',
    category: 'Kitchen & Brew',
    priceCents: 11500,
    stock: 30,
    imageUrl: '/products/skillet.svg',
    featured: 0,
    rating: 4.9,
    reviewCount: 189,
    specs: {
      Diameter: '25.5 cm (10 inch)',
      Surface: 'CNC Precision Milled',
      Weight: '2.1 kg',
      Compatibility: 'Induction, Gas, Oven',
    },
  },
  {
    sku: 'ATL-WRK-010',
    name: 'Asymmetric Monitor Light Bar',
    slug: 'asymmetric-monitor-light-bar',
    description:
      'Zero-glare asymmetric optical desk illuminator with wireless aluminum puck dimmer, auto-ambient sensor, and universal counterweight clamp.',
    category: 'Workspace',
    priceCents: 12900,
    stock: 4,
    imageUrl: '/products/lightbar.svg',
    featured: 0,
    rating: 4.7,
    reviewCount: 134,
    specs: {
      Optics: 'Asymmetric Screen-Safe',
      Control: 'Wireless Rotary Puck',
      Power: 'USB-C 5V / 1.5A',
      Width: '51 cm',
    },
  },
  {
    sku: 'ATL-EDC-011',
    name: 'Heavyweight Belgian Linen Carryall',
    slug: 'heavyweight-belgian-linen-carryall',
    description:
      '18oz unbleached Belgian flax tote with reinforced bridle leather handles, interior bottle sleeve, and zippered valuables pocket.',
    category: 'Everyday Carry',
    priceCents: 9800,
    stock: 19,
    imageUrl: '/products/tote.svg',
    featured: 0,
    rating: 4.5,
    reviewCount: 42,
    specs: {
      Textile: '18oz Belgian Linen',
      Handles: 'Bridle Leather',
      Capacity: '18 Liters',
      Care: 'Spot Clean',
    },
  },
  {
    sku: 'ATL-WRK-012',
    name: 'Machined Titanium Bolt-Action Pen',
    slug: 'machined-titanium-bolt-action-pen',
    description:
      'Grade 5 titanium writing instrument milled to 0.02mm tolerances with smooth copper bolt carrier and pressurized ink refill.',
    category: 'Workspace',
    priceCents: 8500,
    stock: 0,
    imageUrl: '/products/pen.svg',
    featured: 0,
    rating: 4.9,
    reviewCount: 165,
    specs: {
      Body: 'Grade 5 Ti-6Al-4V',
      Bolt: 'C110 Copper Carrier',
      Refill: 'Parker G2 Compatible',
      Weight: '34g',
    },
  },
];

export function createDatabase(dbPath) {
  const target = dbPath || process.env.DB_PATH || path.resolve(process.cwd(), 'server/data/ecommerce.db');
  if (target !== ':memory:') {
    fs.mkdirSync(path.dirname(target), { recursive: true });
  }

  const db = new DatabaseSync(target);
  db.exec('PRAGMA foreign_keys = ON;');
  if (target !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
      address_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      image_url TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      rating REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      specs_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_key TEXT NOT NULL,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(owner_key, product_id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      user_id INTEGER NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
      subtotal_cents INTEGER NOT NULL,
      shipping_cents INTEGER NOT NULL,
      tax_cents INTEGER NOT NULL,
      total_cents INTEGER NOT NULL,
      shipping_address_json TEXT NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'card',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      product_sku TEXT NOT NULL,
      image_url TEXT NOT NULL,
      unit_price_cents INTEGER NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0),
      line_total_cents INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS store_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    CREATE INDEX IF NOT EXISTS idx_cart_owner ON cart_items(owner_key);
    CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
  `);

  db.prepare(
    `INSERT OR IGNORE INTO store_settings (key, value) VALUES ('currency', 'USD')`
  ).run();

  seedInitialData(db);
  return db;
}

function seedInitialData(db) {
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role, address_json)
      VALUES (?, ?, ?, ?, ?)
    `);

    insertUser.run(
      'Studio Admin',
      'admin@atelier.store',
      hashPassword('Admin123!'),
      'admin',
      JSON.stringify({
        line1: '42 Mercer Street, Suite 4B',
        city: 'New York',
        state: 'NY',
        postalCode: '10013',
        country: 'US',
      })
    );

    insertUser.run(
      'Alex Rivera',
      'alex@atelier.store',
      hashPassword('Customer123!'),
      'customer',
      JSON.stringify({
        line1: '742 Valencia Street',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94110',
        country: 'US',
      })
    );
  }

  const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (
        sku, name, slug, description, category, price_cents, stock, image_url,
        featured, rating, review_count, specs_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of SEED_PRODUCTS) {
      insertProduct.run(
        p.sku,
        p.name,
        p.slug,
        p.description,
        p.category,
        p.priceCents,
        p.stock,
        p.imageUrl,
        p.featured,
        p.rating,
        p.reviewCount,
        JSON.stringify(p.specs || {})
      );
    }
  }
}

export function serializeUser(row) {
  if (!row) return null;
  let address = {};
  try {
    address = JSON.parse(row.address_json || '{}');
  } catch {
    address = {};
  }
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    address,
    createdAt: row.created_at,
  };
}

export function serializeProduct(row) {
  if (!row) return null;
  let specs = {};
  try {
    specs = JSON.parse(row.specs_json || '{}');
  } catch {
    specs = {};
  }
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    slug: row.slug,
    description: row.description,
    category: row.category,
    priceCents: row.price_cents,
    stock: row.stock,
    imageUrl: row.image_url,
    featured: Boolean(row.featured),
    rating: row.rating,
    reviewCount: row.review_count,
    specs,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
