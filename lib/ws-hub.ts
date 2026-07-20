import { WebSocketServer, WebSocket } from 'ws'
import type { IncomingMessage } from 'node:http'
import type { Duplex } from 'node:stream'

let wss: WebSocketServer | null = null
const channels = new Map<string, Set<WebSocket>>()

export function getWss() {
  return wss
}

export function initWebSocketServer() {
  if (wss) return wss
  wss = new WebSocketServer({ noServer: true })
  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
    const channel = url.searchParams.get('channel') ?? 'broadcast'
    if (!channels.has(channel)) channels.set(channel, new Set())
    channels.get(channel)!.add(ws)
    ws.on('close', () => {
      channels.get(channel)?.delete(ws)
      if (channels.get(channel)?.size === 0) channels.delete(channel)
    })
  })
  return wss
}

export function broadcast(channel: string, event: string, data: unknown) {
  if (!wss) return
  const msg = JSON.stringify({ event, data, channel })
  const targets = channel === 'broadcast'
    ? [...channels.values()].flatMap((s) => [...s])
    : [...(channels.get(channel) ?? []), ...(channels.get('broadcast') ?? [])]
  for (const ws of targets) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(msg)
    }
  }
}

export function handleWsUpgrade(req: IncomingMessage, socket: Duplex, head: Buffer) {
  if (!wss) initWebSocketServer()
  wss!.handleUpgrade(req, socket, head, (ws) => {
    wss!.emit('connection', ws, req)
  })
}
