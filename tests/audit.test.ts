import { describe, it, expect, jest, beforeEach } from '@jest/globals'

const mockExecute = jest.fn<(...args: any[]) => any>()
jest.mock('@/lib/db', () => ({ db: { execute: mockExecute } }))

import { writeAuditLog, searchAuditLogs, exportAuditLogsCsv } from '@/lib/audit'

beforeEach(() => { mockExecute.mockClear() })

describe('writeAuditLog', () => {
  it('inserts a log entry and does not throw', async () => {
    mockExecute.mockResolvedValue({ rows: [] })
    await expect(writeAuditLog({ action: 'login', entity_type: 'user', severity: 'info' })).resolves.toBeUndefined()
    expect(mockExecute).toHaveBeenCalledTimes(1)
  })
  it('silently fails on error', async () => {
    mockExecute.mockRejectedValue(new Error('DB down'))
    await expect(writeAuditLog({ action: 'login', entity_type: 'user' })).resolves.toBeUndefined()
  })
  it('stringifies before_data and after_data', async () => {
    mockExecute.mockResolvedValue({ rows: [] })
    await writeAuditLog({
      action: 'update', entity_type: 'patient', entity_id: 'P-001',
      before_data: { name: 'Old' }, after_data: { name: 'New' },
    })
    const args = mockExecute.mock.calls[0][1]
    expect(JSON.parse(args[4])).toEqual({ name: 'Old' })
    expect(JSON.parse(args[5])).toEqual({ name: 'New' })
  })
})

describe('searchAuditLogs', () => {
  beforeEach(() => {
    mockExecute.mockResolvedValue({ rows: [], rowsAffected: 0 })
  })
  it('returns paginated results', async () => {
    mockExecute
      .mockResolvedValueOnce({ rows: [{ id: 1, action: 'login', severity: 'info', entity_type: 'user' }] })
      .mockResolvedValueOnce({ rows: [{ cnt: 1 }] })
    const result = await searchAuditLogs({ limit: 10, offset: 0 })
    expect(result.rows).toHaveLength(1)
    expect(result.total).toBe(1)
  })
  it('applies filters', async () => {
    mockExecute
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ cnt: 0 }] })
    await searchAuditLogs({ action: 'login', user_id: 'U-001' })
    expect(mockExecute.mock.calls[0][0]).toContain('WHERE')
  })
})

describe('exportAuditLogsCsv', () => {
  it('generates CSV with header and rows', async () => {
    mockExecute
      .mockResolvedValueOnce({ rows: [{ id: 1, action: 'login', entity_type: 'user', severity: 'info', timestamp: '2025-01-01' }] })
      .mockResolvedValueOnce({ rows: [{ cnt: 1 }] })
    const csv = await exportAuditLogsCsv({})
    expect(csv).toContain('id,user_id,action')
    expect(csv).toContain('"1"')
  })
})
