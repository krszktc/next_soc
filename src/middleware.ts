import { validateAuthToken } from '@/lib/authService';
import { NextRequest, NextResponse } from 'next/server';

export async function middleware(request: NextRequest) {
  const authToken = request.headers.get('FakeAuth');
  if (!authToken) {
    return NextResponse.json({ error: 'Missing auth header' }, { status: 401 });
  }

  const { error, user } = await validateAuthToken(authToken);
  if (error) {
    return NextResponse.json({ error: `Authentication failed: ${error}` }, { status: 401 });
  }

  const response = NextResponse.next();
  response.headers.set('x-user-data', JSON.stringify(user));

  return response;
}

export const config = {
  matcher: ['/api/:path((?!auth/login).*)'], // Matches anything except login endpoint
  runtime: 'nodejs',
};