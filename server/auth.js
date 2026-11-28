import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import { pool } from './db.js';

const PORT = Number(process.env.PORT) || 3000;

if (!process.env.BETTER_AUTH_SECRET) {
  console.error('BETTER_AUTH_SECRET is not set. Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'base64\'))"');
  process.exit(1);
}

export const auth = betterAuth({
  database: pool, // same Neon Postgres pool; Better Auth manages user/session/account/verification tables
  secret: process.env.BETTER_AUTH_SECRET,
  // Public URL of the app. Set BETTER_AUTH_URL in production (e.g. https://shop.example.com).
  baseURL: process.env.BETTER_AUTH_URL || `http://localhost:${PORT}`,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh the expiry once a day while active
    cookieCache: { enabled: true, maxAge: 5 * 60 }, // fewer DB hits per request
  },
});

// Creates/updates Better Auth's tables on startup (safe to run every time).
export async function migrateAuth() {
  const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(auth.options);
  if (toBeCreated.length || toBeAdded.length) {
    await runMigrations();
    console.log('Auth tables migrated');
  }
}
