import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: Request) {
  const { message, patientId } = await request.json()
  const q = (message ?? '').toLowerCase()

  let context = ''
  let patient: any = null

  if (patientId) {
    const [patientR, timelineR, medsR, allergiesR, vitalsR, appointmentsR, documentsR] = await Promise.all([
      db.execute('SELECT * FROM patients WHERE id = ?', [patientId]),
      db.execute('SELECT * FROM emr_timeline WHERE patient_id = ? ORDER BY date DESC LIMIT 10', [patientId]),
      db.execute('SELECT * FROM emr_medications WHERE patient_id = ?', [patientId]),
      db.execute('SELECT * FROM emr_allergies WHERE patient_id = ?', [patientId]),
      db.execute('SELECT * FROM vitals WHERE patient_id = ?', [patientId]),
      db.execute('SELECT * FROM appointments WHERE patient LIKE (SELECT name FROM patients WHERE id = ?) LIMIT 5', [patientId]),
      db.execute('SELECT * FROM documents WHERE patient_id = ? LIMIT 5', [patientId]),
    ])
    patient = (patientR.rows as any[])[0]
    const timeline = timelineR.rows as any[]
    const meds = medsR.rows as any[]
    const allergies = allergiesR.rows as any[]
    const vitals = vitalsR.rows as any[]
    const appointments = appointmentsR.rows as any[]
    const documents = documentsR.rows as any[]

    context = `Patient: ${patient?.name ?? 'Unknown'} (${patient?.age ?? '?'}y, ${patient?.gender ?? '?'}, ${patient?.blood_type ?? '?'})
Department: ${patient?.department ?? '?'} | Physician: ${patient?.physician ?? '?'} | Status: ${patient?.status ?? '?'} | Risk: ${patient?.risk ?? '?'} | Insurance: ${patient?.insurance ?? '?'}
Vitals: ${vitals.map((v: any) => `${v.label}: ${v.value} ${v.unit}`).join(', ') || 'None recorded'}
Medications (${meds.length}): ${meds.map((m: any) => `${m.name} ${m.dose} [${m.status}]`).join(', ') || 'None'}
Allergies (${allergies.length}): ${allergies.map((a: any) => `${a.allergen} (${a.reaction}, ${a.severity})`).join(', ') || 'None'}
Recent timeline: ${timeline.slice(0, 5).map((t: any) => `${t.date}: ${t.title} — ${t.detail}`).join(' | ') || 'None'}
Appointments: ${appointments.map((a: any) => `${a.type} ${a.time} [${a.status}]`).join(', ') || 'None'}
Documents: ${documents.length} files`
  }

  if (q.includes('summary') || q.includes('overview') || q.includes('tell me about') || (patientId && (q.includes('this') || q.includes('patient') || q.includes('who') || q.length < 5))) {
    if (!patient) return NextResponse.json({ answer: 'Please select a patient to get a summary.' })
    const riskFlags: string[] = []
    if (patient.risk === 'High') riskFlags.push('HIGH RISK')
    if (patient.status === 'Critical') riskFlags.push('CRITICAL CONDITION')
    const flagStr = riskFlags.length ? ` ⚠️ ${riskFlags.join(', ')}` : ''
    return NextResponse.json({ answer: `**${patient.name}** — ${patient.age}y ${patient.gender}${flagStr}

**Department:** ${patient.department} under ${patient.physician}
**Status:** ${patient.status} | **Risk Level:** ${patient.risk} | **Insurance:** ${patient.insurance}
**Blood Type:** ${patient.blood_type}

**Clinical Summary:** ${context.slice(0, 500)}

**AI Assessment:** This patient requires ${patient.risk === 'High' ? 'close monitoring and frequent follow-ups' : 'standard care with routine follow-ups'}. ${patient.status === 'Critical' ? 'Immediate attention recommended.' : 'Current condition is stable.'}` })
  }

  if (q.includes('medication') || q.includes('drug') || q.includes('dose') || q.includes('prescribe')) {
    if (!patient) {
      const mR = await db.execute('SELECT * FROM medicines WHERE status IN (\'Low Stock\',\'Out of Stock\')')
      const low = mR.rows as any[]
      return NextResponse.json({ answer: low.length ? `**Low stock alerts:** ${low.map((m: any) => `${m.name} (${m.stock} ${m.unit} remaining)`).join(', ')}` : 'All medications are adequately stocked.' })
    }
    return NextResponse.json({ answer: `**Current medications for ${patient.name}:**
${context.includes('Medications') ? context.split('Medications')[1]?.split('\n')[0] : 'No active medications.'}

**AI Recommendation:** Verify all medications are appropriate given ${patient.age}y age and listed allergies.${patient.risk === 'High' ? ' Consider renal/hepatic function monitoring with current regimen.' : ''}` })
  }

  if (q.includes('allerg') || q.includes('reaction') || q.includes('drug safety')) {
    if (!patient) return NextResponse.json({ answer: 'Please specify a patient to review allergies.' })
    const severe = context.toLowerCase().includes('severe')
    return NextResponse.json({ answer: `**Allergies for ${patient.name}:**
${context.split('Allergies')[1]?.split('\n')[0] || 'No known allergies.'}

${severe ? '⚠️ **Warning:** Patient has severe allergic reactions. Exercise extreme caution with new medications.' : 'No severe reactions recorded. Standard precautions apply.'}` })
  }

  if (q.includes('vital') || q.includes('bp') || q.includes('blood pressure') || q.includes('heart rate') || q.includes('temperature') || q.includes('spo2')) {
    if (!patient) return NextResponse.json({ answer: 'Please select a patient to review vitals.' })
    const vitalsSection = context.split('Vitals:')[1]?.split('\n')[0] || 'No vitals recorded'
    return NextResponse.json({ answer: `**Vitals for ${patient.name}:**
${vitalsSection}

**Assessment:** ${vitalsSection.toLowerCase().includes('elevated') ? 'Some values are elevated. Monitor closely.' : 'Vitals appear within normal ranges.'}` })
  }

  if (q.includes('diagnosis') || q.includes('diagnosed') || q.includes('timeline') || q.includes('history')) {
    if (!patient) return NextResponse.json({ answer: 'Please select a patient to review clinical history.' })
    const timelineSection = context.split('Recent timeline:')[1]?.split('\n')[0] || 'No history recorded'
    return NextResponse.json({ answer: `**Clinical history for ${patient.name}:**
${timelineSection}

**AI Analysis:** Based on the clinical timeline, this patient's care trajectory appears ${patient.risk === 'High' ? 'complex with ongoing active issues requiring coordination.' : 'consistent with routine management.'}` })
  }

  if (q.includes('lab') || q.includes('test') || q.includes('result') || q.includes('blood work')) {
    if (!patient) {
      const lR = await db.execute('SELECT COUNT(*) as cnt FROM lab_tests WHERE status = \'Pending\'')
      return NextResponse.json({ answer: `There are ${(lR.rows[0] as any).cnt} pending lab results across all patients.` })
    }
    return NextResponse.json({ answer: `**Lab & diagnostics for ${patient.name}:**
${context.split('Recent timeline:')[1]?.split('\n')[0]?.includes('Lab') ? 'Recent lab results found in clinical timeline.' : 'No lab results found in the clinical record.'}

**Recommendation:** ${patient.status === 'Critical' ? 'STAT lab panel recommended.' : 'Routine labs as per schedule.'}` })
  }

  if (q.includes('document') || q.includes('file') || q.includes('upload') || q.includes('attachment')) {
    if (!patient) return NextResponse.json({ answer: 'Please select a patient to view their documents.' })
    const docCount = context.split('Documents:')[1]?.trim() || '0'
    return NextResponse.json({ answer: `**Documents for ${patient.name}:** ${docCount} file(s) uploaded. Visit the Documents page to view or upload additional files.` })
  }

  if (q.includes('recommend') || q.includes('suggest') || q.includes('next step') || q.includes('what should') || q.includes('plan')) {
    if (!patient) return NextResponse.json({ answer: 'Please select a patient for care recommendations.' })
    const recs: string[] = []
    if (patient.risk === 'High') recs.push('Schedule follow-up within 48 hours')
    if (patient.status === 'Critical') recs.push('Immediate multidisciplinary review')
    if (context.toLowerCase().includes('severe')) recs.push('Review allergy protocol before any new medication')
    if (context.toLowerCase().includes('elevated')) recs.push('Monitor vitals more frequently')
    recs.push('Update clinical notes in EMR')
    recs.push('Verify insurance coverage for upcoming procedures')
    return NextResponse.json({ answer: `**Recommended next steps for ${patient.name}:**
${recs.map((r, i) => `${i + 1}. ${r}`).join('\n')}

**Priority:** ${patient.risk === 'High' || patient.status === 'Critical' ? '🔴 High — act within 24 hours' : '🟢 Standard — address within the week'}` })
  }

  return NextResponse.json({
    answer: patientId
      ? `I have context on **${patient?.name ?? 'this patient'}**. You can ask me about their summary, medications, allergies, vitals, clinical history, lab results, documents, or care recommendations.`
      : `I can help you analyze patient data. Select a patient from the patient list or ask me general questions about hospital operations (patients, appointments, medications, billing, etc.). What would you like to know?`,
  })
}
