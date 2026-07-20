import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getUserPermissions, getUserRoles } from '@/lib/rbac'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId')
  if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 })

  const [roles, permissions] = await Promise.all([
    getUserRoles(userId),
    getUserPermissions(userId),
  ])
  return NextResponse.json({ roles, permissions })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { userId, roleId } = body
  if (!userId || !roleId) return NextResponse.json({ error: 'userId and roleId required' }, { status: 400 })

  await db.execute('DELETE FROM user_roles WHERE user_id = ?', [userId])
  await db.execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [userId, roleId])
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { roleId, permissionId } = body
  if (!roleId || !permissionId) return NextResponse.json({ error: 'roleId and permissionId required' }, { status: 400 })

  await db.execute(
    'INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
    [roleId, permissionId],
  )
  return NextResponse.json({ ok: true })
}

export async function DELETE(request: Request) {
  const body = await request.json()
  const { roleId, permissionId } = body
  if (!roleId || !permissionId) return NextResponse.json({ error: 'roleId and permissionId required' }, { status: 400 })

  await db.execute(
    'DELETE FROM role_permissions WHERE role_id = ? AND permission_id = ?',
    [roleId, permissionId],
  )
  return NextResponse.json({ ok: true })
}
