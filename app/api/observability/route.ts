import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { version } from '@/package.json'

export const dynamic = 'force-dynamic'

export async function GET() {
  const start = Date.now()

  let dbStatus = 'healthy'
  let dbLatency = 0
  try {
    const dbStart = Date.now()
    await db.execute('SELECT 1')
    dbLatency = Date.now() - dbStart
  } catch {
    dbStatus = 'unhealthy'
  }

  const cnt = (r: { rows: { cnt?: number }[] }) => Number(r.rows[0]?.cnt ?? 0)
  const [totalPatients, totalDoctors, totalAppointments, totalDocuments] = await Promise.all([
    db.execute('SELECT COUNT(*) as cnt FROM patients').then(cnt),
    db.execute('SELECT COUNT(*) as cnt FROM doctors').then(cnt),
    db.execute('SELECT COUNT(*) as cnt FROM appointments').then(cnt),
    db.execute('SELECT COUNT(*) as cnt FROM documents').then(cnt),
  ])

  const totalLatency = Date.now() - start

  return NextResponse.json({
    status: dbStatus === 'healthy' ? 'healthy' : 'degraded',
    version: version ?? '0.1.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      latency: `${dbLatency}ms`,
      type: 'Turso (libSQL)',
    },
    api: {
      latency: `${totalLatency}ms`,
      routes: [
        '/api/patients', '/api/doctors', '/api/appointments',
        '/api/medicines', '/api/lab-tests', '/api/radiology',
        '/api/invoices', '/api/claims', '/api/wards', '/api/icu-beds',
        '/api/staff', '/api/emr', '/api/documents', '/api/rbac',
        '/api/audit', '/api/notifications', '/api/search',
        '/api/copilot', '/api/command-center', '/api/analytics',
        '/api/scheduling/slots', '/api/scheduling/insights',
        '/api/portal', '/api/events', '/api/seed',
      ],
    },
    counts: {
      patients: totalPatients,
      doctors: totalDoctors,
      appointments: totalAppointments,
      documents: totalDocuments,
    },
  })
}
