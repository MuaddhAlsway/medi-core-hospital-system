'use client'

import { useState, useEffect } from 'react'
import { API_BASE } from '@/lib/api-base'
import { Shield, Edit, Save, UserCog, Key } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/dashboard/page-header'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { Tabs } from '@/components/ui/tabs'
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from '@/components/ui/table'

const ROLE_NAMES: Record<string, string> = {
  admin: 'Admin', doctor: 'Doctor', nurse: 'Nurse', receptionist: 'Receptionist',
  lab_tech: 'Lab Technician', radiology_tech: 'Radiology Tech',
  pharmacist: 'Pharmacist', billing: 'Billing Staff', viewer: 'Viewer',
}

export default function RbacPage() {
  const [roles, setRoles] = useState<any[]>([])
  const [permissions, setPermissions] = useState<any[]>([])
  const [rolePermissions, setRolePermissions] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [tab, setTab] = useState('users')
  const [showRolePermDialog, setShowRolePermDialog] = useState(false)
  const [selectedRoleId, setSelectedRoleId] = useState('')
  const [searchUser, setSearchUser] = useState('')

  useEffect(() => { fetchAll() }, [])

  const fetchAll = async () => {
    const [r, u] = await Promise.all([
      fetch(API_BASE + '/api/rbac/roles').then((x) => x.json()),
      fetch(API_BASE + '/api/rbac/users').then((x) => x.json()),
    ])
    setRoles(r.roles)
    setPermissions(r.permissions)
    setRolePermissions(r.rolePermissions)
    setUsers(u)
  }

  const assignRole = async (userId: string, roleId: string) => {
    await fetch(API_BASE + '/api/rbac', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, roleId }),
    })
    fetchAll()
  }

  const togglePermission = async (roleId: string, permissionId: string, has: boolean) => {
    await fetch(API_BASE + '/api/rbac', {
      method: has ? 'DELETE' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId, permissionId }),
    })
    fetchAll()
  }

  const filteredUsers = searchUser
    ? users.filter((u) => u.name?.toLowerCase().includes(searchUser.toLowerCase()))
    : users

  return (
    <>
      <PageHeader title="Role-Based Access Control" description="Manage user roles and system permissions." />

      <Tabs
        tabs={[
          { value: 'users', label: 'Users' },
          { value: 'permissions', label: 'Permissions' },
        ]}
        value={tab}
        onValueChange={setTab}
        className="mb-4"
      />

      {tab === 'users' && (
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>User Role Assignments</CardTitle>
            <Input
              placeholder="Search users…"
              className="max-w-xs"
              value={searchUser}
              onChange={(e) => setSearchUser(e.target.value)}
            />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Current Role</TableHead>
                  <TableHead className="w-48">Assign Role</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{u.name ?? u.id}</p>
                        <p className="text-xs text-muted-foreground">{u.id}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge>{ROLE_NAMES[u.role_id] ?? u.role_id ?? 'Unassigned'}</Badge>
                    </TableCell>
                    <TableCell>
                      <Select
                        options={roles.map((r: any) => ({ value: r.id, label: r.name }))}
                        value={u.role_id ?? ''}
                        onChange={(v) => assignRole(u.id, v)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {tab === 'permissions' && (
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Role Permissions</CardTitle>
            <Button size="sm" onClick={() => { setSelectedRoleId(roles[0]?.id ?? ''); setShowRolePermDialog(true) }}>
              <Edit className="size-4" /> Edit Role
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Role</TableHead>
                  {permissions.slice(0, 8).map((p: any) => (
                    <TableHead key={p.id} className="text-xs text-center">{p.name}</TableHead>
                  ))}
                  <TableHead className="text-center">…more</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((role: any) => (
                  <TableRow key={role.id}>
                    <TableCell className="font-medium">{role.name}</TableCell>
                    {permissions.slice(0, 8).map((p: any) => {
                      const has = rolePermissions.some((rp: any) => rp.role_id === role.id && rp.permission_id === p.id)
                      return (
                        <TableCell key={p.id} className="text-center">
                          <span className={`inline-flex size-5 items-center justify-center rounded-full text-xs ${has ? 'bg-emerald-500/20 text-emerald-600' : 'bg-muted text-muted-foreground/40'}`}>
                            {has ? '✓' : '—'}
                          </span>
                        </TableCell>
                      )
                    })}
                    <TableCell className="text-center text-muted-foreground text-xs">
                      <Button variant="ghost" size="icon-xs" onClick={() => { setSelectedRoleId(role.id); setShowRolePermDialog(true) }}>
                        <Edit className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Dialog
        open={showRolePermDialog}
        onClose={() => setShowRolePermDialog(false)}
        title={`Permissions — ${ROLE_NAMES[selectedRoleId] ?? selectedRoleId}`}
      >
        <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
          {permissions.map((p: any) => {
            const has = rolePermissions.some((rp: any) => rp.role_id === selectedRoleId && rp.permission_id === p.id)
            return (
              <label key={p.id} className="flex items-center gap-3 rounded-lg border p-2.5 cursor-pointer hover:bg-muted/50">
                <input
                  type="checkbox"
                  checked={has}
                  onChange={() => togglePermission(selectedRoleId, p.id, has)}
                  className="size-4 accent-primary"
                />
                <div>
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.description} ({p.category})</p>
                </div>
              </label>
            )
          })}
        </div>
        <Button className="mt-4 w-full" onClick={() => setShowRolePermDialog(false)}>
          <Save className="size-4" /> Done
        </Button>
      </Dialog>
    </>
  )
}
