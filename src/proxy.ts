import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from '@/i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Shape check only; integrity/expiry/identity are verified server-side
  // in src/lib/session.ts. Pre-hotfix `shuru_session` cookies are ignored.
  const rawSession = request.cookies.get('shuru_session_v2')?.value;
  const session = rawSession?.startsWith('v2.') ? rawSession : undefined;

  // Extract path without locale prefix (e.g. /ar/profile -> /profile, /en/auth/login -> /auth/login)
  const pathWithoutLocale = pathname.replace(/^\/(ar|en)/, '');

  const isProfileRoute = pathWithoutLocale === '/profile' || pathWithoutLocale.startsWith('/profile/');

  const localeMatch = pathname.match(/^\/(ar|en)/);
  const locale = localeMatch ? localeMatch[1] : routing.defaultLocale;

  // Handle redirects for old /articles routes to /insights/articles
  if (pathWithoutLocale === '/articles' || pathWithoutLocale.startsWith('/articles/')) {
    const articlePath = pathWithoutLocale.replace(/^\/articles/, '/insights/articles');
    const url = request.nextUrl.clone();
    url.pathname = `/${locale}${articlePath}`;
    return NextResponse.redirect(url, 308);
  }

  if (isProfileRoute) {
    if (!session) {
      const url = request.nextUrl.clone();
      url.pathname = `/${locale}/auth/login`;
      url.searchParams.set('redirect', pathname);
      return NextResponse.redirect(url);
    }
  }

  // No shape-based redirect away from auth routes: a stale/invalid v2
  // cookie must never trap the visitor between login and profile.

  // Handle standard localization for other routes
  return intlMiddleware(request);
}

export const config = {
  matcher: [
    '/',
    '/(ar|en)/:path*',
    '/auth/callback',
    // Exclude static and api paths
    '/((?!api|_next/static|_next/image|fonts|images|favicon.ico|manifest.json|robots.txt|sitemap.xml|.*\\..*).*)'
  ]
};
