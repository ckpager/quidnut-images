import { NextResponse } from 'next/server';

export async function middleware(req) {

  const supplied_token = req.nextUrl.searchParams.get('token')
  const valid_token = process.env.AUTH_TOKEN

  if (supplied_token !== valid_token) {
    const signinUrl = new URL('/', req.url)
    return NextResponse.redirect(signinUrl)
  }

  return NextResponse.next()
}

// Here you can specify all the paths for which this middleware function should run
// Supports both a single string value or an array of matchers
export const config = {
  matcher: ['/api/:path*', '/admin/:path*'],
}
