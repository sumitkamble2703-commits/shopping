import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';
import express from 'express';
import { toNodeHandler, fromNodeHeaders } from 'better-auth/node';
import { pool, initDb } from './db.js';
import { auth, migrateAuth } from './auth.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isProd = process.argv.includes('--prod') || process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

const PRODUCT_COLS = 'id, name, category, price, rating, stock, image, description';
const FREE_SHIPPING_OVER = 50;
const SHIPPING_FEE = 4.99;
const round2 = (n) => Math.round(n * 100) / 100;

const app = express();
// Better Auth handles /api/auth/* (sign-up, sign-in, sign-out, session). It must be mounted
// BEFORE express.json(), because it reads the raw request body itself.
app.all('/api/auth/*', toNodeHandler(auth));
app.use(express.json({ limit: '50kb' }));

// ---- API ------------------------------------------------------------------
app.get('/api/health', wrap(async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true });
}));

app.get('/api/products', wrap(async (_req, res) => {
  const { rows } = await pool.query(`SELECT ${PRODUCT_COLS} FROM products ORDER BY id`);
  res.json(rows);
}));

app.get('/api/products/:id', wrap(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) throw new HttpError(404, 'Product not found');
  const { rows } = await pool.query(`SELECT ${PRODUCT_COLS} FROM products WHERE id = $1`, [id]);
  if (!rows[0]) throw new HttpError(404, 'Product not found');
  res.json(rows[0]);
}));

// Returns the signed-in user's id from the session cookie, or responds 401.
async function requireUserId(req) {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session?.user) throw new HttpError(401, 'Please sign in to continue');
  return session.user.id;
}

const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function parseOrder(body) {
  const s = body?.shipping ?? {};
  const shipping = {
    name: str(s.name), email: str(s.email), address: str(s.address, 300), city: str(s.city), zip: str(s.zip, 20),
  };
  if (!shipping.name || !shipping.address || !shipping.city) throw new HttpError(400, 'Incomplete shipping details');
  if (!/^\S+@\S+\.\S+$/.test(shipping.email)) throw new HttpError(400, 'Invalid email');
  if (!/^\d{4,10}$/.test(shipping.zip)) throw new HttpError(400, 'Invalid postal code');

  const payment = body?.payment;
  if (payment !== 'cod' && payment !== 'card') throw new HttpError(400, 'Invalid payment method');
  let card = null;
  if (payment === 'card') {
    // Only a display name and last 4 digits are ever accepted - never full card data.
    card = { name: str(body?.card?.name, 100), last4: str(body?.card?.last4, 4) };
    if (!card.name || !/^\d{4}$/.test(card.last4)) throw new HttpError(400, 'Invalid card details');
  }

  if (!Array.isArray(body?.items) || body.items.length === 0 || body.items.length > 50)
    throw new HttpError(400, 'Order must contain items');
  const qtyById = new Map();
  for (const it of body.items) {
    if (!Number.isInteger(it?.id) || !Number.isInteger(it?.qty) || it.qty < 1 || it.qty > 99)
      throw new HttpError(400, 'Invalid order item');
    qtyById.set(it.id, (qtyById.get(it.id) ?? 0) + it.qty);
  }
  return { shipping, payment, card, qtyById };
}

app.post('/api/orders', wrap(async (req, res) => {
  const userId = await requireUserId(req);
  const { shipping, payment, card, qtyById } = parseOrder(req.body);

  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    // Prices and stock come from the DB, never from the client. Lock rows to avoid overselling.
    const { rows: found } = await db.query(
      'SELECT id, name, price, stock, image FROM products WHERE id = ANY($1) ORDER BY id FOR UPDATE',
      [[...qtyById.keys()]]
    );
    if (found.length !== qtyById.size) throw new HttpError(400, 'One or more products no longer exist');

    let subtotal = 0;
    const items = found.map((p) => {
      const qty = qtyById.get(p.id);
      if (p.stock < qty) throw new HttpError(409, `Only ${p.stock} of "${p.name}" left in stock`);
      subtotal += p.price * qty;
      return { id: p.id, name: p.name, price: p.price, qty, image: p.image };
    });
    const total = round2(subtotal + (subtotal >= FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE));
    const id = 'ORD-' + randomBytes(5).toString('hex').toUpperCase();

    const { rows: [o] } = await db.query(
      `INSERT INTO orders (id, user_id, total, shipping, payment, card)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING created_at`,
      [id, userId, total, shipping, payment, card]
    );
    for (const it of items) {
      await db.query(
        'INSERT INTO order_items (order_id, product_id, name, price, qty, image) VALUES ($1,$2,$3,$4,$5,$6)',
        [id, it.id, it.name, it.price, it.qty, it.image]
      );
      await db.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [it.qty, it.id]);
    }
    await db.query('COMMIT');
    res.status(201).json({ id, date: o.created_at, items, total, shipping, payment, card });
  } catch (err) {
    await db.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    db.release();
  }
}));

app.get('/api/orders', wrap(async (req, res) => {
  const userId = await requireUserId(req);
  const { rows } = await pool.query(
    `SELECT o.id, o.created_at AS date, o.total, o.shipping, o.payment, o.card,
            COALESCE(json_agg(json_build_object('id', i.product_id, 'name', i.name, 'price', i.price, 'qty', i.qty, 'image', i.image))
                     FILTER (WHERE i.order_id IS NOT NULL), '[]') AS items
       FROM orders o LEFT JOIN order_items i ON i.order_id = o.id
      WHERE o.user_id = $1
      GROUP BY o.id
      ORDER BY o.created_at DESC`,
    [userId]
  );
  res.json(rows);
}));

app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found')));

// ---- Frontend (same process, same port) -----------------------------------
if (isProd) {
  const dist = path.join(root, 'dist');
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
} else {
  // Dev: Vite runs inside this server with hot reload - still one command, one port.
  const { createServer } = await import('vite');
  const vite = await createServer({ root, server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
}

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') err = new HttpError(400, 'Invalid JSON');
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
});

await migrateAuth();
await initDb();
app.listen(PORT, () => console.log(`ShopEase running at http://localhost:${PORT} (${isProd ? 'production' : 'development'})`));
