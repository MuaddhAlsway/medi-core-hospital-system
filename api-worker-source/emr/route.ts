import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'
import { getAuthUser, shouldScopeData } from '@/lib/auth-utils'

export async function GET(request: Request) {
  const user = await getAuthUser(request)
  if (shouldScopeData(user)) {
    const patientIds = (await db.execute('SELECT id FROM patients WHERE physician = ?', [user!.name])).rows.map((r: any) => r.id)
    if (patientIds.length === 0) {
      return NextResponse.json({ timeline: [], medications: [], allergies: [], vitals: [] })
    }
    const placeholders = patientIds.map(() => '?').join(',')
    const [timeline, medications, allergies, vitals] = await Promise.all([
      db.execute(`SELECT * FROM emr_timeline WHERE patient_id IN (${placeholders}) ORDER BY date DESC`, patientIds),
      db.execute(`SELECT * FROM emr_medications WHERE patient_id IN (${placeholders}) ORDER BY id`, patientIds),
      db.execute(`SELECT * FROM emr_allergies WHERE patient_id IN (${placeholders}) ORDER BY id`, patientIds),
      db.execute(`SELECT * FROM vitals WHERE patient_id IN (${placeholders}) ORDER BY id`, patientIds),
    ])
    return NextResponse.json({
      timeline: timeline.rows,
      medications: medications.rows,
      allergies: allergies.rows,
      vitals: vitals.rows,
    })
  }
  const [timeline, medications, allergies, vitals] = await Promise.all([
    db.execute('SELECT * FROM emr_timeline ORDER BY date DESC'),
    db.execute('SELECT * FROM emr_medications ORDER BY id'),
    db.execute('SELECT * FROM emr_allergies ORDER BY id'),
    db.execute('SELECT * FROM vitals ORDER BY id'),
  ])
  return NextResponse.json({
    timeline: timeline.rows,
    medications: medications.rows,
    allergies: allergies.rows,
    vitals: vitals.rows,
  })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { section } = body
  if (section === 'timeline') {
    const { date, title, type, detail, provider, patient_id } = body
    const result = await db.execute(
      'INSERT INTO emr_timeline (date,title,type,detail,provider,patient_id) VALUES (?,?,?,?,?,?) RETURNING id',
      [date, title, type, detail, provider, patient_id],
    )
    writeAuditLog({ action: 'update_emr', entity_type: 'emr_timeline', entity_id: patient_id, after_data: body })
    return NextResponse.json({ id: result.rows[0]!.id })
  }
  if (section === 'medication') {
    const { name, dose, started, status, patient_id } = body
    const result = await db.execute(
      'INSERT INTO emr_medications (name,dose,started,status,patient_id) VALUES (?,?,?,?,?) RETURNING id',
      [name, dose, started, status, patient_id],
    )
    writeAuditLog({ action: 'prescription_change', entity_type: 'emr_medication', entity_id: patient_id, after_data: body })
    return NextResponse.json({ id: result.rows[0]!.id })
  }
  if (section === 'allergy') {
    const { allergen, reaction, severity, patient_id } = body
    const result = await db.execute(
      'INSERT INTO emr_allergies (allergen,reaction,severity,patient_id) VALUES (?,?,?,?) RETURNING id',
      [allergen, reaction, severity, patient_id],
    )
    writeAuditLog({ action: 'update_emr', entity_type: 'emr_allergy', entity_id: patient_id, after_data: body })
    return NextResponse.json({ id: result.rows[0]!.id })
  }
  if (section === 'vital') {
    const { label, value, unit, status, patient_id } = body
    const result = await db.execute(
      'INSERT INTO vitals (label,value,unit,status,patient_id) VALUES (?,?,?,?,?) RETURNING id',
      [label, value, unit, status, patient_id],
    )
    return NextResponse.json({ id: result.rows[0]!.id })
  }
  return NextResponse.json({ error: 'unknown section' }, { status: 400 })
}

export async function DELETE(request: Request) {
  const body = await request.json()
  const { section, id } = body
  const table: Record<string, string> = {
    timeline: 'emr_timeline',
    medication: 'emr_medications',
    allergy: 'emr_allergies',
    vital: 'vitals',
  }
  const tbl = table[section]
  if (!tbl) return NextResponse.json({ error: 'unknown section' }, { status: 400 })
  await db.execute(`DELETE FROM ${tbl} WHERE id = ?`, [id])
  writeAuditLog({ action: 'delete', entity_type: tbl, entity_id: id })
  return NextResponse.json({ ok: true })
}
