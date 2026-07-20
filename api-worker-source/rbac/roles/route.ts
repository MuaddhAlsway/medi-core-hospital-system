import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const roles = await db.execute('SELECT * FROM roles ORDER BY id')
  const permissions = await db.execute('SELECT * FROM permissions ORDER BY category, id')
  const rolePermissions = await db.execute('SELECT * FROM role_permissions')
  return NextResponse.json({
    roles: roles.rows,
    permissions: permissions.rows,
    rolePermissions: rolePermissions.rows,
  })
}
