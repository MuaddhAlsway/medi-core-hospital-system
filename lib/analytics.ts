import { db } from './db'

export async function getPredictiveAnalytics() {
  const [patientsR, invoicesR, appointmentsR, labR] = await Promise.all([
    db.execute('SELECT status, risk, age, department FROM patients'),
    db.execute('SELECT status, amount, paid FROM invoices'),
    db.execute('SELECT status FROM appointments'),
    db.execute('SELECT priority, status FROM lab_tests'),
  ])

  const patients = patientsR.rows as any[]
  const invoices = invoicesR.rows as any[]
  const appointments = appointmentsR.rows as any[]
  const labTests = labR.rows as any[]

  // Readmission risk scoring
  const riskScores = patients.map((p: any) => {
    let score = 0
    if (p.risk === 'High') score += 35
    if (p.risk === 'Moderate') score += 15
    if (p.status === 'Critical') score += 30
    if (p.status === 'Admitted') score += 10
    if (p.age > 65) score += 15
    if (p.age > 50) score += 8
    score = Math.min(score, 100)
    return { patient: p.name ?? p.id, department: p.department, score, level: score >= 60 ? 'High' : score >= 30 ? 'Medium' : 'Low' }
  })
  riskScores.sort((a: any, b: any) => b.score - a.score)

  // Department risk averages
  const deptRisk = patients.reduce((acc: Record<string, { total: number; count: number }>, p: any) => {
    if (!acc[p.department]) acc[p.department] = { total: 0, count: 0 }
    acc[p.department].total += p.risk === 'High' ? 3 : p.risk === 'Moderate' ? 2 : 1
    acc[p.department].count++
    return acc
  }, {})

  // Financial forecast
  const totalBilled = invoices.reduce((s: number, i: any) => s + i.amount, 0)
  const totalPaid = invoices.reduce((s: number, i: any) => s + i.paid, 0)
  const outstanding = totalBilled - totalPaid
  const collectionRate = totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0

  // Appointment trends
  const completed = appointments.filter((a: any) => a.status === 'Completed').length
  const cancelled = appointments.filter((a: any) => a.status === 'Cancelled').length
  const total = appointments.length
  const noShowRate = total > 0 ? Math.round((cancelled / total) * 100) : 0
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

  // Lab urgency
  const statCount = labTests.filter((l: any) => l.priority === 'STAT').length
  const urgentCount = labTests.filter((l: any) => l.priority === 'Urgent').length

  const highRiskCount = riskScores.filter((r: any) => r.level === 'High').length
  const medRiskCount = riskScores.filter((r: any) => r.level === 'Medium').length

  return {
    readmissionRisk: {
      highRisk: highRiskCount,
      mediumRisk: medRiskCount,
      lowRisk: patients.length - highRiskCount - medRiskCount,
      topRiskyPatients: riskScores.slice(0, 5),
    },
    departmentRiskAverages: Object.entries(deptRisk).map(([dept, data]: [string, any]) => ({
      department: dept,
      avgRiskScore: Math.round((data.total / data.count) * (100 / 3)),
      patientCount: data.count,
    })),
    financialForecast: {
      totalBilled,
      totalPaid,
      outstanding,
      collectionRate,
      projectedRevenue: Math.round(totalBilled * 1.08),
    },
    appointmentAnalytics: {
      total,
      completed,
      cancelled,
      noShowRate,
      completionRate,
    },
    labUrgency: {
      stat: statCount,
      urgent: urgentCount,
      routine: labTests.length - statCount - urgentCount,
    },
    timestamp: new Date().toISOString(),
  }
}
