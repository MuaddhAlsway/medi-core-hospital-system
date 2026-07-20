import { db } from './db'

export async function getPortalData(patientId: string) {
  const [patientR, appointmentsR, documentsR, invoicesR] = await Promise.all([
    db.execute('SELECT * FROM patients WHERE id = ?', [patientId]),
    db.execute("SELECT * FROM appointments WHERE patient = (SELECT name FROM patients WHERE id = ?) ORDER BY time", [patientId]),
    db.execute('SELECT * FROM documents WHERE patient_id = ? ORDER BY created_at DESC', [patientId]),
    db.execute('SELECT * FROM invoices WHERE patient = (SELECT name FROM patients WHERE id = ?) ORDER BY date DESC', [patientId]),
  ])
  return {
    patient: (patientR.rows as any[])[0] ?? null,
    appointments: appointmentsR.rows as any[],
    documents: documentsR.rows as any[],
    invoices: invoicesR.rows as any[],
  }
}
