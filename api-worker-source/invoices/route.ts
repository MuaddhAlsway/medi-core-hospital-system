import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'

export async function GET() {
  const result = await db.execute('SELECT * FROM invoices ORDER BY id')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM invoices WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'invoice', entity_id: id })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { patient, amount, paid, date, status, method } = body
  const id = `INV-${String(Math.floor(Math.random() * 90000) + 77000)}`
  await db.execute(
    `INSERT INTO invoices (id,patient,amount,paid,date,status,method) VALUES (?,?,?,?,?,?,?)`,
    [id, patient, amount, paid ?? 0, date ?? new Date().toISOString().slice(0, 10), status ?? 'Pending', method ?? 'Insurance'],
  )
  writeAuditLog({ action: 'create', entity_type: 'invoice', entity_id: id, after_data: body })
  return NextResponse.json({ id })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  const [before] = (await db.execute('SELECT * FROM invoices WHERE id = ?', [id])).rows
  await db.execute(`UPDATE invoices SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'invoice', entity_id: id, before_data: before, after_data: fields })
  return NextResponse.json({ ok: true })
}
