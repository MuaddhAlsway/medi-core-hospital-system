import { describe, it, expect, jest, beforeEach } from '@jest/globals'

const mockExecute = jest.fn<(...args: any[]) => any>()
jest.mock('@/lib/db', () => ({ db: { execute: mockExecute } }))

import { getUserRoles, getUserPermissions, hasPermission, hasAnyPermission, requirePermission, seedRbac } from '@/lib/rbac'

beforeEach(() => { mockExecute.mockClear() })

describe('getUserRoles', () => {
  it('returns roles for a given user', async () => {
    mockExecute.mockResolvedValue({ rows: [{ role_id: 'doctor' }, { role_id: 'nurse' }] })
    const roles = await getUserRoles('U-001')
    expect(roles).toEqual(['doctor', 'nurse'])
    expect(mockExecute).toHaveBeenCalledWith('SELECT role_id FROM user_roles WHERE user_id = ?', ['U-001'])
  })
})

describe('getUserPermissions', () => {
  it('returns distinct permissions for a user', async () => {
    mockExecute.mockResolvedValue({ rows: [{ permission_id: 'patient.read' }, { permission_id: 'appointment.read' }] })
    const perms = await getUserPermissions('U-001')
    expect(perms).toContain('patient.read')
    expect(perms).toContain('appointment.read')
  })
})

describe('hasPermission', () => {
  it('returns true when user has permission', async () => {
    mockExecute.mockResolvedValue({ rows: [{ permission_id: 'patient.read' }, { permission_id: 'appointment.read' }] })
    expect(await hasPermission('U-001', 'patient.read')).toBe(true)
  })
  it('returns false when user lacks permission', async () => {
    mockExecute.mockResolvedValue({ rows: [{ permission_id: 'patient.read' }] })
    expect(await hasPermission('U-001', 'appointment.create')).toBe(false)
  })
})

describe('hasAnyPermission', () => {
  it('returns true if any permission matches', async () => {
    mockExecute.mockResolvedValue({ rows: [{ permission_id: 'patient.read' }] })
    expect(await hasAnyPermission('U-001', ['appointment.create', 'patient.read'])).toBe(true)
  })
  it('returns false if no permission matches', async () => {
    mockExecute.mockResolvedValue({ rows: [{ permission_id: 'patient.read' }] })
    expect(await hasAnyPermission('U-001', ['appointment.create', 'billing.read'])).toBe(false)
  })
})

describe('requirePermission', () => {
  it('resolves when permitted', async () => {
    mockExecute.mockResolvedValue({ rows: [{ permission_id: 'rbac.manage' }] })
    await expect(requirePermission('U-001', 'rbac.manage')).resolves.toBeUndefined()
  })
  it('throws when forbidden', async () => {
    mockExecute.mockResolvedValue({ rows: [] })
    await expect(requirePermission('U-001', 'rbac.manage')).rejects.toThrow('FORBIDDEN')
  })
})

describe('seedRbac', () => {
  it('inserts roles, permissions, and user_roles without error', async () => {
    mockExecute.mockResolvedValue({ rows: [] })
    await expect(seedRbac()).resolves.toBeUndefined()
    expect(mockExecute).toHaveBeenCalled()
  })
})
