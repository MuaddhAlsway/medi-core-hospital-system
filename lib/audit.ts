import { db } from './db'

export type AuditAction =
  | 'login'
  | 'logout'
  | 'create'
  | 'update'
  | 'delete'
  | 'view_patient'
  | 'view_emr'
  | 'update_emr'
  | 'prescription_change'
  | 'billing_change'
  | 'claim_update'

export type AuditSeverity = 'info' | 'warning' | 'error' | 'critical'

export async function writeAuditLog(params: {
  user_id?: string | null
  action: AuditAction
  entity_type: string
  entity_id?: string | null
  before_data?: unknown | null
  after_data?: unknown | null
  ip_address?: string | null
  user_agent?: string | null
  severity?: AuditSeverity
}) {
  try {
    await db.execute(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, before_data, after_data, ip_address, user_agent, severity)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        params.user_id ?? null,
        params.action,
        params.entity_type,
        params.entity_id ?? null,
        params.before_data ? JSON.stringify(params.before_data) : null,
        params.after_data ? JSON.stringify(params.after_data) : null,
        params.ip_address ?? null,
        params.user_agent ?? null,
        params.severity ?? 'info',
      ],
    )
  } catch {
    // silently fail — audit should never break the main flow
  }
}

export async function searchAuditLogs(params: {
  user_id?: string
  action?: string
  entity_type?: string
  entity_id?: string
  from?: string
  to?: string
  offset?: number
  limit?: number
}) {
  const conditions: string[] = []
  const args: any[] = []
  if (params.user_id) { conditions.push('user_id = ?'); args.push(params.user_id) }
  if (params.action) { conditions.push('action = ?'); args.push(params.action) }
  if (params.entity_type) { conditions.push('entity_type = ?'); args.push(params.entity_type) }
  if (params.entity_id) { conditions.push('entity_id = ?'); args.push(params.entity_id) }
  if (params.from) { conditions.push('timestamp >= ?'); args.push(params.from) }
  if (params.to) { conditions.push('timestamp <= ?'); args.push(params.to) }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const offset = params.offset ?? 0
  const limit = params.limit ?? 50
  const rows = await db.execute(
    `SELECT * FROM audit_logs ${where} ORDER BY timestamp DESC LIMIT ? OFFSET ?`,
    [...args, limit, offset] as any,
  )
  const countResult = await db.execute(`SELECT COUNT(*) as cnt FROM audit_logs ${where}`, args as any)
  return {
    rows: rows.rows,
    total: (countResult.rows[0] as any).cnt as number,
    offset,
    limit,
  }
}

export async function exportAuditLogsCsv(params: {
  user_id?: string
  action?: string
  entity_type?: string
  from?: string
  to?: string
}): Promise<string> {
  const data = await searchAuditLogs({ ...params, limit: 100000 })
  const headers = ['id', 'user_id', 'action', 'entity_type', 'entity_id', 'before_data', 'after_data', 'ip_address', 'severity', 'timestamp']
  const rows = data.rows.map((r: any) =>
    headers.map((h) => {
      const v = r[h]
      if (v === null || v === undefined) return ''
      const s = String(v).replace(/"/g, '""')
      return `"${s}"`
    }).join(','),
  )
  return [headers.join(','), ...rows].join('\n')
}
