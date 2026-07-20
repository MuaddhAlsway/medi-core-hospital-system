'use client'

import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { CopilotPanel } from '@/components/dashboard/copilot-panel'

export function CopilotToggle({ patientId }: { patientId: string }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen((v) => !v)}>
        <Sparkles className="size-4" /> AI Copilot
      </Button>
      {open && <CopilotPanel patientId={patientId} onClose={() => setOpen(false)} />}
    </>
  )
}
