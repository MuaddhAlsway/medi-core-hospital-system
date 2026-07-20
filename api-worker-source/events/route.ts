import { subscribeAll } from '@/lib/event-bus'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(request: Request) {
  const channel = new URL(request.url).searchParams.get('channel')
  if (!channel) return new Response('channel query parameter is required', { status: 400 })

  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(':\n\n')

      const unsub = subscribeAll((event, data) => {
        const msg = JSON.stringify({ event, data, channel })
        controller.enqueue(`event: ${event}\ndata: ${msg}\n\n`)
      })

      request.signal.addEventListener('abort', unsub)
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
