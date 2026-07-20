'use client'

import { Download } from 'lucide-react'
import { API_BASE } from '@/lib/api-base'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'

function downloadReport(entity: string, label: string) {
  const a = document.createElement('a')
  a.href = `/api/reports?type=csv&entity=${entity}`
  a.download = `${entity}-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
}

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="Reports"
        description="Download data exports as CSV files."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <h3 className="mb-1 text-sm font-semibold">Audit Log</h3>
            <p className="mb-4 text-xs text-muted-foreground">All audit log entries with timestamps and user actions.</p>
            <Button size="sm" variant="outline" onClick={() => downloadReport('audit', 'Audit Log')}>
              <Download className="mr-1.5 size-3.5" /> Download CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h3 className="mb-1 text-sm font-semibold">Patients</h3>
            <p className="mb-4 text-xs text-muted-foreground">Patient list with demographics, status, and risk level.</p>
            <Button size="sm" variant="outline" onClick={() => downloadReport('patients', 'Patients')}>
              <Download className="mr-1.5 size-3.5" /> Download CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <h3 className="mb-1 text-sm font-semibold">Appointments</h3>
            <p className="mb-4 text-xs text-muted-foreground">Appointment schedule with dates, times, and statuses.</p>
            <Button size="sm" variant="outline" onClick={() => downloadReport('appointments', 'Appointments')}>
              <Download className="mr-1.5 size-3.5" /> Download CSV
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
