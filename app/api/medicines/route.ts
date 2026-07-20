import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { writeAuditLog } from '@/lib/audit'

export async function GET() {
  const result = await db.execute('SELECT * FROM medicines ORDER BY id')
  return NextResponse.json(result.rows)
}

export async function DELETE(request: Request) {
  const { id } = await request.json()
  await db.execute('DELETE FROM medicines WHERE id = ?', [id])
  writeAuditLog({ action: 'delete', entity_type: 'medicine', entity_id: id })
  return NextResponse.json({ ok: true })
}

export async function POST(request: Request) {
  const body = await request.json()
  const { name, category, stock, reorder, unit, expiry, price, status } = body
  const id = `M-${String(Math.floor(Math.random() * 90) + 10).padStart(2, '0')}`
  await db.execute(
    `INSERT INTO medicines (id,name,category,stock,reorder,unit,expiry,price,status) VALUES (?,?,?,?,?,?,?,?,?)`,
    [id, name, category, stock ?? 0, reorder ?? 100, unit ?? 'units', expiry ?? '2027-12', price ?? 0, status ?? 'In Stock'],
  )
  writeAuditLog({ action: 'create', entity_type: 'medicine', entity_id: id, after_data: body })
  return NextResponse.json({ id })
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { id, ...fields } = body
  const set = Object.keys(fields).map((k) => `${k} = ?`)
  const vals = Object.values(fields)
  const [before] = (await db.execute('SELECT * FROM medicines WHERE id = ?', [id])).rows
  await db.execute(`UPDATE medicines SET ${set.join(', ')} WHERE id = ?`, [...vals, id])
  writeAuditLog({ action: 'update', entity_type: 'medicine', entity_id: id, before_data: before, after_data: fields })
  return NextResponse.json({ ok: true })
}
