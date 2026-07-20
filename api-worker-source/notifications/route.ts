import { NextResponse } from 'next/server'
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '@/lib/notifications'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get('userId') ?? 'U-001'
  const result = await getNotifications({
    user_id: userId,
    type: searchParams.get('type') ?? undefined,
    priority: searchParams.get('priority') ?? undefined,
    unread_only: searchParams.get('unread_only') === 'true',
    offset: parseInt(searchParams.get('offset') ?? '0'),
    limit: parseInt(searchParams.get('limit') ?? '50'),
  })
  return NextResponse.json(result)
}

export async function PATCH(request: Request) {
  const body = await request.json()
  const { userId = 'U-001', id } = body
  if (id) {
    await markNotificationRead(id, userId)
  } else {
    await markAllNotificationsRead(userId)
  }
  return NextResponse.json({ ok: true })
}
