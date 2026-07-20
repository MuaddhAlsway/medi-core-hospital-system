import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Stethoscope,
  FileText,
  FlaskConical,
  ScanLine,
  Pill,
  Receipt,
  ShieldCheck,
  BedDouble,
  Video,
  UserCog,
  BarChart3,
  Sparkles,
  Bell,
  ClipboardList,
  FolderOpen,
  Monitor,
  UserRound,
  Clock,
  TrendingUp,
  ActivitySquare,
  TestTube,
  GitBranch,
  Settings,
  type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  title: string
  href: string
  icon: LucideIcon
  badge?: string
  permission?: string
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

export const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { title: 'Dashboard', href: '/', icon: LayoutDashboard },
      { title: 'Command Center', href: '/command-center', icon: Monitor, permission: 'reports:view' },
      { title: 'AI Assistant', href: '/ai-assistant', icon: Sparkles, badge: 'New', permission: 'ai_copilot:access' },
      { title: 'Reports', href: '/reports', icon: BarChart3, permission: 'reports:view' },
      { title: 'Analytics', href: '/analytics', icon: TrendingUp, permission: 'reports:view' },
    ],
  },
  {
    label: 'Clinical',
    items: [
      { title: 'Patients', href: '/patients', icon: Users, permission: 'patients:view' },
      { title: 'Appointments', href: '/appointments', icon: CalendarDays, badge: '18', permission: 'appointments:view' },
      { title: 'Doctors', href: '/doctors', icon: Stethoscope, permission: 'doctors:view' },
      { title: 'EMR', href: '/emr', icon: FileText, permission: 'emr:view' },
      { title: 'Laboratory', href: '/laboratory', icon: FlaskConical, permission: 'lab:view' },
      { title: 'Radiology', href: '/radiology', icon: ScanLine, permission: 'radiology:view' },
      { title: 'Telemedicine', href: '/telemedicine', icon: Video, permission: 'telemedicine:access' },
      { title: 'Documents', href: '/documents', icon: FolderOpen, permission: 'documents:view' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { title: 'Pharmacy', href: '/pharmacy', icon: Pill, permission: 'pharmacy:view' },
      { title: 'Beds & Wards', href: '/beds', icon: BedDouble, permission: 'beds:view' },
      { title: 'Billing', href: '/billing', icon: Receipt, permission: 'billing:view' },
      { title: 'Insurance', href: '/insurance', icon: ShieldCheck, permission: 'claims:view' },
      { title: 'Staff', href: '/staff', icon: UserCog, permission: 'staff:view' },
      { title: 'Scheduling', href: '/scheduling', icon: Clock, permission: 'appointments:view' },
      { title: 'Patient Portal', href: '/portal', icon: UserRound, permission: 'patients:view' },
    ],
  },
  {
    label: 'System',
    items: [
      { title: 'RBAC', href: '/rbac', icon: Settings, permission: 'rbac:manage' },
      { title: 'Audit Log', href: '/audit', icon: ClipboardList, permission: 'audit:view' },
      { title: 'Notifications', href: '/notifications', icon: Bell },
      { title: 'Observability', href: '/observability', icon: ActivitySquare, permission: 'settings:manage' },
      { title: 'Settings', href: '/settings', icon: Settings, permission: 'settings:manage' },
    ],
  },
]

export const clinicalNavGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { title: 'Dashboard', href: '/doctor-dashboard', icon: LayoutDashboard },
      { title: 'AI Assistant', href: '/ai-assistant', icon: Sparkles, badge: 'New', permission: 'ai_copilot:access' },
    ],
  },
  {
    label: 'Clinical',
    items: [
      { title: 'My Patients', href: '/patients', icon: Users, permission: 'patients:view' },
      { title: 'Appointments', href: '/appointments', icon: CalendarDays, permission: 'appointments:view' },
      { title: 'EMR', href: '/emr', icon: FileText, permission: 'emr:view' },
      { title: 'Laboratory', href: '/laboratory', icon: FlaskConical, permission: 'lab:view' },
      { title: 'Radiology', href: '/radiology', icon: ScanLine, permission: 'radiology:view' },
      { title: 'Documents', href: '/documents', icon: FolderOpen, permission: 'documents:view' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { title: 'Beds & Wards', href: '/beds', icon: BedDouble, permission: 'beds:view' },
      { title: 'Scheduling', href: '/scheduling', icon: Clock, permission: 'appointments:view' },
      { title: 'Portal', href: '/portal', icon: UserRound, permission: 'patients:view' },
    ],
  },
  {
    label: 'Account',
    items: [
      { title: 'Notifications', href: '/notifications', icon: Bell },
    ],
  },
]

export const flatNav = navGroups.flatMap((g) => g.items)
