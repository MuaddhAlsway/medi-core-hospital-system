import { NextResponse } from 'next/server'

export type ApiResponse<T = unknown> = {
  ok: boolean
  data?: T
  error?: string
  meta?: { page?: number; total?: number; pageSize?: number }
}

export function success<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status })
}

export function error(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status })
}

export function paginated<T>(data: T[], total: number, page: number, pageSize: number) {
  return NextResponse.json({
    ok: true,
    data,
    meta: { page, total, pageSize },
  })
}
