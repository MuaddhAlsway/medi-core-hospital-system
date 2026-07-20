'use client'

import { useState, useEffect, useCallback } from 'react'
import { API_BASE } from '@/lib/api-base'
import { FileText, Upload, Download, Trash2, Search, File, Image, FileSpreadsheet, FileCode } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { useSSE } from '@/hooks/use-sse'
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table'

const CATEGORY_COLORS: Record<string, string> = {
  general: 'bg-muted text-muted-foreground',
  lab: 'bg-purple-500/15 text-purple-600',
  radiology: 'bg-blue-500/15 text-blue-600',
  prescription: 'bg-emerald-500/15 text-emerald-600',
  billing: 'bg-amber-500/15 text-amber-600',
  consent: 'bg-rose-500/15 text-rose-600',
  report: 'bg-cyan-500/15 text-cyan-600',
}

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1048576).toFixed(1)} MB`
}

export default function DocumentsPage() {
  const [docs, setDocs] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [totalSizeBytes, setTotalSize] = useState(0)
  const [showUpload, setShowUpload] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [uploading, setUploading] = useState(false)

  useEffect(() => { fetchDocuments() }, [categoryFilter])

  useSSE('documents', {
    document_uploaded: useCallback((data: any) => {
      fetchDocuments()
    }, [categoryFilter]),
    document_deleted: useCallback(() => {
      fetchDocuments()
    }, [categoryFilter]),
  })

  const fetchDocuments = async () => {
    const params = new URLSearchParams({ limit: '100' })
    if (categoryFilter) params.set('category', categoryFilter)
    const r = await fetch(`/api/documents?${params}`)
    const data = await r.json()
    setDocs(data.rows)
    setTotal(data.total)
    setTotalSize(data.totalSizeBytes)
  }

  const [uploadCategory, setUploadCategory] = useState('general')

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setUploading(true)
    const form = e.currentTarget
    const formData = new FormData(form)
    formData.set('category', uploadCategory)
    await fetch(API_BASE + '/api/documents', { method: 'POST', body: formData })
    setShowUpload(false)
    setUploading(false)
    fetchDocuments()
  }

  const handleDelete = async (id: string) => {
    await fetch(API_BASE + '/api/documents', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) })
    fetchDocuments()
  }

  return (
    <>
      <PageHeader title="Document Library" description="Upload, manage, and retrieve patient documents.">
        <Button size="sm" onClick={() => setShowUpload(true)}><Upload className="size-4" /> Upload</Button>
      </PageHeader>

      <div className="mb-4 grid grid-cols-3 gap-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Total Files</p><p className="text-2xl font-semibold">{total}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Total Size</p><p className="text-2xl font-semibold">{formatBytes(totalSizeBytes)}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground uppercase">Categories</p><p className="text-2xl font-semibold">{new Set(docs.map((d: any) => d.category)).size}</p></CardContent></Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Documents</CardTitle>
          <div className="flex items-center gap-2">
            <Select
              options={[
                { value: '', label: 'All Categories' },
                { value: 'general', label: 'General' },
                { value: 'lab', label: 'Lab' },
                { value: 'radiology', label: 'Radiology' },
                { value: 'prescription', label: 'Prescription' },
                { value: 'billing', label: 'Billing' },
                { value: 'consent', label: 'Consent' },
                { value: 'report', label: 'Report' },
              ]}
              value={categoryFilter}
              onChange={setCategoryFilter}
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead>Size</TableHead>
                <TableHead className="hidden md:table-cell">Uploaded</TableHead>
                <TableHead className="w-24 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {docs.map((d: any) => (
                <TableRow key={d.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <File className="size-4 text-muted-foreground" />
                      <span className="font-medium">{d.original_name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={CATEGORY_COLORS[d.category] ?? 'bg-muted'}>{d.category}</Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-xs text-muted-foreground">{d.mime_type}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{formatBytes(d.size_bytes)}</TableCell>
                  <TableCell className="hidden md:table-cell text-xs text-muted-foreground">{d.created_at?.slice(0, 10)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <a href={`/api/documents/${d.id}`} download>
                        <Button variant="ghost" size="icon-xs"><Download className="size-3.5" /></Button>
                      </a>
                      <Button variant="ghost" size="icon-xs" onClick={() => handleDelete(d.id)}><Trash2 className="size-3.5" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {docs.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No documents uploaded yet.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showUpload} onClose={() => { setShowUpload(false); setUploadCategory('general') }} title="Upload Document">
        <form onSubmit={handleUpload} className="flex flex-col gap-3">
          <input type="file" name="file" required className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary hover:file:bg-primary/20" />
          <Select
            options={[
              { value: 'general', label: 'General' },
              { value: 'lab', label: 'Lab' },
              { value: 'radiology', label: 'Radiology' },
              { value: 'prescription', label: 'Prescription' },
              { value: 'billing', label: 'Billing' },
              { value: 'consent', label: 'Consent' },
              { value: 'report', label: 'Report' },
            ]}
            value={uploadCategory}
            onChange={setUploadCategory}
          />
          <Button type="submit" disabled={uploading}>{uploading ? 'Uploading…' : 'Upload File'}</Button>
        </form>
      </Dialog>
    </>
  )
}
