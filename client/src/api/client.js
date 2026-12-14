const SESSION_KEY = 'atelier_cart_session';
const TOKEN_KEY = 'atelier_auth_token';

let activeCurrencyConfig = { code: 'USD', rate: 1, locale: 'en-US' };

export function setActiveCurrencyConfig(config) {
  if (config && config.code) {
    activeCurrencyConfig = config;
  }
}

export function getCartSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID ? crypto.randomUUID() : `sess_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const headers = {
    'X-Cart-Session': getCartSessionId(),
    ...(options.headers || {}),
  };

  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`/api${path}`, {
    ...options,
    headers,
    body:
      options.body !== undefined && !(options.body instanceof FormData) && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { error: text || 'Unexpected response' };
  }

  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export function formatCurrency(centsOrDollars, { isCents = false } = {}) {
  const usdValue = isCents ? Number(centsOrDollars || 0) / 100 : Number(centsOrDollars || 0);
  const converted = usdValue * (activeCurrencyConfig.rate || 1);
  const zeroDecimal = activeCurrencyConfig.code === 'JPY';
  return new Intl.NumberFormat(activeCurrencyConfig.locale || 'en-US', {
    style: 'currency',
    currency: activeCurrencyConfig.code || 'USD',
    minimumFractionDigits: zeroDecimal ? 0 : 2,
    maximumFractionDigits: zeroDecimal ? 0 : 2,
  }).format(converted);
}
