import { NextResponse } from 'next/server'
import { loginUser, ensureAuthTables } from '@/lib/auth'
import { loginSchema } from '@/lib/validation'

export async function POST(request: Request) {
  try {
    await ensureAuthTables()
    const body = await request.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues.map((e) => e.message).join(', ') }, { status: 400 })
    }
    const result = await loginUser(parsed.data.email, parsed.data.password)
    if (!result) {
      return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
    }
    const response = NextResponse.json(result)
    response.cookies.set('medicore_token', result.token, {
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
    })
    return response
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
