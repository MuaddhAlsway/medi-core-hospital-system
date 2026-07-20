import { NextResponse } from 'next/server'
import { writeAuditLog } from '@/lib/audit'
import { publish } from '@/lib/event-bus'
import { createDocument, deleteDocument, getDocuments, saveFile } from '@/lib/documents'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const result = await getDocuments({
    patientId: searchParams.get('patientId') ?? undefined,
    category: searchParams.get('category') ?? undefined,
    offset: parseInt(searchParams.get('offset') ?? '0'),
    limit: parseInt(searchParams.get('limit') ?? '50'),
  })
  return NextResponse.json(result)
}

export async function POST(request: Request) {
  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'invalid form data' }, { status: 400 })
  }
  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'file required' }, { status: 400 })

  const buffer = Buffer.from(await file.arrayBuffer())
  const { id, storagePath } = await saveFile(buffer, file.name, file.type)

  await createDocument({
    name: id,
    originalName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    storagePath,
    patientId: formData.get('patientId') as string | null,
    category: (formData.get('category') as string) ?? 'general',
    uploadedBy: formData.get('uploadedBy') as string | null,
  })

  writeAuditLog({ action: 'create', entity_type: 'document', entity_id: id, after_data: { name: file.name, size: file.size } })
  publish('documents', 'document_uploaded', { id, name: file.name })
  return NextResponse.json({ id, name: file.name }, { status: 201 })
}

export async function DELETE(request: Request) {
  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid JSON' }, { status: 400 })
  }
  const { id } = body
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
  const existing = await deleteDocument(id)
  if (!existing) return NextResponse.json({ error: 'not found' }, { status: 404 })
  writeAuditLog({ action: 'delete', entity_type: 'document', entity_id: id })
  publish('documents', 'document_deleted', { id })
  return NextResponse.json({ ok: true })
}
