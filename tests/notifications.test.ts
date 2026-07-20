import { describe, it, expect, jest, beforeEach } from '@jest/globals'

const mockExecute = jest.fn<(...args: any[]) => any>()
const mockPublish = jest.fn()
jest.mock('@/lib/db', () => ({ db: { execute: mockExecute } }))
jest.mock('@/lib/event-bus', () => ({ publish: mockPublish }))

import { createNotification, getNotifications, markNotificationRead, markAllNotificationsRead } from '@/lib/notifications'

beforeEach(() => { mockExecute.mockClear(); mockPublish.mockClear() })

describe('createNotification', () => {
  it('inserts notification and publishes event', async () => {
    mockExecute.mockResolvedValue({ rows: [{ id: 42 }] })
    const id = await createNotification({ user_id: 'U-001', type: 'appointment_reminder', title: 'Test', message: 'Hello' })
    expect(id).toBe(42)
    expect(mockPublish).toHaveBeenCalledWith('notifications', 'notification', expect.objectContaining({ id: 42, user_id: 'U-001' }))
  })
})

describe('getNotifications', () => {
  it('returns paginated notifications with unread count', async () => {
    mockExecute
      .mockResolvedValueOnce({ rows: [{ id: 1, title: 'Test', read: 0 }] })
      .mockResolvedValueOnce({ rows: [{ cnt: 1 }] })
      .mockResolvedValueOnce({ rows: [{ cnt: 1 }] })
    const result = await getNotifications({ user_id: 'U-001' })
    expect(result.rows).toHaveLength(1)
    expect(result.total).toBe(1)
    expect(result.unread).toBe(1)
  })
  it('filters unread only', async () => {
    mockExecute
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ cnt: 0 }] })
      .mockResolvedValueOnce({ rows: [{ cnt: 0 }] })
    await getNotifications({ user_id: 'U-001', unread_only: true })
    expect(mockExecute.mock.calls[0][0]).toContain('read = 0')
  })
})

describe('markNotificationRead', () => {
  it('updates notification read status', async () => {
    mockExecute.mockResolvedValue({ rows: [] })
    await markNotificationRead(1, 'U-001')
    expect(mockExecute).toHaveBeenCalledWith('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?', [1, 'U-001'])
  })
})

describe('markAllNotificationsRead', () => {
  it('marks all as read', async () => {
    mockExecute.mockResolvedValue({ rows: [] })
    await markAllNotificationsRead('U-001')
    expect(mockExecute).toHaveBeenCalledWith('UPDATE notifications SET read = 1 WHERE user_id = ? AND read = 0', ['U-001'])
  })
})
