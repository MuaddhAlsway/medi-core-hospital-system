import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import fs from 'node:fs'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const result = await db.execute('SELECT * FROM documents WHERE id = ?', [id])
  const doc = result.rows[0] as any
  if (!doc) return NextResponse.json({ error: 'not found' }, { status: 404 })
  if (!fs.existsSync(doc.storage_path)) return NextResponse.json({ error: 'file not found on disk' }, { status: 404 })
  const buffer = fs.readFileSync(doc.storage_path)
  return new NextResponse(buffer, {
    headers: {
      'Content-Type': doc.mime_type,
      'Content-Disposition': `attachment; filename="${doc.original_name}"`,
      'Content-Length': String(doc.size_bytes),
    },
  })
}
