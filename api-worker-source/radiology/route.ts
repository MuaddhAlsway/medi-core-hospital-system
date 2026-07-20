import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'
import { getAuthUser, shouldScopeData } from '@/lib/auth-utils'

export async function GET(request: Request) {
  const user = await getAuthUser(request)
  if (shouldScopeData(user)) {
    const result = await db.execute(
      `SELECT r.* FROM radiology_studies r JOIN patients p ON r.patient = p.name WHERE p.physician = ? ORDER BY r.id`,
      [user!.name],
    )
    return NextResponse.json(result.rows)
  }
  const result = await db.execute('SELECT * FROM radiology_studies ORDER BY id')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM radiology_studies WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'radiology_study', entity_id: id })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { patient, modality, body_part, status, radiologist, date } = body
  const id = `R-${String(Math.floor(Math.random() * 9000) + 3000)}`
  await db.execute(
    `INSERT INTO radiology_studies (id,patient,modality,body_part,status,radiologist,date) VALUES (?,?,?,?,?,?,?)`,
    [id, patient, modality, body_part, status ?? 'Scheduled', radiologist, date ?? new Date().toISOString().slice(0, 10)],
  )
  writeAuditLog({ action: 'create', entity_type: 'radiology_study', entity_id: id, after_data: body })
  return NextResponse.json({ id })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  const [before] = (await db.execute('SELECT * FROM radiology_studies WHERE id = ?', [id])).rows
  await db.execute(`UPDATE radiology_studies SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'radiology_study', entity_id: id, before_data: before, after_data: fields })
  return NextResponse.json({ ok: true })
}
