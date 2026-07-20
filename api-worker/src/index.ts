import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { getDb } from './db'

type UserSession = {
  id: string; name: string; email: string; role: string
  specialty?: string; department?: string; phone?: string
}

interface Env {
  DATABASE_URL: string
  DATABASE_AUTH_TOKEN: string
}

function db(env: Env) {
  return getDb(env.DATABASE_URL, env.DATABASE_AUTH_TOKEN)
}

function cors(res: Response): Response {
  res.headers.set('Access-Control-Allow-Origin', '*')
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.headers.set('Access-Control-Max-Age', '86400')
  return res
}

function json(data: any, status = 200): Response {
  return cors(new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } }))
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return cors(new Response(null, { status: 204 }))

    const url = new URL(request.url)
    const path = url.pathname.replace(/\/$/, '') || '/'
    const method = request.method

    if (path === '/api/health' && method === 'GET') {
      try { await db(env).execute('SELECT 1'); return json({ status: 'healthy', database: 'connected' }); }
      catch { return json({ status: 'unhealthy', database: 'disconnected' }, { status: 503 }); }
    }

    if (path === '/api/auth/register' && method === 'POST') return handleRegister(request, env)
    if (path === '/api/auth/login' && method === 'POST') return handleLogin(request, env)
    if (path === '/api/auth/logout' && method === 'POST') return handleLogout(request, env)
    if (path === '/api/auth/me' && method === 'GET') return handleMe(request, env)

    const tableRoutes: Record<string, string> = {
      '/api/patients': 'patients', '/api/appointments': 'appointments', '/api/emr': 'emr',
      '/api/lab-tests': 'lab_tests', '/api/radiology': 'radiology', '/api/documents': 'documents',
      '/api/doctors': 'doctors', '/api/staff': 'staff', '/api/invoices': 'invoices', '/api/claims': 'claims',
      '/api/medicines': 'medicines', '/api/wards': 'wards', '/api/icu-beds': 'icu_beds',
      '/api/notifications': 'notifications', '/api/audit': 'audit_logs',
    }
    const table = tableRoutes[path]
    if (table) {
      const user = await getAuthUser(request, env)
      if (method === 'GET') {
        const isScoped = user && (user.role === 'doctor' || user.role === 'nurse')
        let query = `SELECT * FROM ${table}`
        if (table === 'patients' && isScoped) query += ` WHERE physician = '${user!.name.replace(/'/g, "''")}'`
        else if (table === 'appointments' && isScoped) query += ` WHERE doctor = '${user!.name.replace(/'/g, "''")}'`
        query += ' ORDER BY id'
        const result = await db(env).execute(query)
        return json({ rows: result.rows })
      }
      try {
        const body = await request.json()
        if (method === 'POST' && body) {
          const keys = Object.keys(body).join(', ')
          const vals = Object.values(body).map((v: any) => typeof v === 'string' ? `'${v.replace(/'/g, "''")}'` : v).join(', ')
          await db(env).execute(`INSERT INTO ${table} (${keys}) VALUES (${vals})`)
          return json({ ok: true })
        }
        if (method === 'PATCH' && body && body.id) {
          const set = Object.entries(body).filter(([k]) => k !== 'id').map(([k, v]) => `${k} = ${typeof v === 'string' ? `'${String(v).replace(/'/g, "''")}'` : v}`).join(', ')
          await db(env).execute(`UPDATE ${table} SET ${set} WHERE id = '${body.id.replace(/'/g, "''")}'`)
          return json({ ok: true })
        }
        if (method === 'DELETE' && body && body.id) {
          await db(env).execute(`DELETE FROM ${table} WHERE real_id = ?`, [body.id]).catch(() =>
            db(env).execute(`DELETE FROM ${table} WHERE id = ?`, [body.id]))
          return Response.ok
        }
      } catch {}
      return json({ ok: true })
    }

    const handlers: Record<string, (req: Request, env: Env) => Promise<Response>> = {
      '/api/reports': handleReports,
      '/api/search': handleSearch,
      '/api/analytics': handleAnalytics,
      '/api/command-center': handleCommandCenter,
      '/api/observability': handleObservability,
      '/api/scheduling/insights': handleScheduling,
    }
    if (handlers[path] && method === 'GET') return handlers[path](request, env)

    return json({ error: 'Not found' }, { status: 404 })
  },
}

