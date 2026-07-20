import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'

export async function GET() {
  const result = await db.execute('SELECT * FROM doctors ORDER BY id')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM doctors WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'doctor', entity_id: id })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { name, specialty, department, status, rating, patients, experience, shift } = body
  const id = `D-${String(Math.floor(Math.random() * 900) + 200)}`
  await db.execute(
    `INSERT INTO doctors (id,name,specialty,department,status,rating,patients,experience,shift) VALUES (?,?,?,?,?,?,?,?,?)`,
    [id, name, specialty, department, status ?? 'Available', rating ?? 0, patients ?? 0, experience ?? 0, shift ?? '08:00 – 16:00'],
  )
  writeAuditLog({ action: 'create', entity_type: 'doctor', entity_id: id, after_data: body })
  return NextResponse.json({ id })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  const [before] = (await db.execute('SELECT * FROM doctors WHERE id = ?', [id])).rows
  await db.execute(`UPDATE doctors SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'doctor', entity_id: id, before_data: before, after_data: fields })
  return NextResponse.json({ ok: true })
}
