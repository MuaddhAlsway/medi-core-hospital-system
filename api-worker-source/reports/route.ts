import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { exportAuditLogsCsv } from '@/lib/audit'

async function queryAsCsv(sql: string): Promise<string> {
  const result = await db.execute(sql)
  const rows = result.rows
  if (rows.length === 0) return ''
  const headers = Object.keys(rows[0] as Record<string, unknown>)
  const csv = rows.map((r: any) =>
    headers.map((h) => {
      const v = r[h]
      if (v === null || v === undefined) return ''
      return `"${String(v).replace(/"/g, '""')}"`
    }).join(','),
  )
  return [headers.join(','), ...csv].join('\n')
}

async function queryAsJson(sql: string) {
  const result = await db.execute(sql)
  return result.rows
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') ?? 'json'
  const entity = searchParams.get('entity') ?? 'audit'

  try {
    if (entity === 'audit') {
      if (type === 'csv') {
        const csv = await exportAuditLogsCsv({})
        return new NextResponse(csv, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="audit-log-${new Date().toISOString().split('T')[0]}.csv"`,
          },
        })
      }
      const { searchAuditLogs } = await import('@/lib/audit')
      const data = await searchAuditLogs({ limit: 10000 })
      return NextResponse.json(data.rows)
    }

    if (entity === 'patients') {
      const sql = 'SELECT id, name, date_of_birth, gender, phone, email, status, risk, created_at FROM patients ORDER BY created_at DESC'
      if (type === 'csv') {
        const csv = await queryAsCsv(sql)
        return new NextResponse(csv, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="patients-${new Date().toISOString().split('T')[0]}.csv"`,
          },
        })
      }
      const data = await queryAsJson(sql)
      return NextResponse.json(data)
    }

    if (entity === 'appointments') {
      const sql = 'SELECT id, patient_id, doctor_id, date, time, type, status, room, notes FROM appointments ORDER BY date DESC, time DESC'
      if (type === 'csv') {
        const csv = await queryAsCsv(sql)
        return new NextResponse(csv, {
          headers: {
            'Content-Type': 'text/csv',
            'Content-Disposition': `attachment; filename="appointments-${new Date().toISOString().split('T')[0]}.csv"`,
          },
        })
      }
      const data = await queryAsJson(sql)
      return NextResponse.json(data)
    }

    return NextResponse.json({ error: `Unknown entity: ${entity}` }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
