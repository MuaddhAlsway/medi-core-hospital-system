import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'

export async function GET() {
  const result = await db.execute('SELECT * FROM claims ORDER BY id')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM claims WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'claim', entity_id: id })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { patient, payer, amount, submitted, status } = body
  const id = `CLM-${String(Math.floor(Math.random() * 90000) + 99000)}`
  await db.execute(
    `INSERT INTO claims (id,patient,payer,amount,submitted,status) VALUES (?,?,?,?,?,?)`,
    [id, patient, payer, amount, submitted ?? new Date().toISOString().slice(0, 10), status ?? 'Pending'],
  )
  writeAuditLog({ action: 'create', entity_type: 'claim', entity_id: id, after_data: body })
  return NextResponse.json({ id })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  const [before] = (await db.execute('SELECT * FROM claims WHERE id = ?', [id])).rows
  await db.execute(`UPDATE claims SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'claim', entity_id: id, before_data: before, after_data: fields })
  return NextResponse.json({ ok: true })
}
