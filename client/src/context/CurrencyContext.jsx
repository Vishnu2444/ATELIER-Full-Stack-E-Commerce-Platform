import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setActiveCurrencyConfig } from '../api/client';

const DEFAULT_CURRENCIES = [
  { code: 'USD', symbol: '$', name: 'US Dollar', rate: 1, locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', rate: 0.92, locale: 'en-IE' },
  { code: 'GBP', symbol: '£', name: 'British Pound', rate: 0.79, locale: 'en-GB' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', rate: 84.5, locale: 'en-IN' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', rate: 152, locale: 'ja-JP' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', rate: 1.39, locale: 'en-CA' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar', rate: 1.54, locale: 'en-AU' },
];

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState('USD');
  const [supportedCurrencies, setSupportedCurrencies] = useState(DEFAULT_CURRENCIES);

  const syncConfig = useCallback((code, list) => {
    const match = (list || DEFAULT_CURRENCIES).find((c) => c.code === code) || DEFAULT_CURRENCIES[0];
    setActiveCurrencyConfig(match);
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await apiRequest('/settings');
      const list = data.supportedCurrencies || DEFAULT_CURRENCIES;
      const code = data.currency || 'USD';
      setSupportedCurrencies(list);
      setCurrency(code);
      syncConfig(code, list);
    } catch {
      syncConfig('USD', DEFAULT_CURRENCIES);
    }
  }, [syncConfig]);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const updateCurrency = useCallback(
    async (nextCode) => {
      const data = await apiRequest('/settings', {
        method: 'PATCH',
        body: { currency: nextCode },
      });
      const list = data.supportedCurrencies || supportedCurrencies;
      setSupportedCurrencies(list);
      setCurrency(data.currency);
      syncConfig(data.currency, list);
      return data.currency;
    },
    [supportedCurrencies, syncConfig]
  );

  const currencyMeta =
    supportedCurrencies.find((c) => c.code === currency) || DEFAULT_CURRENCIES[0];

  const formatPrice = useCallback(
    (centsOrDollars, { isCents = true } = {}) => {
      const usdAmount = isCents ? Number(centsOrDollars || 0) / 100 : Number(centsOrDollars || 0);
      const converted = usdAmount * (currencyMeta.rate || 1);
      const zeroDecimal = currencyMeta.code === 'JPY';
      return new Intl.NumberFormat(currencyMeta.locale || 'en-US', {
        style: 'currency',
        currency: currencyMeta.code,
        minimumFractionDigits: zeroDecimal ? 0 : 2,
        maximumFractionDigits: zeroDecimal ? 0 : 2,
      }).format(converted);
    },
    [currencyMeta]
  );

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        currencyMeta,
        supportedCurrencies,
        updateCurrency,
        refreshSettings,
        formatPrice,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error('useCurrency must be used within CurrencyProvider');
  return ctx;
}
