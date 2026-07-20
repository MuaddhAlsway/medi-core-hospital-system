'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Video, VideoOff, Mic, MicOff, PhoneOff, MessageSquare, Users, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AvatarInitials } from '@/components/ui/avatar-initials'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

const doctorColors = [
  'bg-info/20 text-info',
  'bg-success/20 text-success',
  'bg-chart-2/20 text-chart-2',
  'bg-warning/20 text-warning-foreground dark:text-warning',
]

export default function TelemedicineRoomPage() {
  const params = useParams()
  const router = useRouter()
  const [appointment, setAppointment] = useState<any>(null)
  const [videoOn, setVideoOn] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [chatOpen, setChatOpen] = useState(false)
  const [messages, setMessages] = useState<Array<{ role: string; text: string }>>([])
  const [chatInput, setChatInput] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [doctorColor] = useState(() => doctorColors[Math.floor(Math.random() * doctorColors.length)])
  const [cameraError, setCameraError] = useState('')
  const [joined, setJoined] = useState(false)
  const doctorCanvasRef = useRef<HTMLCanvasElement>(null)
  const selfVideoRef = useRef<HTMLVideoElement>(null)
  const chatEndRef = useRef<HTMLDivElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  useEffect(() => {
    const fetchAppt = async () => {
      const r = await fetch('/api/appointments')
      const data: any[] = await r.json()
      const found = data.find(a => a.id === params.id)
      setAppointment(found)
      if (found) {
        setMessages([{ role: 'system', text: `Call started with ${found.patient} at ${found.time}.` }])
      }
    }
    fetchAppt()
  }, [params.id])

  useEffect(() => {
    if (!appointment) return
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(timer)
  }, [appointment])

  useEffect(() => {
    const canvas = doctorCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    let frame = 0
    const interval = setInterval(() => {
      frame++
      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.beginPath()
      ctx.arc(canvas.width / 2, canvas.height / 2 - 20, 60, 0, Math.PI * 2)
      ctx.fillStyle = '#e2e8f0'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(canvas.width / 2 - 20, canvas.height / 2 - 50, 12, 0, Math.PI * 2)
      ctx.arc(canvas.width / 2 + 20, canvas.height / 2 - 50, 12, 0, Math.PI * 2)
      ctx.fillStyle = '#475569'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(canvas.width / 2, canvas.height / 2 - 50, 4, 0, Math.PI * 2)
      ctx.fillStyle = '#1e293b'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(canvas.width / 2 - 8, canvas.height / 2 - 54, 2, 0, Math.PI * 2)
      ctx.arc(canvas.width / 2 + 8, canvas.height / 2 - 54, 2, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.fill()
      const mouthOpen = Math.sin(frame * 0.1) * 8 + 12
      ctx.beginPath()
      ctx.ellipse(canvas.width / 2, canvas.height / 2 + 10, 15, mouthOpen / 2, 0, 0, Math.PI * 2)
      ctx.fillStyle = '#dc2626'
      ctx.fill()
      const bodyY = canvas.height / 2 + 50
      ctx.beginPath()
      ctx.roundRect(canvas.width / 2 - 50, bodyY, 100, 80, 20)
      ctx.fillStyle = '#3b82f6'
      ctx.fill()
      ctx.beginPath()
      ctx.roundRect(canvas.width / 2 - 30, bodyY + 80, 20, 20, 4)
      ctx.fillStyle = '#1e293b'
      ctx.fill()
      ctx.beginPath()
      ctx.roundRect(canvas.width / 2 + 10, bodyY + 80, 20, 20, 4)
      ctx.fillStyle = '#1e293b'
      ctx.fill()
      const text = `${appointment?.doctor || 'Doctor'}`
      ctx.fillStyle = '#ffffff'
      ctx.font = '14px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(text, canvas.width / 2, canvas.height - 20)
    }, 100)
    return () => clearInterval(interval)
  }, [appointment])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      streamRef.current = stream
      if (selfVideoRef.current) selfVideoRef.current.srcObject = stream
      setJoined(true)
      setCameraError('')
    } catch (e: any) {
      if (e?.name === 'NotAllowedError') {
        setCameraError('Camera/mic blocked. Allow access in browser settings (🔒 in URL bar) and reload.')
      } else if (e?.name === 'NotFoundError') {
        setCameraError('No camera found on this device.')
      } else {
        setCameraError(`Camera error: ${e?.message || 'unknown'}. Make sure you are on HTTPS or localhost.`)
      }
    }
  }

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach(t => t.stop())
    }
  }, [])

  useEffect(() => {
    if (!streamRef.current) return
    streamRef.current.getVideoTracks().forEach(t => t.enabled = videoOn)
  }, [videoOn])

  useEffect(() => {
    if (!streamRef.current) return
    streamRef.current.getAudioTracks().forEach(t => t.enabled = micOn)
  }, [micOn])

  const sendChat = () => {
    if (!chatInput.trim()) return
    setMessages((prev) => [...prev, { role: 'user', text: chatInput }])
    setChatInput('')
    setTimeout(() => {
      const replies = [
        "I see, let me review that.",
        "Thank you for the information.",
        "Let me check the patient's records.",
        "Understood. I'll make a note of that.",
        "That's helpful, thank you.",
      ]
      setMessages((prev) => [...prev, { role: 'doctor', text: replies[Math.floor(Math.random() * replies.length)] }])
    }, 1000)
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  if (!appointment) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <p className="text-muted-foreground">Loading session...</p>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="flex flex-1 gap-4">
        <div className="relative flex flex-1 flex-col rounded-xl bg-black">
          {!joined && !cameraError && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4">
              <div className="flex size-20 items-center justify-center rounded-full bg-primary/20">
                <Video className="size-8 text-primary" />
              </div>
              <p className="text-lg font-medium text-white">Ready to join?</p>
              <p className="text-sm text-white/60">Camera and microphone access required</p>
              <Button onClick={startCamera} size="lg" className="gap-2"><Video className="size-4" /> Join Call</Button>
            </div>
          )}
          {cameraError && (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4">
              <div className="flex size-20 items-center justify-center rounded-full bg-destructive/20">
                <VideoOff className="size-8 text-destructive" />
              </div>
              <p className="text-sm text-white/80 max-w-md text-center">{cameraError}</p>
              <Button onClick={startCamera} variant="secondary" className="gap-2"><Video className="size-4" /> Try Again</Button>
            </div>
          )}
          {joined && (
            <canvas ref={doctorCanvasRef} width={640} height={480} className="h-full w-full rounded-xl object-cover" />
          )}

          {joined && (
            <>
            <div className="absolute left-4 top-4 flex items-center gap-3">
              <span className={cn('flex size-10 items-center justify-center rounded-full', doctorColor)}>
                <AvatarInitials name={appointment.doctor} className="size-10" />
              </span>
              <div>
                <p className="text-sm font-medium text-white">{appointment.doctor}</p>
                <p className="text-xs text-white/60">{appointment.type}</p>
              </div>
            </div>

            <div className="absolute right-4 top-4">
              <Badge variant="secondary" className="gap-1.5">
                <Clock className="size-3" /> {formatTime(elapsed)}
              </Badge>
            </div>

            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-3">
              <Button variant="secondary" size="icon" className="size-10 rounded-full" onClick={() => setMicOn(!micOn)}>
                {micOn ? <Mic className="size-4" /> : <MicOff className="size-4 text-destructive" />}
              </Button>
              <Button variant="secondary" size="icon" className="size-10 rounded-full" onClick={() => setVideoOn(!videoOn)}>
                {videoOn ? <Video className="size-4" /> : <VideoOff className="size-4 text-destructive" />}
              </Button>
              <Button variant="destructive" size="icon" className="size-10 rounded-full" onClick={() => router.push('/telemedicine')}>
                <PhoneOff className="size-4" />
              </Button>
              <Button variant="secondary" size="icon" className="size-10 rounded-full" onClick={() => setChatOpen(!chatOpen)}>
                <MessageSquare className="size-4" />
              </Button>
            </div>

            <div className="absolute bottom-4 right-4">
              <video ref={selfVideoRef} autoPlay playsInline muted className={cn('h-28 w-36 rounded-lg border-2 border-white/30 object-cover', !videoOn && 'hidden')} />
              {!videoOn && (
                <div className="flex h-28 w-36 items-center justify-center rounded-lg border-2 border-white/30 bg-black">
                  <VideoOff className="size-6 text-white/50" />
                </div>
              )}
            </div>
            </>
          )}
        </div>

        {chatOpen && (
          <Card className="flex w-80 flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm"><MessageSquare className="size-4" /> Chat</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col gap-3 overflow-y-auto p-3">
              {messages.map((m, i) => (
                <div key={i} className={cn(
                  'max-w-[85%] rounded-xl px-3 py-2 text-xs',
                  m.role === 'user' ? 'ml-auto bg-primary text-primary-foreground' : m.role === 'doctor' ? 'bg-info/10 text-info' : 'bg-muted/50 text-muted-foreground',
                )}>{m.text}</div>
              ))}
              <div ref={chatEndRef} />
            </CardContent>
            <div className="flex gap-2 border-t border-border p-3">
              <Input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && sendChat()} placeholder="Type a message..." className="text-xs" />
              <Button size="icon-xs" onClick={sendChat}><MessageSquare className="size-3.5" /></Button>
            </div>
          </Card>
        )}

        {!chatOpen && (
          <Card className="w-64">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm"><Users className="size-4" /> Doctor & Patient</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 text-xs">
              <div className="flex items-center gap-2">
                <AvatarInitials name={appointment.doctor} className="size-8" />
                <div><p className="text-sm font-medium">{appointment.doctor}</p><p className="text-muted-foreground">Doctor</p></div>
              </div>
              <div className="border-t border-border" />
              <div className="flex items-center gap-2">
                <AvatarInitials name={appointment.patient} className="size-8" />
                <div><p className="text-sm font-medium">{appointment.patient}</p><p className="text-muted-foreground">{appointment.id}</p></div>
              </div>
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between"><span className="text-muted-foreground">Time</span><span className="tabular-nums">{appointment.time}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Duration</span><span>{appointment.duration} min</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Type</span><Badge variant="outline" className="text-[10px]">{appointment.type}</Badge></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Room</span><span>{appointment.room}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge variant={appointment.status === 'Confirmed' ? 'success' : 'secondary'} className="text-[10px]">{appointment.status}</Badge></div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
