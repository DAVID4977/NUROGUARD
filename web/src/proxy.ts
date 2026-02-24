import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const isDashboardRoute = request.nextUrl.pathname.startsWith('/dashboard');
    const isLoginRoute = request.nextUrl.pathname === '/login';

    // Check for our auth cookie
    const hasAuthToken = request.cookies.has('auth-token');

    if (isDashboardRoute && !hasAuthToken) {
        // Redirect unauthorized users to login
        const loginUrl = new URL('/login', request.url);
        return NextResponse.redirect(loginUrl);
    }

    if (isLoginRoute && hasAuthToken) {
        // Redirect authenticated users away from login
        const dashboardUrl = new URL('/dashboard', request.url);
        return NextResponse.redirect(dashboardUrl);
    }

    return NextResponse.next();
}

// Configure which paths the middleware should apply to
export const config = {
    matcher: ['/dashboard/:path*', '/login']
};
