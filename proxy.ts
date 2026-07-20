import { NextResponse, type NextRequest } from 'next/server'

const publicPaths = ['/login', '/register', '/_next/static/', '/favicon.ico']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isPublic = publicPaths.some((p) => pathname === p || pathname.startsWith(p))
  const isApi = pathname.startsWith('/api/')
  const isAsset = pathname.startsWith('/_next/') || pathname === '/favicon.ico'

  // Only protect page routes, not API routes (auth uses Bearer tokens, not cookies)
  if (!isPublic && !isAsset && !isApi) {
    const token = request.cookies.get('medicore_token')?.value
    if (!token) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  const response = NextResponse.next()
  response.headers.set('X-DNS-Prefetch-Control', 'off')
  if (isApi) {
    response.headers.set('X-RateLimit-Limit', '100')
    response.headers.set('X-RateLimit-Remaining', '99')
  }
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