async function getAuthUser(request: Request, env: Env): Promise<UserSession | null> {
  const auth = request.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) return null
  const token = auth.slice(7)
  const result = await db(env).execute(
    `SELECT u.id, u.name, u.email, u.specialty, u.department, u.phone, ur.role_id FROM auth_tokens t JOIN users u ON u.id = t.user_id JOIN user_roles ur ON ur.user_id = u.id WHERE t.token = ?`,
    [token],
  )
  if (result.rows.length === 0) return null
  const row = result.rows[0] as any
  return { id: row.id, name: row.name, email: row.email, role: row.role_id, specialty: row.specialty, department: row.department, phone: row.phone }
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

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${randomBytes(3).toString('hex')}`
}
async function ensureTables(env: Env) {
  await db(env).execute("CREATE TABLE IF NOT EXISTS auth_tokens (token TEXT PRIMARY KEY, user_id TEXT NOT NULL, created_at TEXT)")
  for (const col of ['password_hash', 'department', 'specialty', 'phone', 'license_number']) {
    await db(env).execute(`ALTER TABLE users ADD COLUMN ${col} TEXT`).catch(() => {})
  }
}

async function handleRegister(request: Request, env: Env): Promise<Response> {
  try {
    await ensureTables(env)
    const body = await request.json()
    const { name, email, password, role } = body
    if (!name || !email || !password) return json({ error: 'name, email, password required' }, { status: 400 })
    const existing = await db(env).execute('SELECT id FROM users WHERE email = ?', [email])
    if (existing.rows.length > 0) return json({ error: 'Email already registered' }, { status: 409 })
    const id = generateId('U')
    const pwHash = hashPassword(password)
    await db(env).execute('INSERT INTO users (id, name, email, password_hash, department, specialty, phone, license_number) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [id, name, email, pwHash, body.department || null, body.specialty || null, body.phone || null, body.license_number || null])
    await db(env).execute('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)', [id, role || 'nurse'])
    await db(env).execute("INSERT INTO rbac_user_permissions (user_id, permission) VALUES (?, 'patients:view'), (?, 'appointments:view'), (?, 'emr:view'), (?, 'lab:view'), (?, 'radiology:view'), (?, 'documents:view')", [id, id, id, id, id, id])
    const token = randomBytes(48).toString('hex')
    await db(env).execute("INSERT INTO auth_tokens (token, user_id, created_at) VALUES (?, ?, datetime('now'))", [token, id])
    const response = json({ id, token, user: { id, name, email, role: role || 'nurse', department: body.department, specialty: body.specialty, phone: body.phone } }, { status: 201 })
    response.headers.set('Set-Cookie', `medicore_token=${token}; Path=/; SameSite=Lax; Max-Age=604800`)
    return response
  } catch (e: any) {
    return json({ error: e.message }, { status: 500 })
  }
}

async function handleLogin(request: Request, env: Env): Promise<Response> {
  try {
    await ensureTables(env)
    const body = await request.json()
    const result = await db(env).execute('SELECT id, name, email, password_hash, specialty, department, phone FROM users WHERE email = ?', [body.email])
    if (result.rows.length === 0) return json({ error: 'Invalid email or password' }, { status: 401 })
    const user = result.rows[0] as any
    if (!verifyPassword(body.password, user.password_hash)) return json({ error: 'Invalid email or password' }, { status: 401 })
    const roleResult = await db(env).execute('SELECT role_id FROM user_roles WHERE user_id = ?', [user.id])
    const role = (roleResult.rows[0] as any)?.role_id ?? 'doctor'
    const token = randomBytes(48).toString('hex')
    await db(env).execute("INSERT INTO auth_tokens (token, user_id, created_at) VALUES (?, ?, datetime('now'))", [token, user.id])
    const response = json({ token, user: { id: user.id, name: user.name, email: user.email, role, specialty: user.specialty, department: user.department, phone: user.phone } })
    response.headers.set('Set-Cookie', `medicore_token=${token}; Path=/; SameSite=Lax; Max-Age=604800`)
    return response
  } catch (e: any) {
    return json({ error: e.message }, { status: 500 })
  }
}

async function handleMe(request: Request, env: Env): Promise<Response> {
  const user = await getAuthUser(request, env)
  if (!user) return json({ error: 'Not authenticated' }, { status: 401 })
  return json(user)
}

async function handleLogout(request: Request, env: Env): Promise<Response> {
  const auth = request.headers.get('authorization')
  if (auth?.startsWith('Bearer ')) {
    await db(env).execute('DELETE FROM auth_tokens WHERE token = ?', [auth.slice(7)])
  }
  const response = json({ ok: true })
  response.headers.set('Set-Cookie', 'medicore_token=; Path=/; SameSite=Lax; Max-Age=0')
  return response
}

async function handleReports(request: Request, env: Env): Promise<Response> {
  const entity = new URL(request.url).searchParams.get('entity') || 'audit'
  const table = entity === 'audit' ? 'audit_logs' : entity === 'patients' ? 'patients' : 'appointments'
  const result = await db(env).execute(`SELECT * FROM ${table} ORDER BY id`)
  return json({ rows: result.rows })
}

async function handleSearch(request: Request, env: Env): Promise<Response> {
  const q = new URL(request.url).searchParams.get('q') || ''
  const [patients, appointments, docs] = await db(env).execute(
    `SELECT id, name, 'patient' as type FROM patients WHERE name LIKE '%' || ? || '%' LIMIT 10`, [q]).then(x => x.rows)
  return json({ results: patients })
}

async function handleAnalytics(request: Request, env: Env): Promise<Response> {
  const [p, a] = await Promise.all([db(env).execute('SELECT COUNT(*) as cnt FROM patients'), db(env).execute('SELECT COUNT(*) as cnt FROM appointments')])
  return json({ totalPatients: p.rows[0].cnt, totalAppointments: a.rows[0].cnt })
}

async function handleCommandCenter(request: Request, env: Env): Promise<Response> {
  const [p, a, d] = await Promise.all([
    db(env).execute('SELECT COUNT(*) as cnt FROM patients'),
    db(env).execute("SELECT COUNT(*) as cnt FROM appointments WHERE status = 'In Progress'"),
    db(env).execute('SELECT COUNT(*) as cnt FROM doctors')])
  return json({ patients: p.rows[0].cnt, activeAppointments: a.rows[0].cnt, doctors: d.rows[0].cnt })
}

async function handleObservability(request: Request, env: Env): Promise<Response> {
  const [p, a] = await Promise.all([db(env).execute('SELECT COUNT(*) as cnt FROM patients'), db(env).execute('SELECT COUNT(*) as cnt FROM appointments')])
  return json({ patients: p.rows[0].cnt, appointments: a.rows[0].cnt })
}

async function handleScheduling(request: Request, env: Env): Promise<Response> {
  const result = await db(env).execute("SELECT COUNT(*) as cnt FROM appointments WHERE status = 'Confirmed'")
  return json({ upcoming: result.rows[0].cnt })
}
