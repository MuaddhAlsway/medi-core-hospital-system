import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { success, error } from '@/lib/api-response'

export const dynamic = 'force-dynamic'

export async function GET() {
  const start = Date.now()
  try {
    await db.execute('SELECT 1')
    const latency = Date.now() - start
    return NextResponse.json({
      status: 'healthy',
      database: 'connected',
      latency: `${latency}ms`,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    })
  } catch (e: any) {
    return NextResponse.json({
      status: 'unhealthy',
      database: 'disconnected',
      error: e.message,
      timestamp: new Date().toISOString(),
    }, { status: 503 })
  }
}
