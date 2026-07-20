import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'

export async function GET() {
  const result = await db.execute('SELECT * FROM wards ORDER BY id')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM wards WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'ward', entity_id: id })
  return NextResponse.json({ ok: true })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  if (set.length === 0) return NextResponse.json({ error: 'no fields' }, { status: 400 })
  const [before] = (await db.execute('SELECT * FROM wards WHERE id = ?', [id])).rows
  await db.execute(`UPDATE wards SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'ward', entity_id: id, before_data: before, after_data: fields })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { name, total, occupied, type } = body
  const id = `W-${name?.slice(0, 3).toUpperCase() ?? 'NEW'}`
  await db.execute(
    `INSERT INTO wards (id,name,total,occupied,type) VALUES (?,?,?,?,?)`,
    [id, name, total, occupied ?? 0, type ?? 'General'],
  )
  writeAuditLog({ action: 'create', entity_type: 'ward', entity_id: id, after_data: body })
  return NextResponse.json({ id })
}
