import { NextResponse } from 'next/server'
import { getPortalData } from '@/lib/patient-portal'

export async function GET(request: Request) {
  const patientId = new URL(request.url).searchParams.get('patientId')
  if (!patientId) return NextResponse.json({ error: 'patientId required' }, { status: 400 })
  const data = await getPortalData(patientId)
  if (!data.patient) return NextResponse.json({ error: 'patient not found' }, { status: 404 })
  return NextResponse.json(data)
}
