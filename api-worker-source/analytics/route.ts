import { NextResponse } from 'next/server'
import { getPredictiveAnalytics } from '@/lib/analytics'

export const dynamic = 'force-dynamic'

export async function GET() {
  const data = await getPredictiveAnalytics()
  return NextResponse.json(data)
}
