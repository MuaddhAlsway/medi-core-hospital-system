import { db } from './db'
import fs from 'node:fs'
import path from 'node:path'

const UPLOAD_DIR = path.join(process.cwd(), 'uploads')

export function ensureUploadDir() {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true })
}

export async function saveFile(buffer: Buffer, originalName: string, mimeType: string): Promise<{ id: string; storagePath: string }> {
  ensureUploadDir()
  const ext = path.extname(originalName)
  const id = `DOC-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const storageName = `${id}${ext}`
  const storagePath = path.join(UPLOAD_DIR, storageName)
  fs.writeFileSync(storagePath, buffer)
  return { id, storagePath }
}

export function deleteFile(storagePath: string) {
  try { if (fs.existsSync(storagePath)) fs.unlinkSync(storagePath) } catch { /* ignore */ }
}

export async function createDocument(params: {
  name: string
  originalName: string
  mimeType: string
  sizeBytes: number
  storagePath: string
  patientId?: string | null
  category?: string
  uploadedBy?: string | null
}) {
  const id = params.name.replace(/\.[^.]+$/, '')
  await db.execute(
    `INSERT INTO documents (id, name, original_name, mime_type, size_bytes, storage_path, patient_id, category, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, params.name, params.originalName, params.mimeType, params.sizeBytes, params.storagePath, params.patientId ?? null, params.category ?? 'general', params.uploadedBy ?? null],
  )
  return id
}

export async function getDocuments(params: {
  patientId?: string
  category?: string
  offset?: number
  limit?: number
}) {
  const conditions: string[] = []
  const args: any[] = []
  if (params.patientId) { conditions.push('patient_id = ?'); args.push(params.patientId) }
  if (params.category) { conditions.push('category = ?'); args.push(params.category) }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''
  const offset = params.offset ?? 0
  const limit = params.limit ?? 50
  const rows = await db.execute(
    `SELECT * FROM documents ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...args, limit, offset] as any,
  )
  const countResult = await db.execute(`SELECT COUNT(*) as cnt FROM documents ${where}`, args as any)
  const totalSize = await db.execute(`SELECT COALESCE(SUM(size_bytes), 0) as total FROM documents ${where}`, args as any)
  return {
    rows: rows.rows,
    total: (countResult.rows[0] as any).cnt as number,
    totalSizeBytes: (totalSize.rows[0] as any).total as number,
    offset,
    limit,
  }
}

export async function deleteDocument(id: string): Promise<boolean> {
  const result = await db.execute('SELECT storage_path FROM documents WHERE id = ?', [id])
  const doc = result.rows[0] as any
  if (!doc) return false
  deleteFile(doc.storage_path)
  await db.execute('DELETE FROM documents WHERE id = ?', [id])
  return true
}
