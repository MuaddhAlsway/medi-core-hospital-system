'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Stethoscope, UserPlus, Eye, EyeOff, AlertCircle } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const ROLES = [
  { value: 'doctor', label: 'Doctor' },
  { value: 'nurse', label: 'Nurse' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'pharmacist', label: 'Pharmacist' },
  { value: 'lab_technician', label: 'Lab Technician' },
  { value: 'radiologist', label: 'Radiologist' },
  { value: 'finance_officer', label: 'Finance Officer' },
  { value: 'cmo', label: 'Chief Medical Officer' },
]

const DEPARTMENTS = [
  'Cardiology', 'Oncology', 'Neurology', 'Orthopedics', 'Pediatrics',
  'Obstetrics', 'Dermatology', 'Endocrinology', 'Gastroenterology',
  'Pulmonology', 'Nephrology', 'General', 'Emergency', 'ICU',
]

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    role: 'doctor', specialty: '', department: '', license_number: '', phone: '',
  })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { register } = useAuth()
  const router = useRouter()

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setBusy(true)
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        specialty: form.specialty,
        department: form.department,
        license_number: form.license_number,
        phone: form.phone,
      })
      router.push('/')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-50 to-slate-100 p-4">
      <Card className="w-full max-w-lg shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-primary/10">
            <Stethoscope className="size-7 text-primary" />
          </div>
          <CardTitle className="text-2xl">Create Account</CardTitle>
          <CardDescription>Join MediCore Hospital as a healthcare professional</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-medium block mb-1">Full Name *</label>
                <Input placeholder="Dr. John Smith" value={form.name} onChange={(e) => update('name', e.target.value)} required />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium block mb-1">Email *</label>
                <Input type="email" placeholder="john.smith@hospital.com" value={form.email} onChange={(e) => update('email', e.target.value)} required />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Password *</label>
                <div className="relative">
                  <Input type={showPw ? 'text' : 'password'} placeholder="Min 6 characters" value={form.password} onChange={(e) => update('password', e.target.value)} required />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Confirm Password *</label>
                <Input type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} required />
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-sm font-medium mb-3 text-muted-foreground">Professional Information</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1">Role *</label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" value={form.role} onChange={(e) => update('role', e.target.value)} required>
                    {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Department</label>
                  <select className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" value={form.department} onChange={(e) => update('department', e.target.value)}>
                    <option value="">Select department</option>
                    {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">Specialty</label>
                  <Input placeholder="e.g. Interventional Cardiology" value={form.specialty} onChange={(e) => update('specialty', e.target.value)} />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1">License Number</label>
                  <Input placeholder="e.g. MED-12345" value={form.license_number} onChange={(e) => update('license_number', e.target.value)} />
                </div>
                <div className="col-span-2">
                  <label className="text-sm font-medium block mb-1">Phone</label>
                  <Input type="tel" placeholder="+1 (555) 123-4567" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
                </div>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                <AlertCircle className="size-4 shrink-0" />
                {error}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? 'Creating Account…' : <><UserPlus className="size-4 mr-2" /> Create Account</>}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-primary font-medium hover:underline">Sign In</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
