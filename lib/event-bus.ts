type Listener = (event: string, data: unknown) => void

const listeners = new Map<string, Set<Listener>>()
const globalListeners = new Set<Listener>()

export function subscribe(channel: string, listener: Listener) {
  if (!listeners.has(channel)) listeners.set(channel, new Set())
  listeners.get(channel)!.add(listener)
  return () => { listeners.get(channel)?.delete(listener) }
}

export function subscribeAll(listener: Listener) {
  globalListeners.add(listener)
  return () => { globalListeners.delete(listener) }
}

export function publish(channel: string, event: string, data: unknown) {
  const msg = { event, data, channel }
  globalListeners.forEach((fn) => fn(event, data))
  listeners.get(channel)?.forEach((fn) => fn(event, data))
  return msg
}
