import { NextResponse } from 'next/server'
import { getAvailableSlots } from '@/lib/scheduling'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const slots = await getAvailableSlots({
    doctorId: searchParams.get('doctorId') ?? undefined,
    department: searchParams.get('department') ?? undefined,
    date: searchParams.get('date') ?? undefined,
  })
  return NextResponse.json(slots)
}
