'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type PermissionsState = {
  userId: string
  roles: string[]
  permissions: string[]
  setUser: (userId: string) => Promise<void>
  hasPermission: (permission: string) => boolean
  hasAnyPermission: (permissions: string[]) => boolean
}

export const usePermissions = create<PermissionsState>()(
  persist(
    (set, get) => ({
      userId: 'U-001',
      roles: ['admin'],
      permissions: [],
      setUser: async (userId: string) => {
        try {
          const res = await fetch(`/api/rbac?userId=${userId}`)
          const data = await res.json()
          set({
            userId,
            roles: data.roles ?? [],
            permissions: data.permissions ?? [],
          })
        } catch {
          set({ userId, roles: [], permissions: [] })
        }
      },
      hasPermission: (permission: string) => {
        const { permissions, roles } = get()
        if (roles.includes('admin')) return true
        return permissions.includes(permission)
      },
      hasAnyPermission: (perms: string[]) => {
        const { permissions, roles } = get()
        if (roles.includes('admin')) return true
        return perms.some((p) => permissions.includes(p))
      },
    }),
    { name: 'medicore-permissions' },
  ),
)
