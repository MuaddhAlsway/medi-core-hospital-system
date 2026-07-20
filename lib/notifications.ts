import { db } from './db'
import { publish } from './event-bus'

export type NotificationType =
  | 'appointment_reminder'
  | 'appointment_cancelled'
  | 'lab_result_ready'
  | 'radiology_result_ready'
  | 'medication_low_stock'
  | 'critical_patient_alert'
  | 'icu_alert'
  | 'invoice_overdue'
  | 'insurance_claim_approved'
  | 'insurance_claim_rejected'

export type NotificationPriority = 'low' | 'medium' | 'high' | 'critical'

export async function createNotification(params: {
  user_id: string
  type: NotificationType
  title: string
  message: string
  priority?: NotificationPriority
  entity_type?: string
  entity_id?: string
}) {
  const result = await db.execute(
    `INSERT INTO notifications (user_id, type, title, message, priority, entity_type, entity_id)
     VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    [
      params.user_id,
      params.type,
      params.title,
      params.message,
      params.priority ?? 'medium',
      params.entity_type ?? null,
      params.entity_id ?? null,
    ],
  )
  const id = (result.rows[0] as any)?.id as number

  publish('notifications', 'notification', {
    id,
    user_id: params.user_id,
    type: params.type,
    title: params.title,
    message: params.message,
    priority: params.priority ?? 'medium',
    entity_type: params.entity_type,
    entity_id: params.entity_id,
  })

  return id
}

export async function getNotifications(params: {
  user_id: string
  type?: string
  priority?: string
  unread_only?: boolean
  offset?: number
  limit?: number
}) {
  const conditions: string[] = ['user_id = ?']
  const args: any[] = [params.user_id]
  if (params.type) { conditions.push('type = ?'); args.push(params.type) }
  if (params.priority) { conditions.push('priority = ?'); args.push(params.priority) }
  if (params.unread_only) { conditions.push('read = 0') }
  const where = conditions.join(' AND ')
  const offset = params.offset ?? 0
  const limit = params.limit ?? 50
  const rows = await db.execute(
    `SELECT * FROM notifications WHERE ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...args, limit, offset] as any,
  )
  const countResult = await db.execute(
    `SELECT COUNT(*) as cnt FROM notifications WHERE ${where}`, args as any,
  )
  const unreadResult = await db.execute(
    'SELECT COUNT(*) as cnt FROM notifications WHERE user_id = ? AND read = 0', [params.user_id],
  )
  return {
    rows: rows.rows,
    total: (countResult.rows[0] as any).cnt as number,
    unread: (unreadResult.rows[0] as any).cnt as number,
    offset,
    limit,
  }
}

export async function markNotificationRead(id: number, userId: string) {
  await db.execute('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?', [id, userId])
}

export async function markAllNotificationsRead(userId: string) {
  await db.execute('UPDATE notifications SET read = 1 WHERE user_id = ? AND read = 0', [userId])
}
