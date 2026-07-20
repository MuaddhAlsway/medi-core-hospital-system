import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const users = await db.execute('SELECT u.*, ur.role_id FROM users u LEFT JOIN user_roles ur ON ur.user_id = u.id ORDER BY u.id')
  return NextResponse.json(users.rows)
}
