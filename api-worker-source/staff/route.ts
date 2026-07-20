import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'

export async function GET() {
  const result = await db.execute('SELECT * FROM staff ORDER BY id')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM staff WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'staff', entity_id: id })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { name, role, department, status, attendance, salary } = body
  const id = `S-${String(Math.floor(Math.random() * 900) + 400)}`
  await db.execute(
    `INSERT INTO staff (id,name,role,department,status,attendance,salary) VALUES (?,?,?,?,?,?,?)`,
    [id, name, role, department, status ?? 'Active', attendance ?? 100, salary ?? 50000],
  )
  writeAuditLog({ action: 'create', entity_type: 'staff', entity_id: id, after_data: body })
  return NextResponse.json({ id })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  const [before] = (await db.execute('SELECT * FROM staff WHERE id = ?', [id])).rows
  await db.execute(`UPDATE staff SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'staff', entity_id: id, before_data: before, after_data: fields })
  return NextResponse.json({ ok: true })
}
