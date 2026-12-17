import { NextResponse } from 'next/server';
export function middleware(req) {
  const res = req.cookies.get('lab_pass')?.value === '1'
    ? NextResponse.next()
    : NextResponse.redirect(new URL('/?blocked=1', req.url));
  res.headers.set('x-lab-middleware', 'ran');
  return res;
}
export const config = { matcher: ['/protected/:path*'] };
