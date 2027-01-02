// Server-only session handling. Never import this module from a client
// component: it reads SESSION_SECRET and returns the Strapi JWT.
//
// Security hotfix (2027-01-02): the previous `shuru_session` cookie was
// unsigned base64 JSON that the server trusted as-is, so anyone could forge
// a profile identity. Sessions are now:
//   - stored in a new cookie name (`shuru_session_v2`), which invalidates
//     every pre-hotfix cookie, legitimate or forged;
//   - encrypted and authenticated with AES-256-GCM under SESSION_SECRET
//     (the JWT is no longer readable from the cookie value);
//   - bound to an issued-at/expiry window and a session version
//     (SESSION_VERSION) that can be bumped to invalidate all sessions;
//   - never trusted for identity in sensitive actions: getVerifiedUser()
//     re-derives the user from Strapi `/api/users/me` using the JWT and
//     rejects any mismatch with the cookie payload.
//
// Revocation note: this is a stateless sealed cookie, so an individual
// stolen cookie cannot be revoked server-side before expiry. The levers
// are short expiry (capped by the JWT's own exp), bumping SESSION_VERSION
// or rotating SESSION_SECRET (invalidates everyone), and rotating the
// Strapi users-permissions JWT secret (invalidates the JWT inside).

import { cookies } from 'next/headers';
import { z } from 'zod';
import { getStrapiBaseUrl } from '@/lib/strapi';
import {
  LEGACY_SESSION_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  sealSession,
  unsealSession,
  type SessionUser,
  type UserSession,
} from '@/lib/session-crypto';

export {
  LEGACY_SESSION_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  sealSession,
  unsealSession,
  type SessionUser,
  type UserSession,
};

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return null;
  return secret;
}

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: SESSION_MAX_AGE_SECONDS,
};

/**
 * Persist a session cookie. Returns false when SESSION_SECRET is not
 * configured (fail closed: callers must not report a successful login).
 */
export async function setSessionCookie(session: UserSession): Promise<boolean> {
  const secret = getSessionSecret();
  if (!secret) {
    console.error('SESSION_SECRET is missing or shorter than 32 characters; refusing to issue a session.');
    return false;
  }
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, sealSession(session, secret), cookieOptions);
  cookieStore.delete(LEGACY_SESSION_COOKIE_NAME);
  return true;
}

export async function clearSessionCookies(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
  cookieStore.delete(LEGACY_SESSION_COOKIE_NAME);
}

/**
 * Read and verify the session cookie (integrity + expiry only).
 * The returned user is as-issued at login; sensitive actions must use
 * getVerifiedUser() instead of trusting `session.user.id`.
 */
export async function getSession(): Promise<UserSession | null> {
  const secret = getSessionSecret();
  if (!secret) return null;
  const cookieStore = await cookies();
  const value = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!value) return null;
  return unsealSession(value, secret);
}

const strapiUserSchema = z.object({
  id: z.number().int().positive(),
  username: z.string(),
  email: z.string(),
  documentId: z.string().optional(),
});

/**
 * Derive identity from Strapi using the session JWT. Returns null when
 * there is no valid session, Strapi rejects the JWT, or the Strapi user
 * does not match the user sealed in the cookie.
 */
export async function getVerifiedUser(): Promise<{ session: UserSession; user: SessionUser } | null> {
  const session = await getSession();
  if (!session) return null;
  try {
    const res = await fetch(`${getStrapiBaseUrl()}/api/users/me`, {
      headers: { Authorization: `Bearer ${session.jwt}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const user = strapiUserSchema.parse(await res.json());
    if (user.id !== session.user.id) {
      console.warn('Session identity mismatch between cookie payload and Strapi; rejecting.');
      return null;
    }
    return { session, user };
  } catch {
    return null;
  }
}
