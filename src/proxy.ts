import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const AGENCY_LAUNCH_MODE = false;
const AGENCY_LAUNCH_PATH = '/agence-en-creation';

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isPageRequest = !pathname.startsWith('/api/')
    && !pathname.startsWith('/_next/')
    && !/\.[^/]+$/.test(pathname);

  if (AGENCY_LAUNCH_MODE && isPageRequest) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-peggtech-agency-launch', '1');

    if (pathname === AGENCY_LAUNCH_PATH) {
      return NextResponse.next({ request: { headers: requestHeaders } });
    }

    return NextResponse.rewrite(new URL(AGENCY_LAUNCH_PATH, request.url), {
      request: { headers: requestHeaders },
    });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // Keep the public site usable before Supabase credentials are configured.
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  await supabase.auth.getClaims();
  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
