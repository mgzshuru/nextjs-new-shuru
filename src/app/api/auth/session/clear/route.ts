import { NextRequest, NextResponse } from 'next/server';
import { LEGACY_SESSION_COOKIE_NAME, SESSION_COOKIE_NAME } from '@/lib/session-crypto';

// Clears session cookies and sends the visitor to the locale home page.
// Used when server-side verification fails (expired/revoked/mismatched
// session) so a stale cookie can never trap the visitor in a redirect
// loop between /profile and the login route.
export function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get('locale') === 'en' ? 'en' : 'ar';
  const response = NextResponse.redirect(new URL(`/${locale}`, request.url));
  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete(LEGACY_SESSION_COOKIE_NAME);
  return response;
}
