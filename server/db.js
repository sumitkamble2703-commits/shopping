import pg from 'pg';
import { products } from './seed.js';

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Copy .env.example to .env and add your Neon connection string.');
  process.exit(1);
}

// NUMERIC columns come back as strings by default; we want JS numbers.
pg.types.setTypeParser(1700, parseFloat);

// Neon connection strings include sslmode=require, which pg honours.
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 10_000, // Neon suspends idle compute; don't hold dead sockets
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id          INTEGER PRIMARY KEY,
      name        TEXT NOT NULL,
      category    TEXT NOT NULL,
      price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
      rating      NUMERIC(2,1) NOT NULL DEFAULT 0,
      stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      image       TEXT,
      description TEXT
    );
    -- Earlier versions scoped orders to an anonymous client id; now it is the auth user id.
    DO $$ BEGIN
      IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'orders' AND column_name = 'client_id') THEN
        ALTER TABLE orders RENAME COLUMN client_id TO user_id;
      END IF;
    END $$;
    CREATE TABLE IF NOT EXISTS orders (
      id         TEXT PRIMARY KEY,
      user_id    TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      total      NUMERIC(10,2) NOT NULL,
      shipping   JSONB NOT NULL,
      payment    TEXT NOT NULL,
      card       JSONB
    );
    DROP INDEX IF EXISTS orders_client_idx;
    CREATE INDEX IF NOT EXISTS orders_user_idx ON orders (user_id, created_at DESC);
    CREATE TABLE IF NOT EXISTS order_items (
      order_id   TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL,
      name       TEXT NOT NULL,
      price      NUMERIC(10,2) NOT NULL,
      qty        INTEGER NOT NULL CHECK (qty > 0),
      image      TEXT
    );
  `);

  // Seed the catalog on first run only.
  const { rows } = await pool.query('SELECT count(*)::int AS n FROM products');
  if (rows[0].n === 0) {
    for (const p of products) {
      await pool.query(
        `INSERT INTO products (id, name, category, price, rating, stock, image, description)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (id) DO NOTHING`,
        [p.id, p.name, p.category, p.price, p.rating, p.stock, p.image, p.description]
      );
    }
    console.log(`Seeded ${products.length} products`);
  }
}
