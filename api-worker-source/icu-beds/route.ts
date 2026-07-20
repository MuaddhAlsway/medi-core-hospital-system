import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'
import { publish } from '@/lib/event-bus'

export async function GET() {
  const result = await db.execute('SELECT * FROM icu_beds ORDER BY bed')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { bed } = await request.json()
  await db.execute('DELETE FROM icu_beds WHERE bed = ?', [bed])
  writeAuditLog({ action: 'delete', entity_type: 'icu_bed', entity_id: bed })
  publish('beds', 'bed_updated', { bed, status: 'available' })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { bed, status, patient_name } = body
  await db.execute(
    `INSERT OR REPLACE INTO icu_beds (bed,status,patient_name) VALUES (?,?,?)`,
    [bed, status ?? 'available', patient_name ?? null],
  )
  writeAuditLog({ action: 'create', entity_type: 'icu_bed', entity_id: bed, after_data: body })
  publish('beds', 'bed_updated', body)
  return NextResponse.json({ ok: true })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { bed, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  const [before] = (await db.execute('SELECT * FROM icu_beds WHERE bed = ?', [bed])).rows
  await db.execute(`UPDATE icu_beds SET ${set.join(', ')} WHERE bed = ?`, [...vals, bed])
  writeAuditLog({ action: 'update', entity_type: 'icu_bed', entity_id: bed, before_data: before, after_data: fields })
  publish('beds', 'bed_updated', { bed, ...fields })
  return NextResponse.json({ ok: true })
}
