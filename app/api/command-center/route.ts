import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  const [
    patientsR, doctorsR, appointmentsR, medicinesR,
    labR, radiologyR, invoicesR, claimsR,
    wardsR, bedsR, staffR,
  ] = await Promise.all([
    db.execute('SELECT * FROM patients'),
    db.execute('SELECT * FROM doctors'),
    db.execute('SELECT * FROM appointments'),
    db.execute('SELECT * FROM medicines'),
    db.execute('SELECT * FROM lab_tests'),
    db.execute('SELECT * FROM radiology_studies'),
    db.execute('SELECT * FROM invoices'),
    db.execute('SELECT * FROM claims'),
    db.execute('SELECT * FROM wards'),
    db.execute('SELECT * FROM icu_beds'),
    db.execute('SELECT * FROM staff'),
  ])

  const patients = patientsR.rows as any[]
  const doctors = doctorsR.rows as any[]
  const appointments = appointmentsR.rows as any[]
  const medicines = medicinesR.rows as any[]
  const labTests = labR.rows as any[]
  const radiologyStudies = radiologyR.rows as any[]
  const invoices = invoicesR.rows as any[]
  const claims = claimsR.rows as any[]
  const wards = wardsR.rows as any[]
  const beds = bedsR.rows as any[]
  const staff = staffR.rows as any[]

  const totalBeds = wards.reduce((s: number, w: any) => s + w.total, 0)
  const occupiedBeds = wards.reduce((s: number, w: any) => s + w.occupied, 0)

  const kpis = {
    patients: { total: patients.length, critical: patients.filter((p) => p.status === 'Critical').length, admitted: patients.filter((p) => p.status === 'Admitted').length, discharged: patients.filter((p) => p.status === 'Discharged').length, outpatient: patients.filter((p) => p.status === 'Outpatient').length },
    doctors: { total: doctors.length, available: doctors.filter((d) => d.status === 'Available').length, onRounds: doctors.filter((d) => d.status === 'On Rounds').length, inSurgery: doctors.filter((d) => d.status === 'In Surgery').length },
    appointments: { total: appointments.length, completed: appointments.filter((a) => a.status === 'Completed').length, inProgress: appointments.filter((a) => a.status === 'In Progress').length, confirmed: appointments.filter((a) => a.status === 'Confirmed').length, checkedIn: appointments.filter((a) => a.status === 'Checked In').length, cancelled: appointments.filter((a) => a.status === 'Cancelled').length },
    pharmacy: { total: medicines.length, lowStock: medicines.filter((m) => m.status === 'Low Stock' || m.status === 'Out of Stock').length, outOfStock: medicines.filter((m) => m.status === 'Out of Stock').length, expiring: medicines.filter((m) => m.status === 'Expiring Soon').length },
    lab: { total: labTests.length, pending: labTests.filter((l) => l.status === 'Pending').length, processing: labTests.filter((l) => l.status === 'Processing').length, completed: labTests.filter((l) => l.status === 'Completed').length, stat: labTests.filter((l) => l.priority === 'STAT').length },
    radiology: { total: radiologyStudies.length, scheduled: radiologyStudies.filter((r) => r.status === 'Scheduled').length, reported: radiologyStudies.filter((r) => r.status === 'Reported' || r.status === 'Reviewed').length },
    billing: { total: invoices.length, paid: invoices.filter((i) => i.status === 'Paid').length, overdue: invoices.filter((i) => i.status === 'Overdue').length, pending: invoices.filter((i) => i.status === 'Pending').length, totalBilled: invoices.reduce((s: number, i: any) => s + i.amount, 0), totalPaid: invoices.reduce((s: number, i: any) => s + i.paid, 0) },
    claims: { total: claims.length, approved: claims.filter((c) => c.status === 'Approved').length, denied: claims.filter((c) => c.status === 'Denied').length, inReview: claims.filter((c) => c.status === 'In Review').length },
    beds: { total: totalBeds, occupied: occupiedBeds, available: totalBeds - occupiedBeds, occupancyPct: totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0, icuTotal: beds.length, icuCritical: beds.filter((b) => b.status === 'critical').length, icuAvailable: beds.filter((b) => b.status === 'available').length },
    staff: { total: staff.length, active: staff.filter((s) => s.status === 'Active').length, onLeave: staff.filter((s) => s.status === 'On Leave').length },
  }

  const alerts: Array<{ severity: string; title: string; detail: string }> = []
  const criticalPatients = patients.filter((p) => p.status === 'Critical')
  if (criticalPatients.length > 0) alerts.push({ severity: 'critical', title: 'Critical Patients', detail: `${criticalPatients.length} patients in critical condition: ${criticalPatients.map((p) => p.name).join(', ')}` })
  if (kpis.billing.overdue > 0) alerts.push({ severity: 'warning', title: 'Overdue Invoices', detail: `${kpis.billing.overdue} overdue invoices totaling $${invoices.filter((i: any) => i.status === 'Overdue').reduce((s: number, i: any) => s + (i.amount - i.paid), 0).toLocaleString()}` })
  if (kpis.pharmacy.outOfStock > 0) alerts.push({ severity: 'critical', title: 'Out of Stock Medications', detail: `${kpis.pharmacy.outOfStock} medications out of stock: ${medicines.filter((m: any) => m.status === 'Out of Stock').map((m: any) => m.name).join(', ')}` })
  if (kpis.pharmacy.lowStock > 0) alerts.push({ severity: 'warning', title: 'Low Stock', detail: `${kpis.pharmacy.lowStock} medications running low` })
  if (kpis.beds.occupancyPct > 85) alerts.push({ severity: 'warning', title: 'High Bed Occupancy', detail: `Bed occupancy at ${kpis.beds.occupancyPct}% (${kpis.beds.occupied}/${kpis.beds.total})` })
  if (kpis.beds.icuAvailable === 0) alerts.push({ severity: 'critical', title: 'ICU Full', detail: 'All ICU beds are occupied' })
  if (kpis.claims.denied > 0) alerts.push({ severity: 'warning', title: 'Denied Claims', detail: `${kpis.claims.denied} insurance claims denied` })

  const departmentStats = patients.reduce((acc: Record<string, number>, p: any) => {
    acc[p.department] = (acc[p.department] ?? 0) + 1; return acc
  }, {} as Record<string, number>)

  return NextResponse.json({
    kpis,
    alerts: alerts.slice(0, 8),
    departmentStats: Object.entries(departmentStats).map(([name, count]) => ({ name, count })),
    timestamp: new Date().toISOString(),
  })
}
