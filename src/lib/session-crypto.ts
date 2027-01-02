// Pure sealed-session crypto (no Next.js imports) so it can be unit-tested
// directly. See src/lib/session.ts for the security rationale.

import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';

export type SessionUser = {
  id: number;
  username: string;
  email: string;
  documentId?: string;
};

export type UserSession = {
  jwt: string;
  user: SessionUser;
};

export const SESSION_COOKIE_NAME = 'shuru_session_v2';
export const LEGACY_SESSION_COOKIE_NAME = 'shuru_session';

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days, capped by JWT exp
const COOKIE_PREFIX = 'v2';
const AAD = Buffer.from(SESSION_COOKIE_NAME, 'utf-8');

const payloadSchema = z.object({
  v: z.literal(2),
  sv: z.string().min(1),
  sid: z.string().min(1),
  jwt: z.string().min(1),
  user: z.object({
    id: z.number().int().positive(),
    username: z.string(),
    email: z.string(),
    documentId: z.string().optional(),
  }),
  iat: z.number().int().positive(),
  exp: z.number().int().positive(),
});

type SessionPayload = z.infer<typeof payloadSchema>;

function getSessionVersion(): string {
  return process.env.SESSION_VERSION || '2';
}

function deriveKey(secret: string): Buffer {
  return createHash('sha256').update(secret, 'utf-8').digest();
}

function jwtExpirySeconds(jwt: string): number | null {
  const parts = jwt.split('.');
  if (parts.length !== 3) return null;
  try {
    const claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8'));
    return typeof claims.exp === 'number' ? claims.exp : null;
  } catch {
    return null;
  }
}

/** Seal a session into an opaque cookie value. Exported for tests. */
export function sealSession(
  session: UserSession,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
  sessionVersion: string = getSessionVersion(),
): string {
  const jwtExp = jwtExpirySeconds(session.jwt);
  const exp = Math.min(nowSeconds + SESSION_MAX_AGE_SECONDS, jwtExp ?? Number.MAX_SAFE_INTEGER);
  const payload: SessionPayload = {
    v: 2,
    sv: sessionVersion,
    sid: randomUUID(),
    jwt: session.jwt,
    user: session.user,
    iat: nowSeconds,
    exp,
  };
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', deriveKey(secret), iv);
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(payload), 'utf-8'),
    cipher.final(),
    cipher.getAuthTag(),
  ]);
  return `${COOKIE_PREFIX}.${iv.toString('base64url')}.${ciphertext.toString('base64url')}`;
}

/** Open a sealed cookie value. Returns null on any integrity/expiry failure. Exported for tests. */
export function unsealSession(
  value: string,
  secret: string,
  nowSeconds: number = Math.floor(Date.now() / 1000),
  sessionVersion: string = getSessionVersion(),
): UserSession | null {
  const parts = value.split('.');
  if (parts.length !== 3 || parts[0] !== COOKIE_PREFIX) return null;
  try {
    const iv = Buffer.from(parts[1], 'base64url');
    const sealed = Buffer.from(parts[2], 'base64url');
    if (iv.length !== 12 || sealed.length <= 16) return null;
    const ciphertext = sealed.subarray(0, sealed.length - 16);
    const authTag = sealed.subarray(sealed.length - 16);
    const decipher = createDecipheriv('aes-256-gcm', deriveKey(secret), iv);
    decipher.setAAD(AAD);
    decipher.setAuthTag(authTag);
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf-8');
    const payload = payloadSchema.parse(JSON.parse(plaintext));
    if (payload.sv !== sessionVersion) return null;
    if (payload.exp <= nowSeconds) return null;
    if (payload.iat > nowSeconds + 60) return null;
    const jwtExp = jwtExpirySeconds(payload.jwt);
    if (jwtExp !== null && jwtExp <= nowSeconds) return null;
    return { jwt: payload.jwt, user: payload.user };
  } catch {
    return null;
  }
}

