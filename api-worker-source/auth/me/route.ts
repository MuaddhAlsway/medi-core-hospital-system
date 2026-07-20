import { NextResponse } from 'next/server'
import { getUserFromToken } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const auth = request.headers.get('authorization')
    if (!auth?.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }
    const token = auth.slice(7)
    const user = await getUserFromToken(token)
    if (!user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }
    return NextResponse.json(user)
  } catch {
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
