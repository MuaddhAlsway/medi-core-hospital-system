'use client'

import { useState } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Settings, Save, Bell, Shield, Palette, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { Tabs } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

const settingSections = [
  { value: 'general', label: 'General' },
  { value: 'notifications', label: 'Notifications' },
  { value: 'security', label: 'Security' },
  { value: 'appearance', label: 'Appearance' },
]

export default function SettingsPage() {
  const [tab, setTab] = useState('general')

  return (
    <>
      <PageHeader
        title="Settings"
        description="System configuration, preferences, and account management."
      >
        <Button size="sm">
          <Save className="size-4" /> Save Changes
        </Button>
      </PageHeader>

      <div className="mb-4">
        <Tabs tabs={settingSections} value={tab} onValueChange={setTab} />
      </div>

      {tab === 'general' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="size-4" /> Hospital Information
              </CardTitle>
              <CardDescription>Basic hospital profile and contact details.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Hospital Name</label>
                <Input defaultValue="St. Vincent Medical Center" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Campus</label>
                <Input defaultValue="Main Campus" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Address</label>
                <Input defaultValue="1200 Medical Drive, Suite 100" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Phone</label>
                  <Input defaultValue="(555) 123-4567" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted-foreground">Email</label>
                  <Input defaultValue="admin@stvincent.org" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="size-4" /> System Preferences
              </CardTitle>
              <CardDescription>Regional and display settings.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Timezone</label>
                <Input defaultValue="America/New_York (EST)" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Date Format</label>
                <Input defaultValue="YYYY-MM-DD" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Language</label>
                <Input defaultValue="English (US)" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Currency</label>
                <Input defaultValue="USD ($)" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="size-4" /> Notification Preferences
              </CardTitle>
              <CardDescription>Control how and when you receive alerts.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {[
                { label: 'Critical alerts (ICU, emergencies)', enabled: true },
                { label: 'Lab results ready', enabled: true },
                { label: 'Insurance claim updates', enabled: true },
                { label: 'Low stock warnings', enabled: false },
                { label: 'New appointment scheduling', enabled: true },
                { label: 'Staff shift changes', enabled: false },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
                >
                  <span className="text-sm">{item.label}</span>
                  <Badge variant={item.enabled ? 'success' : 'secondary'}>
                    {item.enabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Delivery Channels</CardTitle>
              <CardDescription>How notifications are delivered.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {[
                { channel: 'In-App', status: 'Active' },
                { channel: 'Email', status: 'Active' },
                { channel: 'SMS', status: 'Inactive' },
                { channel: 'Push (Mobile)', status: 'Active' },
              ].map((c) => (
                <div
                  key={c.channel}
                  className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
                >
                  <span className="text-sm font-medium">{c.channel}</span>
                  <Badge variant={c.status === 'Active' ? 'success' : 'secondary'}>
                    {c.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'security' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="size-4" /> Security Settings
              </CardTitle>
              <CardDescription>Authentication and access control.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Session Timeout</label>
                <Input defaultValue="30 minutes" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Password Policy</label>
                <Input defaultValue="Minimum 12 characters, mixed case + numbers" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">Two-Factor Authentication</label>
                <Input defaultValue="Enabled for all users" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Audit Log</CardTitle>
              <CardDescription>Recent security events.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {[
                { event: 'Admin login', user: 'Dr. Alan Whitmore', time: '2 min ago' },
                { event: 'Password changed', user: 'Nurse Karen Blake', time: '1 hr ago' },
                { event: 'Export patient data', user: 'Dr. Sarah Chen', time: '3 hr ago' },
                { event: 'New user created', user: 'System Admin', time: '5 hr ago' },
              ].map((e, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-medium">{e.event}</p>
                    <p className="text-xs text-muted-foreground">{e.user}</p>
                  </div>
                  <span className="text-xs text-muted-foreground/70">{e.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'appearance' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
              <CardDescription>Customize the look and feel of the dashboard.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="grid grid-cols-3 gap-2">
                {['Light', 'Dark', 'System'].map((theme) => (
                  <button
                    key={theme}
                    className={cn(
                      'rounded-xl border border-border p-4 text-center text-sm font-medium transition-colors',
                      theme === 'System'
                        ? 'bg-primary/10 text-primary border-primary/30'
                        : 'hover:bg-muted/50',
                    )}
                  >
                    {theme}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Display Options</CardTitle>
              <CardDescription>Layout and display preferences.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {[
                { label: 'Compact sidebar', enabled: false },
                { label: 'Show breadcrumbs', enabled: true },
                { label: 'Animate transitions', enabled: true },
                { label: 'Reduce motion', enabled: false },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between rounded-lg border border-border px-4 py-3"
                >
                  <span className="text-sm">{item.label}</span>
                  <Badge variant={item.enabled ? 'success' : 'secondary'}>
                    {item.enabled ? 'On' : 'Off'}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
