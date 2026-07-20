import { db } from './db'
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export type UserSession = {
  id: string
  name: string
  email: string
  role: string
  specialty?: string
  department?: string
  license_number?: string
  phone?: string
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${hash}`
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':')
  const hash = scryptSync(password, salt, 64)
  return timingSafeEqual(hash, Buffer.from(key, 'hex'))
}

function generateToken(): string {
  return randomBytes(48).toString('hex')
}

export async function registerUser(params: {
  name: string
  email: string
  password: string
  role: string
  specialty?: string
  department?: string
  license_number?: string
  phone?: string
}): Promise<{ id: string; token: string }> {
  const exists = await db.execute('SELECT id FROM users WHERE email = ?', [params.email])
  if (exists.rows.length > 0) throw new Error('Email already registered')

  const id = `U-${Date.now()}`
  const passwordHash = hashPassword(params.password)

  await db.execute(
    `INSERT INTO users (id, name, email, password_hash, specialty, department, phone, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    [id, params.name, params.email, passwordHash, params.specialty ?? null, params.department ?? null, params.phone ?? null],
  )

  const roleId = params.role === 'cmo' ? 'chief_medical_officer' : params.role
  await db.execute(
    'INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?, ?)',
    [id, roleId],
  )

  const token = generateToken()
  await db.execute(
    'INSERT INTO auth_tokens (token, user_id, created_at) VALUES (?, ?, datetime(\'now\'))',
    [token, id],
  )

  return { id, token }
}

export async function loginUser(email: string, password: string): Promise<{ user: UserSession; token: string } | null> {
  const result = await db.execute(
    'SELECT id, name, email, password_hash, specialty, department, phone FROM users WHERE email = ?',
    [email],
  )
  if (result.rows.length === 0) return null

  const user = result.rows[0] as any
  if (!verifyPassword(password, user.password_hash)) return null

  const roleResult = await db.execute(
    'SELECT role_id FROM user_roles WHERE user_id = ?',
    [user.id],
  )
  const role = (roleResult.rows[0] as any)?.role_id ?? 'doctor'

  const token = generateToken()
  await db.execute(
    'INSERT INTO auth_tokens (token, user_id, created_at) VALUES (?, ?, datetime(\'now\'))',
    [token, user.id],
  )

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role,
      specialty: user.specialty,
      department: user.department,
      license_number: user.license_number,
      phone: user.phone,
    },
    token,
  }
}

export async function getUserFromToken(token: string): Promise<UserSession | null> {
  const result = await db.execute(
    `SELECT u.id, u.name, u.email, u.specialty, u.department, u.phone, ur.role_id
     FROM auth_tokens t
     JOIN users u ON u.id = t.user_id
     JOIN user_roles ur ON ur.user_id = u.id
     WHERE t.token = ?`,
    [token],
  )
  if (result.rows.length === 0) return null

  const row = result.rows[0] as any
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role_id,
    specialty: row.specialty,
    department: row.department,
    phone: row.phone,
  }
}

export async function deleteToken(token: string): Promise<void> {
  await db.execute('DELETE FROM auth_tokens WHERE token = ?', [token])
}

export async function ensureAuthTables(): Promise<void> {
  await db.execute(`CREATE TABLE IF NOT EXISTS auth_tokens (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`)
  await db.execute(`ALTER TABLE users ADD COLUMN password_hash TEXT`)
    .catch(() => {})
  await db.execute(`ALTER TABLE users ADD COLUMN created_at TEXT`)
    .catch(() => {})
  await db.execute(`ALTER TABLE users ADD COLUMN specialty TEXT`)
    .catch(() => {})
  await db.execute(`ALTER TABLE users ADD COLUMN department TEXT`)
    .catch(() => {})
  await db.execute(`ALTER TABLE users ADD COLUMN phone TEXT`)
    .catch(() => {})
  await db.execute(`ALTER TABLE users ADD COLUMN license_number TEXT`)
    .catch(() => {})
}
