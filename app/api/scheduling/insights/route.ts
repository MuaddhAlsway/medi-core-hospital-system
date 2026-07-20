import { NextResponse } from 'next/server'
import { getSchedulingInsights } from '@/lib/scheduling'

export async function GET() {
  const insights = await getSchedulingInsights()
  return NextResponse.json(insights)
}
