import { writeAuditLog, type AuditAction } from './audit'

type RequestHandler = (request: Request) => Promise<Response>

export function withAudit(
  handler: RequestHandler,
  config: {
    action: AuditAction
    entity_type: string
    entity_id?: (req: Request, body: any) => string | null | undefined
    before?: (req: Request, body: any) => Promise<unknown> | unknown
  },
): RequestHandler {
  return async (request: Request) => {
    const body = request.method === 'GET' ? null : await request.clone().json().catch(() => null)
    const before_data = config.before ? await config.before(request, body) : null
    const response = await handler(request)
    const entity_id = config.entity_id ? config.entity_id(request, body) : body?.id ?? null
    writeAuditLog({
      action: config.action,
      entity_type: config.entity_type,
      entity_id,
      before_data,
      after_data: response.ok ? body : null,
      severity: config.action === 'delete' ? 'warning' : 'info',
    })
    return response
  }
}
