import { NextResponse } from 'next/server'
import { exportAuditLogsCsv, searchAuditLogs } from '@/lib/audit'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const format = searchParams.get('format')

  const params = {
    user_id: searchParams.get('user_id') ?? undefined,
    action: searchParams.get('action') ?? undefined,
    entity_type: searchParams.get('entity_type') ?? undefined,
    entity_id: searchParams.get('entity_id') ?? undefined,
    from: searchParams.get('from') ?? undefined,
    to: searchParams.get('to') ?? undefined,
    offset: parseInt(searchParams.get('offset') ?? '0'),
    limit: parseInt(searchParams.get('limit') ?? '50'),
  }

  if (format === 'csv') {
    const csv = await exportAuditLogsCsv(params)
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="audit-log.csv"',
      },
    })
  }

  const result = await searchAuditLogs(params)
  return NextResponse.json(result)
}
