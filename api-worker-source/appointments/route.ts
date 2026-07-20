import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'
import { publish } from '@/lib/event-bus'
import { getAuthUser, shouldScopeData } from '@/lib/auth-utils'

export async function GET(request: Request) {
  const user = await getAuthUser(request)
  if (shouldScopeData(user)) {
    const result = await db.execute('SELECT * FROM appointments WHERE doctor = ? ORDER BY id', [user!.name])
    return NextResponse.json(result.rows)
  }
  const result = await db.execute('SELECT * FROM appointments ORDER BY id')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM appointments WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'appointment', entity_id: id })
  publish('appointments', 'appointment_deleted', { id })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { patient, doctor, time, duration, type, status, room } = body
  const id = `A-${String(Math.floor(Math.random() * 9000) + 1000)}`
  await db.execute(
    `INSERT INTO appointments (id,patient,doctor,time,duration,type,status,room) VALUES (?,?,?,?,?,?,?,?)`,
    [id, patient, doctor, time, duration ?? 30, type, status ?? 'Confirmed', room ?? 'TBD'],
  )
  writeAuditLog({ action: 'create', entity_type: 'appointment', entity_id: id, after_data: body })
  publish('appointments', 'appointment_created', { id, ...body })
  return NextResponse.json({ id })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  const [before] = (await db.execute('SELECT * FROM appointments WHERE id = ?', [id])).rows
  await db.execute(`UPDATE appointments SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'appointment', entity_id: id, before_data: before, after_data: fields })
  publish('appointments', 'appointment_updated', { id, ...fields })
  return NextResponse.json({ ok: true })
}
