'use client'

import { useState, useRef, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Sparkles, Send, Loader2, Bot, User, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function CopilotPanel({
  patientId,
  inline = false,
  onClose,
}: {
  patientId?: string
  inline?: boolean
  onClose?: () => void
}) {
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([
    {
      role: 'assistant',
      content: patientId
        ? "I've loaded this patient's data. Ask me anything — summary, medications, allergies, vitals, or care recommendations."
        : "Hello! I'm MediCore AI. Ask me about patients, doctors, appointments, or any hospital data.",
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim() || loading) return
    const userMsg = input
    setInput('')
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }])
    setLoading(true)

    try {
      const r = await fetch(API_BASE + '/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, patientId }),
      })
      const data = await r.json()
      setMessages((prev) => [...prev, { role: 'assistant', content: data.answer }])
    } catch {
      setMessages((prev) => [...prev, { role: 'assistant', content: 'Error connecting to AI service.' }])
    }
    setLoading(false)
  }

  const container = cn(
    'flex flex-col',
    inline ? 'h-full' : 'fixed bottom-4 right-4 z-50 w-96 h-[600px] rounded-2xl border border-border bg-popover shadow-2xl',
  )

  return (
    <div className={container}>
      {!inline && (
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Sparkles className="size-4" />
            </span>
            <span className="text-sm font-semibold">AI Copilot</span>
          </div>
          {onClose && (
            <Button variant="ghost" size="icon-xs" onClick={onClose}>
              <X className="size-4" />
            </Button>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn(
              'flex gap-2 max-w-[85%]',
              m.role === 'user' ? 'ml-auto flex-row-reverse' : '',
            )}
          >
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-full',
                m.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
              )}
            >
              {m.role === 'user' ? <User className="size-3.5" /> : <Bot className="size-3.5" />}
            </span>
            <div
              className={cn(
                'rounded-xl px-3 py-2 text-sm whitespace-pre-wrap',
                m.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted/50 border border-border',
              )}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" /> Thinking...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-border p-3">
        <div className="flex gap-2">
          <input
            type="text"
            placeholder={patientId ? 'Ask about this patient…' : 'Ask about hospital data…'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40"
          />
          <Button size="icon" onClick={handleSend} disabled={loading}>
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
