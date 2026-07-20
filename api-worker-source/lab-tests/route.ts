import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'
import { getAuthUser, shouldScopeData } from '@/lib/auth-utils'

export async function GET(request: Request) {
  const user = await getAuthUser(request)
  if (shouldScopeData(user)) {
    const result = await db.execute(
      `SELECT l.* FROM lab_tests l JOIN patients p ON l.patient = p.name WHERE p.physician = ? ORDER BY l.id`,
      [user!.name],
    )
    return NextResponse.json(result.rows)
  }
  const result = await db.execute('SELECT * FROM lab_tests ORDER BY id')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM lab_tests WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'lab_test', entity_id: id })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { patient, test, ordered, priority, status, sample } = body
  const id = `L-${String(Math.floor(Math.random() * 9000) + 9000)}`
  await db.execute(
    `INSERT INTO lab_tests (id,patient,test,ordered,priority,status,sample) VALUES (?,?,?,?,?,?,?)`,
    [id, patient, test, ordered ?? new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }), priority ?? 'Routine', status ?? 'Pending', sample ?? 'Blood'],
  )
  writeAuditLog({ action: 'create', entity_type: 'lab_test', entity_id: id, after_data: body })
  return NextResponse.json({ id })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  const [before] = (await db.execute('SELECT * FROM lab_tests WHERE id = ?', [id])).rows
  await db.execute(`UPDATE lab_tests SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'lab_test', entity_id: id, before_data: before, after_data: fields })
  return NextResponse.json({ ok: true })
}
