import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

import {
  getSupabaseEnv,
  isSupabaseConfigured,
  SUPABASE_AUTH_COOKIE_NAME,
} from '@/lib/supabase/env';
import { getSocialShortLinkDestination } from '@/lib/socialShortLinks';

const socialShortLinks: Record<string, string> = {
  '/tt': 'tiktok',
  '/ig': 'instagram',
  '/fb': 'facebook',
  '/wa': 'whatsapp',
};

const AUTH_ROUTE_PREFIXES = [
  '/app',
  '/internal',
  '/auth',
  '/login',
  '/signup',
  '/api/profile',
  '/api/saved-programs',
  '/api/documents',
  '/api/admission-alerts',
];

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function hasSupabaseAuthCookie(request: NextRequest): boolean {
  return request.cookies
    .getAll()
    .some(
      ({ name }) =>
        name === SUPABASE_AUTH_COOKIE_NAME || name.startsWith(`${SUPABASE_AUTH_COOKIE_NAME}.`),
    );
}

export async function proxy(request: NextRequest) {
  const indexNowKey = process.env.INDEXNOW_KEY;
  if (
    indexNowKey &&
    /^[A-Za-z0-9-]{8,128}$/.test(indexNowKey) &&
    request.method === 'GET' &&
    request.nextUrl.pathname === `/${indexNowKey}.txt`
  ) {
    return new NextResponse(indexNowKey, {
      status: 200,
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'cache-control': 'public, max-age=3600',
      },
    });
  }

  if (process.env.VERCEL_ENV === 'production' && request.nextUrl.hostname.endsWith('.vercel.app')) {
    return NextResponse.redirect(
      `https://findmyway.co.il${request.nextUrl.pathname}${request.nextUrl.search}`,
      308,
    );
  }

  if (request.nextUrl.pathname === '/go' || request.nextUrl.pathname.startsWith('/go/')) {
    const slug = request.nextUrl.pathname.slice('/go/'.length);
    const destination = getSocialShortLinkDestination(slug);
    if (!destination) {
      return new NextResponse(null, {
        status: 404,
        headers: {
          'Cache-Control': 'no-store, max-age=0',
          'Vercel-CDN-Cache-Control': 'no-store',
        },
      });
    }

    const response = NextResponse.redirect(destination, 307);
    response.headers.set('Cache-Control', 'no-store, max-age=0');
    response.headers.set('Vercel-CDN-Cache-Control', 'no-store');
    return response;
  }

  const source = socialShortLinks[request.nextUrl.pathname.replace(/\/$/, '')];
  if (source) {
    return NextResponse.redirect(new URL(`/?utm_source=${source}`, request.url), 307);
  }

  if (process.env.NODE_ENV === 'production' && request.nextUrl.pathname === '/dev') {
    return new NextResponse(null, { status: 404 });
  }

  let response = NextResponse.next({
    request,
  });

  // The public calculator uses submitted scores, not the account session.
  if (request.nextUrl.pathname === '/api/admissions/evaluate') {
    return response;
  }

  // Skip Supabase Auth round-trips for anonymous visitors and crawlers on public routes.
  if (!isAuthRoute(request.nextUrl.pathname) && !hasSupabaseAuthCookie(request)) {
    return response;
  }

  if (!isSupabaseConfigured) {
    return response;
  }

  const { supabaseUrl, supabasePublishableKey } = getSupabaseEnv();

  const supabase = createServerClient(supabaseUrl!, supabasePublishableKey!, {
    cookieOptions: { name: SUPABASE_AUTH_COOKIE_NAME },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }

        response = NextResponse.next({
          request,
        });

        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  await supabase.auth.getUser();

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ttf|woff|woff2|otf)$).*)',
  ],
};
