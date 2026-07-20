import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

type SearchResult = {
  type: 'patient' | 'doctor' | 'appointment' | 'medicine' | 'document' | 'staff'
  id: string
  title: string
  subtitle: string
  href: string
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get('q') ?? ''
  if (!q || q.length < 2) return NextResponse.json([])

  const like = `%${q}%`
  const results: SearchResult[] = []

  const [patients, doctors, appointments, medicines, documents, staffMembers] = await Promise.all([
    db.execute('SELECT id, name, mrn, department FROM patients WHERE name LIKE ? OR mrn LIKE ? OR department LIKE ? LIMIT 5', [like, like, like]),
    db.execute('SELECT id, name, specialty, department FROM doctors WHERE name LIKE ? OR specialty LIKE ? OR department LIKE ? LIMIT 5', [like, like, like]),
    db.execute('SELECT id, patient, doctor, type, status FROM appointments WHERE patient LIKE ? OR doctor LIKE ? OR type LIKE ? LIMIT 5', [like, like, like]),
    db.execute('SELECT id, name, category FROM medicines WHERE name LIKE ? OR category LIKE ? LIMIT 5', [like, like]),
    db.execute('SELECT id, original_name, category FROM documents WHERE original_name LIKE ? OR category LIKE ? LIMIT 5', [like, like]),
    db.execute('SELECT id, name, role, department FROM staff WHERE name LIKE ? OR role LIKE ? OR department LIKE ? LIMIT 5', [like, like, like]),
  ])

  for (const p of patients.rows as any[]) {
    results.push({ type: 'patient', id: p.id, title: p.name, subtitle: `${p.mrn} · ${p.department}`, href: `/patients/${p.id}` })
  }
  for (const d of doctors.rows as any[]) {
    results.push({ type: 'doctor', id: d.id, title: d.name, subtitle: `${d.specialty} · ${d.department}`, href: `/doctors` })
  }
  for (const a of appointments.rows as any[]) {
    results.push({ type: 'appointment', id: a.id, title: a.patient, subtitle: `${a.type} · ${a.status}`, href: `/appointments` })
  }
  for (const m of medicines.rows as any[]) {
    results.push({ type: 'medicine', id: m.id, title: m.name, subtitle: m.category, href: `/pharmacy` })
  }
  for (const doc of documents.rows as any[]) {
    results.push({ type: 'document', id: doc.id, title: doc.original_name, subtitle: doc.category, href: `/documents` })
  }
  for (const s of staffMembers.rows as any[]) {
    results.push({ type: 'staff', id: s.id, title: s.name, subtitle: `${s.role} · ${s.department}`, href: `/staff` })
  }

  return NextResponse.json(results.slice(0, 20))
}
