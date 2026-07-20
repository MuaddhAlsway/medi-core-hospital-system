'use client'

import { useEffect, useRef, useCallback } from 'react'

type EventHandler = (data: unknown) => void

export function useSSE(channel: string, handlers: Record<string, EventHandler>) {
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers

  const cb = useCallback(() => {
    const es = new EventSource(`/api/events?channel=${channel}`)
    for (const event of Object.keys(handlers)) {
      es.addEventListener(event, (e) => {
        try {
          const parsed = JSON.parse(e.data)
          handlersRef.current[event]?.(parsed.data)
        } catch { /* ignore */ }
      })
    }
    return es
  }, [channel])

  useEffect(() => {
    const es = cb()
    return () => es.close()
  }, [cb])
}
