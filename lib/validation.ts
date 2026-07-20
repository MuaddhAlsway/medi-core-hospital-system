import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  role: z.string().min(1, 'Role is required'),
  specialty: z.string().optional(),
  department: z.string().optional(),
  license_number: z.string().optional(),
  phone: z.string().optional(),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
})

export const patientCreateSchema = z.object({
  name: z.string().min(1),
  age: z.number().int().positive(),
  gender: z.enum(['Male', 'Female']),
  department: z.string().min(1),
  physician: z.string().min(1),
  status: z.enum(['Admitted', 'Outpatient', 'Discharged', 'Critical']).optional().default('Admitted'),
  blood_type: z.string().optional(),
  insurance: z.string().optional(),
  risk: z.enum(['Low', 'Moderate', 'High']).optional().default('Low'),
})

export const appointmentCreateSchema = z.object({
  patient: z.string().min(1),
  doctor: z.string().min(1),
  time: z.string().min(1),
  duration: z.number().int().positive().optional().default(30),
  type: z.string().min(1),
  status: z.enum(['Confirmed', 'Checked In', 'In Progress', 'Completed', 'Cancelled']).optional().default('Confirmed'),
  room: z.string().optional().default('TBD'),
})
