import { describe, it, expect, jest, beforeEach } from '@jest/globals'

const mockExecute = jest.fn<(...args: any[]) => any>()
jest.mock('@/lib/db', () => ({ db: { execute: mockExecute } }))

import { getAvailableSlots, getSchedulingInsights } from '@/lib/scheduling'

beforeEach(() => { mockExecute.mockClear() })

describe('getAvailableSlots', () => {
  it('returns 30-min slots for available doctors', async () => {
    mockExecute.mockResolvedValueOnce({
      rows: [{ id: 'D-001', name: 'Dr. Smith', department: 'Cardiology', shift: '08:00 – 16:00', status: 'Available' }],
    })
    mockExecute.mockResolvedValueOnce({ rows: [] })
    const slots = await getAvailableSlots({ date: '2026-07-19' })
    expect(slots.length).toBeGreaterThan(0)
    expect(slots[0]).toHaveProperty('doctor', 'Dr. Smith')
    expect(slots[0]).toHaveProperty('time')
    expect(slots[0]).toHaveProperty('duration', 30)
    expect(slots[0]).toHaveProperty('room')
  })

  it('skips doctors without a valid shift pattern', async () => {
    mockExecute.mockResolvedValueOnce({
      rows: [{ id: 'D-002', name: 'Dr. NoShift', department: 'Neurology', shift: null, status: 'Available' }],
    })
    const slots = await getAvailableSlots({ date: '2026-07-19' })
    expect(slots).toHaveLength(0)
  })

  it('excludes booked times from slots', async () => {
    mockExecute.mockResolvedValueOnce({
      rows: [{ id: 'D-003', name: 'Dr. Busy', department: 'General', shift: '09:00 – 10:00', status: 'Available' }],
    })
    mockExecute.mockResolvedValueOnce({
      rows: [{ time: '09:00', duration: 30 }],
    })
    const slots = await getAvailableSlots({ date: '2026-07-19' })
    expect(slots.every((s) => s.time !== '09:00')).toBe(true)
  })
})

describe('getSchedulingInsights', () => {
  it('returns aggregated insights', async () => {
    mockExecute.mockResolvedValueOnce({ rows: [{ cnt: 100 }] })
    mockExecute.mockResolvedValueOnce({ rows: [{ status: 'Available', cnt: 5 }, { status: 'Busy', cnt: 3 }] })
    mockExecute.mockResolvedValueOnce({ rows: [{ status: 'Completed', cnt: 40 }, { status: 'Cancelled', cnt: 10 }, { status: 'Confirmed', cnt: 50 }] })
    const insights = await getSchedulingInsights()
    expect(insights.totalPatients).toBe(100)
    expect(insights.availableDoctors).toBe(5)
    expect(insights.totalAppointments).toBe(100)
    expect(insights.completionRate).toBe(40)
    expect(insights.cancellationRate).toBe(10)
  })
})
