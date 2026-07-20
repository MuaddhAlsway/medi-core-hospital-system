import { db } from './db'
import { DEFAULT_ROLE_PERMISSIONS, ROLES, type Permission, type RoleId } from './rbac-types'

export async function getUserRoles(userId: string): Promise<RoleId[]> {
  const result = await db.execute('SELECT role_id FROM user_roles WHERE user_id = ?', [userId])
  return result.rows.map((r: any) => r.role_id as RoleId)
}

export async function getUserPermissions(userId: string): Promise<Permission[]> {
  const result = await db.execute(
    `SELECT DISTINCT rp.permission_id
     FROM user_roles ur
     JOIN role_permissions rp ON rp.role_id = ur.role_id
     WHERE ur.user_id = ?`,
    [userId],
  )
  return result.rows.map((r: any) => r.permission_id as Permission)
}

export async function hasPermission(userId: string, permission: Permission): Promise<boolean> {
  const perms = await getUserPermissions(userId)
  return perms.includes(permission)
}

export async function hasAnyPermission(userId: string, permissions: Permission[]): Promise<boolean> {
  const perms = await getUserPermissions(userId)
  return permissions.some((p) => perms.includes(p))
}

export async function requirePermission(userId: string, permission: Permission): Promise<void> {
  const ok = await hasPermission(userId, permission)
  if (!ok) throw new Error('FORBIDDEN')
}

export async function seedRbac(): Promise<void> {
  for (const [id, name] of Object.entries(ROLES)) {
    await db.execute('INSERT OR IGNORE INTO roles (id, name, description) VALUES (?, ?, ?)', [
      id,
      name,
      `${name} role`,
    ])
  }

  const allPermissions = new Set<string>()
  for (const perms of Object.values(DEFAULT_ROLE_PERMISSIONS)) {
    perms.forEach((p) => allPermissions.add(p))
  }
  for (const perm of allPermissions) {
    const [category] = perm.split('.')
    await db.execute('INSERT OR IGNORE INTO permissions (id, label, category) VALUES (?, ?, ?)', [
      perm,
      perm,
      category,
    ])
  }

  for (const [roleId, perms] of Object.entries(DEFAULT_ROLE_PERMISSIONS)) {
    for (const perm of perms) {
      await db.execute(
        'INSERT OR IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
        [roleId, perm],
      )
    }
  }

  await db.execute('INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)', [
    'U-001',
    'super_admin',
  ])
  await db.execute('INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)', [
    'U-002',
    'nurse',
  ])
}
