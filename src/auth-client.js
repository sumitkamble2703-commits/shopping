import { createAuthClient } from 'better-auth/react';

// Same origin as the app, so no baseURL needed. Session lives in an httpOnly cookie.
export const authClient = createAuthClient();
export const { useSession, signIn, signUp, signOut } = authClient;
