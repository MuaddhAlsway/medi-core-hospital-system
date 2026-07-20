import { NextResponse } from 'next/server'
import { registerUser, ensureAuthTables } from '@/lib/auth'
import { seedRbac } from '@/lib/rbac'
import { registerSchema } from '@/lib/validation'

export async function POST(request: Request) {
  try {
    await ensureAuthTables()
    await seedRbac()

    const body = await request.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues.map((e) => e.message).join(', ') }, { status: 400 })
    }

    const { name, email, password, role, specialty, department, license_number, phone } = parsed.data
    const { id, token } = await registerUser({ name, email, password, role, specialty, department, license_number, phone })
    const response = NextResponse.json({ id, token }, { status: 201 })
    response.cookies.set('medicore_token', token, {
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
    })
    return response
  } catch (e: any) {
    if (e.message === 'Email already registered') {
      return NextResponse.json({ error: e.message }, { status: 409 })
    }
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
