import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'
import { publish } from '@/lib/event-bus'
import { getAuthUser, shouldScopeData } from '@/lib/auth-utils'

export async function GET(request: Request) {
  const user = await getAuthUser(request)
  let result
  if (shouldScopeData(user)) {
    result = await db.execute('SELECT * FROM patients WHERE physician = ? ORDER BY id', [user!.name])
  } else {
    result = await db.execute('SELECT * FROM patients ORDER BY id')
  }
  if (user) {
    writeAuditLog({ action: 'view_patient', entity_type: 'patient_list', entity_id: user.id })
  }
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM emr_timeline WHERE patient_id = ?', [id])
  await db.execute('DELETE FROM emr_medications WHERE patient_id = ?', [id])
  await db.execute('DELETE FROM emr_allergies WHERE patient_id = ?', [id])
  await db.execute('DELETE FROM vitals WHERE patient_id = ?', [id])
  await db.execute('DELETE FROM patients WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'patient', entity_id: id })
  publish('patients', 'patient_deleted', { id })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { name, age, gender, department, physician, status, blood_type, insurance, risk } = body
  const id = `P-${String(Math.floor(Math.random() * 90000) + 10000)}`
  const mrn = `MRN-${String(Math.floor(Math.random() * 900000) + 100000)}`
  const lastVisit = new Date().toISOString().slice(0, 10)
  await db.execute(
    `INSERT INTO patients (id,name,age,gender,mrn,department,physician,status,blood_type,insurance,last_visit,risk) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [id, name, age, gender, mrn, department, physician, status, blood_type, insurance, lastVisit, risk ?? 'Low'],
  )
  writeAuditLog({ action: 'create', entity_type: 'patient', entity_id: id, after_data: body })
  publish('patients', 'patient_created', { id, ...body })
  return NextResponse.json({ id, mrn })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k.replace(/([A-Z])/g, '_$1').toLowerCase()} = ?`)
  const vals = Object.values(fields)
  if (set.length === 0) return NextResponse.json({ error: 'no fields' }, { status: 400 })
  const [before] = (await db.execute('SELECT * FROM patients WHERE id = ?', [id])).rows
  await db.execute(`UPDATE patients SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'patient', entity_id: id, before_data: before, after_data: fields })
  publish('patients', 'patient_updated', { id, ...fields })
  return NextResponse.json({ ok: true })
}
