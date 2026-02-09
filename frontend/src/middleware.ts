import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Check for Supabase session cookies
  const supabaseAccessToken = request.cookies.get('sb-access-token')?.value;
  const supabaseRefreshToken = request.cookies.get('sb-refresh-token')?.value;
  const customToken = request.cookies.get('token')?.value;
  const authHeader = request.headers.get('authorization');
  
  // User is authenticated if they have any valid token
  const isAuthenticated = !!(supabaseAccessToken || supabaseRefreshToken || customToken || authHeader);
  
  // Define public paths that don't require authentication (only home and auth)
  const publicPaths = ['/', '/auth'];
  const isPublicPath = publicPaths.includes(pathname) || 
                      pathname.startsWith('/api/') || 
                      pathname.startsWith('/_next/') ||
                      pathname.startsWith('/favicon.ico');

  // Redirect to auth if accessing any non-public route without authentication
  if (!isPublicPath && !isAuthenticated) {
    const loginUrl = new URL('/auth', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
