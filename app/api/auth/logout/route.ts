import { NextResponse } from 'next/server'
import { deleteToken } from '@/lib/auth'

export async function POST(request: Request) {
  const auth = request.headers.get('authorization')
  if (auth?.startsWith('Bearer ')) {
    await deleteToken(auth.slice(7))
  }
  const response = NextResponse.json({ ok: true })
  response.cookies.set('medicore_token', '', {
    path: '/',
    sameSite: 'lax',
    maxAge: 0,
  })
  return response
}
