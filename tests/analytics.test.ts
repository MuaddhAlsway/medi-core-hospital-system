import { describe, it, expect, jest, beforeEach } from '@jest/globals'

const mockExecute = jest.fn<(...args: any[]) => any>()
jest.mock('@/lib/db', () => ({ db: { execute: mockExecute } }))

import { getPredictiveAnalytics } from '@/lib/analytics'

beforeEach(() => { mockExecute.mockClear() })

describe('getPredictiveAnalytics', () => {
  it('returns comprehensive analytics', async () => {
    mockExecute.mockResolvedValueOnce({ rows: [
      { id: 'P-001', name: 'John', status: 'Critical', risk: 'High', age: 70, department: 'Cardiology' },
      { id: 'P-002', name: 'Jane', status: 'Admitted', risk: 'Moderate', age: 45, department: 'Neurology' },
      { id: 'P-003', name: 'Bob', status: 'Discharged', risk: 'Low', age: 30, department: 'General' },
    ]})
    mockExecute.mockResolvedValueOnce({ rows: [
      { status: 'paid', amount: 10000, paid: 8000 },
      { status: 'pending', amount: 5000, paid: 0 },
    ]})
    mockExecute.mockResolvedValueOnce({ rows: [
      { status: 'Completed' }, { status: 'Completed' }, { status: 'Cancelled' }, { status: 'Confirmed' },
    ]})
    mockExecute.mockResolvedValueOnce({ rows: [
      { priority: 'STAT', status: 'pending' }, { priority: 'Urgent', status: 'completed' }, { priority: 'Routine', status: 'pending' },
    ]})

    const result = await getPredictiveAnalytics()
    expect(result.readmissionRisk).toBeDefined()
    expect(result.readmissionRisk.highRisk).toBe(1)
    expect(result.readmissionRisk.mediumRisk).toBe(0)
    expect(result.readmissionRisk.lowRisk).toBe(2)
    expect(result.readmissionRisk.topRiskyPatients).toHaveLength(3)
    expect(result.departmentRiskAverages).toHaveLength(3)
    expect(result.financialForecast.collectionRate).toBe(53)
    expect(result.appointmentAnalytics.completionRate).toBe(50)
    expect(result.labUrgency.stat).toBe(1)
    expect(result.labUrgency.urgent).toBe(1)
    expect(result.labUrgency.routine).toBe(1)
    expect(result).toHaveProperty('timestamp')
  })

  it('handles empty data gracefully', async () => {
    mockExecute.mockResolvedValueOnce({ rows: [] })
    mockExecute.mockResolvedValueOnce({ rows: [] })
    mockExecute.mockResolvedValueOnce({ rows: [] })
    mockExecute.mockResolvedValueOnce({ rows: [] })
    const result = await getPredictiveAnalytics()
    expect(result.readmissionRisk.highRisk).toBe(0)
    expect(result.readmissionRisk.mediumRisk).toBe(0)
    expect(result.financialForecast.collectionRate).toBe(0)
    expect(result.appointmentAnalytics.completionRate).toBe(0)
  })
})
