'use client'

import { useState, useEffect } from 'react'
import { ClipboardList, Download, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table'

const ACTION_COLORS: Record<string, string> = {
  delete: 'bg-red-500/15 text-red-600',
  create: 'bg-emerald-500/15 text-emerald-600',
  update: 'bg-amber-500/15 text-amber-600',
}

export default function AuditPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [actionFilter, setActionFilter] = useState('')
  const [search, setSearch] = useState('')
  const [offset, setOffset] = useState(0)
  const limit = 50

  useEffect(() => { fetchLogs() }, [actionFilter, offset])

  const fetchLogs = async () => {
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) })
    if (actionFilter) params.set('action', actionFilter)
    const r = await fetch(`/api/audit?${params}`)
    const data = await r.json()
    setLogs(data.rows)
    setTotal(data.total)
  }

  const exportCsv = async () => {
    const params = new URLSearchParams({ format: 'csv' })
    if (actionFilter) params.set('action', actionFilter)
    const r = await fetch(`/api/audit?${params}`)
    const blob = await r.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'audit-log.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const pageCount = Math.ceil(total / limit)
  const currentPage = Math.floor(offset / limit) + 1

  return (
    <>
      <PageHeader title="Audit Log" description="Track all system changes and user activity.">
        <Button variant="outline" size="sm" onClick={exportCsv}>
          <Download className="size-4" /> Export CSV
        </Button>
      </PageHeader>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <CardTitle>Activity Log</CardTitle>
            <Badge variant="outline">{total} events</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Select
              options={[
                { value: '', label: 'All Actions' },
                { value: 'create', label: 'Create' },
                { value: 'update', label: 'Update' },
                { value: 'delete', label: 'Delete' },
                { value: 'update_emr', label: 'EMR' },
                { value: 'prescription_change', label: 'Prescription' },
              ]}
              value={actionFilter}
              onChange={setActionFilter}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Entity ID</TableHead>
                <TableHead>Severity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log: any) => (
                <TableRow key={log.id}>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    {log.timestamp?.slice(0, 19).replace('T', ' ')}
                  </TableCell>
                  <TableCell className="text-xs font-mono">{log.user_id ?? '—'}</TableCell>
                  <TableCell>
                    <Badge className={ACTION_COLORS[log.action] ?? 'bg-blue-500/15 text-blue-600'}>
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{log.entity_type}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{log.entity_id ?? '—'}</TableCell>
                  <TableCell>
                    <Badge variant={log.severity === 'error' || log.severity === 'critical' ? 'destructive' : 'default'}>
                      {log.severity ?? 'info'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {logs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No audit events found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {pageCount > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">Page {currentPage} of {pageCount}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={offset === 0} onClick={() => setOffset(offset - limit)}>
                  Previous
                </Button>
                <Button variant="outline" size="sm" disabled={offset + limit >= total} onClick={() => setOffset(offset + limit)}>
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  )
}
