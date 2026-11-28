// Frontend data-access layer: talks to the Express API (same origin).
// Cart and wishlist stay in localStorage (per-device); products, orders and users live in Postgres.

// The session is an httpOnly cookie set by Better Auth; same-origin fetches send it automatically.
async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(body.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return body;
}

export const getProducts = () => request('/products');
export const getProduct = (id) =>
  request(`/products/${encodeURIComponent(id)}`).catch((e) => {
    if (e.status === 404) return null;
    throw e;
  });
export const getOrders = () => request('/orders');
export const createOrder = (order) => request('/orders', { method: 'POST', body: JSON.stringify(order) });

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable or full - ignore */
  }
}
