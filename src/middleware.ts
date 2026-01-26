import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/lib/auth'

export async function middleware(request: NextRequest) {
    const session = await auth()
    const { pathname } = request.nextUrl

    // Public routes
    const isPublicRoute = pathname === '/login' || pathname === '/register'

    // Auth routes
    const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/register')

    // Protected dashboard routes
    const isDashboardRoute = pathname.startsWith('/dashboard') ||
        pathname.startsWith('/requests') ||
        pathname.startsWith('/wallet') ||
        pathname.startsWith('/profile')

    // If user is not authenticated and trying to access protected route
    if (!session && isDashboardRoute) {
        const url = new URL('/login', request.url)
        url.searchParams.set('callbackUrl', pathname)
        return NextResponse.redirect(url)
    }

    // If user is authenticated and trying to access auth pages
    if (session && isAuthRoute) {
        return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    // Owner-only routes
    const isOwnerOnlyRoute = pathname.startsWith('/wallet')

    if (session && isOwnerOnlyRoute && session.user.role !== 'OWNER') {
        return NextResponse.redirect(new URL('/dashboard', request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
}
