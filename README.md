# ShopEase

React + Vite frontend served by an Express API, backed by Neon Postgres. One Node process, one port.

## Run locally
1. Create a Neon project and copy its connection string.
2. `copy .env.example .env` and paste the string into `DATABASE_URL`.
3. `npm install`
4. `npm run dev` -> http://localhost:3000 (Vite hot reload runs inside the Express server)

Tables are created and the catalog is seeded automatically on first start.

## Deploy (single artifact)
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Env vars: `DATABASE_URL` (and `PORT` if the platform doesn't set it)
- Needs Node 22+.

## Layout
- `server/index.js` - API routes + static serving of `dist/`
- `server/db.js` - Postgres pool, schema, seeding
- `src/` - React app (`src/api.js` calls `/api/*`)

## Notes
- Cart and wishlist stay in localStorage; products and orders are in Postgres.
- Auth: Better Auth (email + password), sessions in an httpOnly cookie (7 days, refreshed daily). Browsing is public; checkout and orders need sign-in, and orders belong to the user.
- Extra env vars: `BETTER_AUTH_SECRET` (required) and `BETTER_AUTH_URL` (your public URL in production).
- Prices, totals and stock are always computed/checked on the server. Card numbers are never sent or stored, only name and last 4 digits.
