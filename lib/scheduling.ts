import { db } from './db'

export async function getAvailableSlots(params: {
  doctorId?: string
  department?: string
  date?: string
}) {
  const date = params.date ?? new Date().toISOString().slice(0, 10)

  const doctors = await db.execute(
    `SELECT * FROM doctors WHERE 1=1${params.doctorId ? ' AND id = ?' : ''}${params.department ? ' AND department = ?' : ''} AND status != 'Off Duty'`,
    params.doctorId && params.department ? [params.doctorId, params.department]
    : params.doctorId ? [params.doctorId]
    : params.department ? [params.department]
    : [],
  )

  const slots: Array<{ doctor: string; doctorId: string; time: string; duration: number; room: string }> = []

  for (const doc of doctors.rows as any[]) {
    const shiftMatch = doc.shift?.match(/(\d{2}:\d{2})\s*–\s*(\d{2}:\d{2})/)
    if (!shiftMatch) continue
    const [, start, end] = shiftMatch
    const [sh, sm] = start.split(':').map(Number)
    const [eh, em] = end.split(':').map(Number)
    const startMin = sh * 60 + sm
    const endMin = eh * 60 + em

    const existing = await db.execute(
      `SELECT time, duration FROM appointments WHERE doctor = ? AND status IN ('Confirmed','Checked In','In Progress')`,
      [doc.name],
    )
    const booked = new Set<number>()
    for (const a of existing.rows as any[]) {
      const [ah, am] = a.time.split(':').map(Number)
      const aStart = ah * 60 + am
      for (let m = aStart; m < aStart + a.duration; m++) booked.add(m)
    }

    for (let m = startMin; m + 30 <= endMin; m += 30) {
      let free = true
      for (let offset = 0; offset < 30; offset++) {
        if (booked.has(m + offset)) { free = false; break }
      }
      if (free) {
        const h = Math.floor(m / 60)
        const min = m % 60
        slots.push({
          doctor: doc.name,
          doctorId: doc.id,
          time: `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
          duration: 30,
          room: `${doc.department.slice(0, 2).toUpperCase()}-${String(Math.floor(Math.random() * 200) + 100)}`,
        })
      }
    }
  }

  return slots
}

export async function getSchedulingInsights() {
  const [patientsR, doctorsR, appointmentsR] = await Promise.all([
    db.execute('SELECT COUNT(*) as cnt FROM patients'),
    db.execute('SELECT status, COUNT(*) as cnt FROM doctors GROUP BY status'),
    db.execute('SELECT status, COUNT(*) as cnt FROM appointments GROUP BY status'),
  ])
  const totalPatients = (patientsR.rows[0] as any).cnt
  const docStatuses = Object.fromEntries((doctorsR.rows as any[]).map((r: any) => [r.status, r.cnt]))
  const apptStatuses = Object.fromEntries((appointmentsR.rows as any[]).map((r: any) => [r.status, r.cnt]))

  return {
    totalPatients,
    availableDoctors: docStatuses['Available'] ?? 0,
    totalAppointments: Object.values(apptStatuses as Record<string, number>).reduce((a, b) => a + b, 0),
    completionRate: apptStatuses['Completed'] ? Math.round((apptStatuses['Completed'] / Object.values(apptStatuses as Record<string, number>).reduce((a, b) => a + b, 0)) * 100) : 0,
    cancellationRate: apptStatuses['Cancelled'] ? Math.round((apptStatuses['Cancelled'] / Object.values(apptStatuses as Record<string, number>).reduce((a, b) => a + b, 0)) * 100) : 0,
  }
}
