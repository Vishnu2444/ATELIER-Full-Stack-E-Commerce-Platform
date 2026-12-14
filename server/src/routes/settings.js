import express from 'express';

export const SUPPORTED_CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1, locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.92, locale: 'en-IE' },
  { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.79, locale: 'en-GB' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', rate: 84.5, locale: 'en-IN' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rate: 152, locale: 'ja-JP' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', rate: 1.39, locale: 'en-CA' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', rate: 1.54, locale: 'en-AU' },
];

export function createSettingsRoutes(db, { requireAdmin }) {
  const router = express.Router();

  const getCurrencyCode = () => {
    const row = db.prepare("SELECT value FROM store_settings WHERE key = 'currency'").get();
    return row?.value || 'USD';
  };

  router.get('/settings', (_req, res) => {
    const currency = getCurrencyCode();
    res.json({
      currency,
      supportedCurrencies: SUPPORTED_CURRENCIES,
    });
  });

  router.patch('/settings', requireAdmin, (req, res) => {
    const requested = String(req.body?.currency || '').trim().toUpperCase();
    const match = SUPPORTED_CURRENCIES.find((c) => c.code === requested);
    if (!match) {
      return res.status(400).json({
        error: `Unsupported currency. Choose one of: ${SUPPORTED_CURRENCIES.map((c) => c.code).join(', ')}`,
      });
    }

    db.prepare(
      `INSERT INTO store_settings (key, value, updated_at)
       VALUES ('currency', ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET
         value = excluded.value,
         updated_at = datetime('now')`
    ).run(match.code);

    res.json({
      currency: match.code,
      supportedCurrencies: SUPPORTED_CURRENCIES,
    });
  });

  return router;
}
