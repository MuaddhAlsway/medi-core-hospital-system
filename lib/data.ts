// Realistic mock data for the MediCore hospital management platform.

export const revenueTrend = [
  { month: 'Jan', revenue: 2.42, expenses: 1.61, claims: 0.72 },
  { month: 'Feb', revenue: 2.58, expenses: 1.7, claims: 0.81 },
  { month: 'Mar', revenue: 2.81, expenses: 1.74, claims: 0.9 },
  { month: 'Apr', revenue: 2.66, expenses: 1.79, claims: 0.86 },
  { month: 'May', revenue: 3.02, expenses: 1.86, claims: 1.02 },
  { month: 'Jun', revenue: 3.31, expenses: 1.92, claims: 1.14 },
  { month: 'Jul', revenue: 3.18, expenses: 1.95, claims: 1.09 },
  { month: 'Aug', revenue: 3.49, expenses: 2.01, claims: 1.21 },
  { month: 'Sep', revenue: 3.72, expenses: 2.08, claims: 1.3 },
  { month: 'Oct', revenue: 3.61, expenses: 2.12, claims: 1.26 },
  { month: 'Nov', revenue: 3.95, expenses: 2.18, claims: 1.38 },
  { month: 'Dec', revenue: 4.21, expenses: 2.24, claims: 1.47 },
]

export const admissionsTrend = [
  { day: 'Mon', inpatient: 42, outpatient: 128, emergency: 31 },
  { day: 'Tue', inpatient: 38, outpatient: 142, emergency: 27 },
  { day: 'Wed', inpatient: 45, outpatient: 151, emergency: 34 },
  { day: 'Thu', inpatient: 41, outpatient: 139, emergency: 29 },
  { day: 'Fri', inpatient: 52, outpatient: 168, emergency: 38 },
  { day: 'Sat', inpatient: 61, outpatient: 96, emergency: 47 },
  { day: 'Sun', inpatient: 55, outpatient: 74, emergency: 43 },
]

export const departmentUtilization = [
  { department: 'Cardiology', utilization: 87 },
  { department: 'Neurology', utilization: 74 },
  { department: 'Orthopedics', utilization: 68 },
  { department: 'Pediatrics', utilization: 81 },
  { department: 'Oncology', utilization: 92 },
  { department: 'Emergency', utilization: 95 },
]

export const patientDemographics = [
  { name: '0-17', value: 18, fill: 'var(--color-chart-1)' },
  { name: '18-34', value: 24, fill: 'var(--color-chart-2)' },
  { name: '35-54', value: 31, fill: 'var(--color-chart-3)' },
  { name: '55-74', value: 19, fill: 'var(--color-chart-4)' },
  { name: '75+', value: 8, fill: 'var(--color-chart-5)' },
]

export const claimsStatus = [
  { name: 'Approved', value: 1284, fill: 'var(--color-chart-3)' },
  { name: 'Pending', value: 342, fill: 'var(--color-chart-4)' },
  { name: 'Denied', value: 96, fill: 'var(--color-chart-5)' },
  { name: 'In Review', value: 178, fill: 'var(--color-chart-2)' },
]

export type Kpi = {
  label: string
  value: string
  delta: number
  trend: 'up' | 'down'
  spark: number[]
  intent: 'primary' | 'success' | 'warning' | 'info'
}

export const kpis: Kpi[] = [
  {
    label: 'Total Revenue',
    value: '$4.21M',
    delta: 6.8,
    trend: 'up',
    spark: [18, 22, 20, 27, 25, 31, 34, 42],
    intent: 'primary',
  },
  {
    label: 'Active Patients',
    value: '12,847',
    delta: 3.2,
    trend: 'up',
    spark: [30, 32, 31, 36, 40, 38, 44, 47],
    intent: 'info',
  },
  {
    label: 'Bed Occupancy',
    value: '82.4%',
    delta: 1.9,
    trend: 'up',
    spark: [70, 72, 74, 73, 78, 80, 81, 82],
    intent: 'warning',
  },
  {
    label: 'Avg. Wait Time',
    value: '14 min',
    delta: 8.1,
    trend: 'down',
    spark: [24, 22, 21, 19, 18, 16, 15, 14],
    intent: 'success',
  },
]

export type Alert = {
  id: string
  title: string
  detail: string
  time: string
  severity: 'critical' | 'warning' | 'info'
}

export const alerts: Alert[] = [
  {
    id: 'AL-4821',
    title: 'ICU Bed 4 — Vitals Critical',
    detail: 'Patient O2 saturation dropped to 88%. Rapid response paged.',
    time: '2 min ago',
    severity: 'critical',
  },
  {
    id: 'AL-4820',
    title: 'Pharmacy — Low Stock',
    detail: 'Amoxicillin 500mg below reorder threshold (42 units left).',
    time: '18 min ago',
    severity: 'warning',
  },
  {
    id: 'AL-4818',
    title: 'Lab Results Ready',
    detail: 'CBC panel for Michael Torres flagged for physician review.',
    time: '34 min ago',
    severity: 'info',
  },
  {
    id: 'AL-4815',
    title: 'Insurance Claim Denied',
    detail: 'Claim #INS-99213 denied by BlueCross — resubmission required.',
    time: '1 hr ago',
    severity: 'warning',
  },
]

export type Patient = {
  id: string
  name: string
  age: number
  gender: 'Male' | 'Female'
  mrn: string
  department: string
  physician: string
  status: 'Admitted' | 'Outpatient' | 'Discharged' | 'Critical'
  bloodType: string
  insurance: string
  lastVisit: string
  risk: 'Low' | 'Moderate' | 'High'
}

export const patients: Patient[] = [
  { id: 'P-10231', name: 'Emma Richardson', age: 34, gender: 'Female', mrn: 'MRN-889201', department: 'Cardiology', physician: 'Dr. Sarah Chen', status: 'Admitted', bloodType: 'A+', insurance: 'BlueCross', lastVisit: '2026-07-14', risk: 'Moderate' },
  { id: 'P-10232', name: 'Michael Torres', age: 58, gender: 'Male', mrn: 'MRN-889202', department: 'Oncology', physician: 'Dr. James Patel', status: 'Critical', bloodType: 'O-', insurance: 'Aetna', lastVisit: '2026-07-16', risk: 'High' },
  { id: 'P-10233', name: 'Sofia Nguyen', age: 27, gender: 'Female', mrn: 'MRN-889203', department: 'Obstetrics', physician: 'Dr. Amelia Ross', status: 'Outpatient', bloodType: 'B+', insurance: 'UnitedHealth', lastVisit: '2026-07-15', risk: 'Low' },
  { id: 'P-10234', name: 'David Okafor', age: 45, gender: 'Male', mrn: 'MRN-889204', department: 'Orthopedics', physician: 'Dr. Liam Wright', status: 'Admitted', bloodType: 'AB+', insurance: 'Cigna', lastVisit: '2026-07-13', risk: 'Moderate' },
  { id: 'P-10235', name: 'Olivia Martins', age: 71, gender: 'Female', mrn: 'MRN-889205', department: 'Neurology', physician: 'Dr. Noah Kim', status: 'Admitted', bloodType: 'A-', insurance: 'Medicare', lastVisit: '2026-07-12', risk: 'High' },
  { id: 'P-10236', name: 'Lucas Bennett', age: 9, gender: 'Male', mrn: 'MRN-889206', department: 'Pediatrics', physician: 'Dr. Maya Singh', status: 'Outpatient', bloodType: 'O+', insurance: 'BlueCross', lastVisit: '2026-07-16', risk: 'Low' },
  { id: 'P-10237', name: 'Isabella Rossi', age: 39, gender: 'Female', mrn: 'MRN-889207', department: 'Dermatology', physician: 'Dr. Ethan Cole', status: 'Discharged', bloodType: 'B-', insurance: 'Aetna', lastVisit: '2026-07-10', risk: 'Low' },
  { id: 'P-10238', name: 'William Chen', age: 63, gender: 'Male', mrn: 'MRN-889208', department: 'Cardiology', physician: 'Dr. Sarah Chen', status: 'Critical', bloodType: 'A+', insurance: 'Medicare', lastVisit: '2026-07-16', risk: 'High' },
  { id: 'P-10239', name: 'Grace Adeyemi', age: 52, gender: 'Female', mrn: 'MRN-889209', department: 'Endocrinology', physician: 'Dr. Ava Morgan', status: 'Outpatient', bloodType: 'O+', insurance: 'Cigna', lastVisit: '2026-07-15', risk: 'Moderate' },
  { id: 'P-10240', name: 'Henry Foster', age: 48, gender: 'Male', mrn: 'MRN-889210', department: 'Gastroenterology', physician: 'Dr. Oliver Reed', status: 'Admitted', bloodType: 'AB-', insurance: 'UnitedHealth', lastVisit: '2026-07-14', risk: 'Moderate' },
  { id: 'P-10241', name: 'Chloe Dubois', age: 31, gender: 'Female', mrn: 'MRN-889211', department: 'Pulmonology', physician: 'Dr. Sophia Lee', status: 'Outpatient', bloodType: 'A+', insurance: 'BlueCross', lastVisit: '2026-07-16', risk: 'Low' },
  { id: 'P-10242', name: 'Benjamin Silva', age: 67, gender: 'Male', mrn: 'MRN-889212', department: 'Nephrology', physician: 'Dr. Lucas Grant', status: 'Admitted', bloodType: 'O-', insurance: 'Medicare', lastVisit: '2026-07-11', risk: 'High' },
]

export type Doctor = {
  id: string
  name: string
  specialty: string
  department: string
  status: 'Available' | 'In Surgery' | 'On Rounds' | 'Off Duty'
  rating: number
  patients: number
  experience: number
  shift: string
}

export const doctors: Doctor[] = [
  { id: 'D-201', name: 'Dr. Sarah Chen', specialty: 'Interventional Cardiology', department: 'Cardiology', status: 'Available', rating: 4.9, patients: 214, experience: 14, shift: '08:00 – 16:00' },
  { id: 'D-202', name: 'Dr. James Patel', specialty: 'Medical Oncology', department: 'Oncology', status: 'On Rounds', rating: 4.8, patients: 187, experience: 18, shift: '07:00 – 15:00' },
  { id: 'D-203', name: 'Dr. Amelia Ross', specialty: 'Obstetrics & Gynecology', department: 'Obstetrics', status: 'In Surgery', rating: 4.9, patients: 156, experience: 11, shift: '06:00 – 14:00' },
  { id: 'D-204', name: 'Dr. Liam Wright', specialty: 'Orthopedic Surgery', department: 'Orthopedics', status: 'Available', rating: 4.7, patients: 143, experience: 16, shift: '09:00 – 17:00' },
  { id: 'D-205', name: 'Dr. Noah Kim', specialty: 'Neurology', department: 'Neurology', status: 'Off Duty', rating: 4.8, patients: 121, experience: 13, shift: 'Off' },
  { id: 'D-206', name: 'Dr. Maya Singh', specialty: 'Pediatrics', department: 'Pediatrics', status: 'Available', rating: 5.0, patients: 198, experience: 9, shift: '08:00 – 16:00' },
  { id: 'D-207', name: 'Dr. Ava Morgan', specialty: 'Endocrinology', department: 'Endocrinology', status: 'On Rounds', rating: 4.6, patients: 109, experience: 12, shift: '10:00 – 18:00' },
  { id: 'D-208', name: 'Dr. Oliver Reed', specialty: 'Gastroenterology', department: 'Gastroenterology', status: 'Available', rating: 4.7, patients: 132, experience: 15, shift: '08:00 – 16:00' },
]

export type Appointment = {
  id: string
  patient: string
  doctor: string
  time: string
  duration: number
  type: string
  status: 'Confirmed' | 'Checked In' | 'In Progress' | 'Completed' | 'Cancelled'
  room: string
}

export const appointments: Appointment[] = [
  { id: 'A-501', patient: 'Emma Richardson', doctor: 'Dr. Sarah Chen', time: '09:00', duration: 30, type: 'Follow-up', status: 'Completed', room: 'C-201' },
  { id: 'A-502', patient: 'Sofia Nguyen', doctor: 'Dr. Amelia Ross', time: '09:30', duration: 45, type: 'Prenatal', status: 'In Progress', room: 'OB-104' },
  { id: 'A-503', patient: 'Lucas Bennett', doctor: 'Dr. Maya Singh', time: '10:15', duration: 30, type: 'Vaccination', status: 'Checked In', room: 'P-110' },
  { id: 'A-504', patient: 'Grace Adeyemi', doctor: 'Dr. Ava Morgan', time: '11:00', duration: 30, type: 'Consultation', status: 'Confirmed', room: 'E-302' },
  { id: 'A-505', patient: 'Henry Foster', doctor: 'Dr. Oliver Reed', time: '11:45', duration: 60, type: 'Endoscopy', status: 'Confirmed', room: 'G-208' },
  { id: 'A-506', patient: 'Chloe Dubois', doctor: 'Dr. Sophia Lee', time: '13:30', duration: 30, type: 'Follow-up', status: 'Confirmed', room: 'PU-115' },
  { id: 'A-507', patient: 'David Okafor', doctor: 'Dr. Liam Wright', time: '14:15', duration: 45, type: 'Post-op', status: 'Cancelled', room: 'O-220' },
  { id: 'A-508', patient: 'Isabella Rossi', doctor: 'Dr. Ethan Cole', time: '15:00', duration: 30, type: 'Skin Check', status: 'Confirmed', room: 'D-118' },
]

export const scheduleHours = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00']

export type Medicine = {
  id: string
  name: string
  category: string
  stock: number
  reorder: number
  unit: string
  expiry: string
  price: number
  status: 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expiring Soon'
}

export const medicines: Medicine[] = [
  { id: 'M-01', name: 'Amoxicillin 500mg', category: 'Antibiotic', stock: 42, reorder: 100, unit: 'capsules', expiry: '2027-03', price: 0.35, status: 'Low Stock' },
  { id: 'M-02', name: 'Atorvastatin 20mg', category: 'Statin', stock: 860, reorder: 200, unit: 'tablets', expiry: '2027-08', price: 0.22, status: 'In Stock' },
  { id: 'M-03', name: 'Metformin 850mg', category: 'Antidiabetic', stock: 1240, reorder: 300, unit: 'tablets', expiry: '2026-09', price: 0.18, status: 'Expiring Soon' },
  { id: 'M-04', name: 'Salbutamol Inhaler', category: 'Bronchodilator', stock: 0, reorder: 50, unit: 'units', expiry: '2027-01', price: 6.4, status: 'Out of Stock' },
  { id: 'M-05', name: 'Omeprazole 40mg', category: 'PPI', stock: 520, reorder: 150, unit: 'capsules', expiry: '2027-05', price: 0.29, status: 'In Stock' },
  { id: 'M-06', name: 'Lisinopril 10mg', category: 'ACE Inhibitor', stock: 78, reorder: 120, unit: 'tablets', expiry: '2026-08', price: 0.19, status: 'Low Stock' },
  { id: 'M-07', name: 'Insulin Glargine', category: 'Antidiabetic', stock: 210, reorder: 60, unit: 'vials', expiry: '2026-10', price: 24.5, status: 'In Stock' },
  { id: 'M-08', name: 'Morphine Sulfate 10mg', category: 'Analgesic', stock: 34, reorder: 40, unit: 'ampoules', expiry: '2027-02', price: 1.85, status: 'Low Stock' },
]

export type LabTest = {
  id: string
  patient: string
  test: string
  ordered: string
  priority: 'Routine' | 'Urgent' | 'STAT'
  status: 'Collected' | 'Processing' | 'Completed' | 'Pending'
  sample: string
}

export const labTests: LabTest[] = [
  { id: 'L-9001', patient: 'Michael Torres', test: 'Complete Blood Count', ordered: '08:12', priority: 'STAT', status: 'Completed', sample: 'Blood' },
  { id: 'L-9002', patient: 'Olivia Martins', test: 'Lipid Panel', ordered: '08:40', priority: 'Routine', status: 'Processing', sample: 'Blood' },
  { id: 'L-9003', patient: 'William Chen', test: 'Troponin I', ordered: '09:05', priority: 'STAT', status: 'Completed', sample: 'Blood' },
  { id: 'L-9004', patient: 'Grace Adeyemi', test: 'HbA1c', ordered: '09:22', priority: 'Routine', status: 'Collected', sample: 'Blood' },
  { id: 'L-9005', patient: 'Henry Foster', test: 'Liver Function', ordered: '09:48', priority: 'Urgent', status: 'Pending', sample: 'Blood' },
  { id: 'L-9006', patient: 'Chloe Dubois', test: 'Urinalysis', ordered: '10:10', priority: 'Routine', status: 'Processing', sample: 'Urine' },
  { id: 'L-9007', patient: 'Benjamin Silva', test: 'Creatinine / eGFR', ordered: '10:31', priority: 'Urgent', status: 'Completed', sample: 'Blood' },
]

export type RadiologyStudy = {
  id: string
  patient: string
  modality: 'X-Ray' | 'CT' | 'MRI' | 'Ultrasound'
  bodyPart: string
  status: 'Scheduled' | 'Acquired' | 'Reported' | 'Reviewed'
  radiologist: string
  date: string
}

export const radiologyStudies: RadiologyStudy[] = [
  { id: 'R-3001', patient: 'David Okafor', modality: 'MRI', bodyPart: 'Right Knee', status: 'Reported', radiologist: 'Dr. Elena Voss', date: '2026-07-16' },
  { id: 'R-3002', patient: 'William Chen', modality: 'CT', bodyPart: 'Chest', status: 'Acquired', radiologist: 'Dr. Elena Voss', date: '2026-07-16' },
  { id: 'R-3003', patient: 'Olivia Martins', modality: 'CT', bodyPart: 'Brain', status: 'Reviewed', radiologist: 'Dr. Marcus Hale', date: '2026-07-15' },
  { id: 'R-3004', patient: 'Sofia Nguyen', modality: 'Ultrasound', bodyPart: 'Abdomen', status: 'Reported', radiologist: 'Dr. Priya Nair', date: '2026-07-16' },
  { id: 'R-3005', patient: 'Emma Richardson', modality: 'X-Ray', bodyPart: 'Chest', status: 'Scheduled', radiologist: 'Dr. Marcus Hale', date: '2026-07-17' },
]

export type Invoice = {
  id: string
  patient: string
  amount: number
  paid: number
  date: string
  status: 'Paid' | 'Partial' | 'Overdue' | 'Pending'
  method: string
}

export const invoices: Invoice[] = [
  { id: 'INV-77201', patient: 'Emma Richardson', amount: 4820, paid: 4820, date: '2026-07-14', status: 'Paid', method: 'Insurance' },
  { id: 'INV-77202', patient: 'Michael Torres', amount: 18940, paid: 12000, date: '2026-07-16', status: 'Partial', method: 'Insurance + Card' },
  { id: 'INV-77203', patient: 'David Okafor', amount: 9650, paid: 0, date: '2026-07-13', status: 'Pending', method: 'Insurance' },
  { id: 'INV-77204', patient: 'Olivia Martins', amount: 22100, paid: 0, date: '2026-07-02', status: 'Overdue', method: 'Medicare' },
  { id: 'INV-77205', patient: 'Grace Adeyemi', amount: 640, paid: 640, date: '2026-07-15', status: 'Paid', method: 'Card' },
  { id: 'INV-77206', patient: 'Benjamin Silva', amount: 15320, paid: 7660, date: '2026-07-11', status: 'Partial', method: 'Medicare' },
]

export type Claim = {
  id: string
  patient: string
  payer: string
  amount: number
  submitted: string
  status: 'Approved' | 'Pending' | 'Denied' | 'In Review'
}

export const claims: Claim[] = [
  { id: 'CLM-99210', patient: 'Emma Richardson', payer: 'BlueCross', amount: 4820, submitted: '2026-07-14', status: 'Approved' },
  { id: 'CLM-99211', patient: 'Michael Torres', payer: 'Aetna', amount: 18940, submitted: '2026-07-16', status: 'In Review' },
  { id: 'CLM-99212', patient: 'David Okafor', payer: 'Cigna', amount: 9650, submitted: '2026-07-13', status: 'Pending' },
  { id: 'CLM-99213', patient: 'Olivia Martins', payer: 'Medicare', amount: 22100, submitted: '2026-07-02', status: 'Denied' },
  { id: 'CLM-99214', patient: 'Benjamin Silva', payer: 'Medicare', amount: 15320, submitted: '2026-07-11', status: 'Approved' },
]

export type Ward = {
  id: string
  name: string
  total: number
  occupied: number
  type: 'General' | 'ICU' | 'Emergency' | 'Maternity' | 'Pediatric'
}

export const wards: Ward[] = [
  { id: 'W-A', name: 'General Ward A', total: 40, occupied: 33, type: 'General' },
  { id: 'W-B', name: 'General Ward B', total: 40, occupied: 29, type: 'General' },
  { id: 'W-ICU', name: 'Intensive Care Unit', total: 16, occupied: 14, type: 'ICU' },
  { id: 'W-ER', name: 'Emergency Department', total: 24, occupied: 21, type: 'Emergency' },
  { id: 'W-MAT', name: 'Maternity Ward', total: 20, occupied: 12, type: 'Maternity' },
  { id: 'W-PED', name: 'Pediatric Ward', total: 24, occupied: 17, type: 'Pediatric' },
]

// Bed grid for the ICU floor plan
export const icuBeds = Array.from({ length: 16 }, (_, i) => {
  const occupiedIds = [0, 1, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15]
  const criticalIds = [1, 5, 8, 13]
  const id = i
  const occupied = occupiedIds.includes(id)
  return {
    bed: `ICU-${String(i + 1).padStart(2, '0')}`,
    status: !occupied ? 'available' : criticalIds.includes(id) ? 'critical' : 'occupied',
    patient: occupied ? patients[i % patients.length]?.name ?? 'Occupied' : null,
  } as { bed: string; status: 'available' | 'occupied' | 'critical'; patient: string | null }
})

export type Staff = {
  id: string
  name: string
  role: string
  department: string
  status: 'Active' | 'On Leave' | 'Break'
  attendance: number
  salary: number
}

export const staff: Staff[] = [
  { id: 'S-401', name: 'Nurse Karen Blake', role: 'Head Nurse', department: 'ICU', status: 'Active', attendance: 98, salary: 82000 },
  { id: 'S-402', name: 'Nurse Tomas Vega', role: 'Registered Nurse', department: 'Emergency', status: 'Active', attendance: 95, salary: 68000 },
  { id: 'S-403', name: 'Raj Malhotra', role: 'Lab Technician', department: 'Laboratory', status: 'Break', attendance: 92, salary: 54000 },
  { id: 'S-404', name: 'Fiona Walsh', role: 'Radiographer', department: 'Radiology', status: 'Active', attendance: 96, salary: 61000 },
  { id: 'S-405', name: 'Gregory Sanders', role: 'Pharmacist', department: 'Pharmacy', status: 'Active', attendance: 99, salary: 74000 },
  { id: 'S-406', name: 'Nadia Hassan', role: 'Administrator', department: 'Front Desk', status: 'On Leave', attendance: 88, salary: 49000 },
  { id: 'S-407', name: 'Peter Novak', role: 'Anesthesia Tech', department: 'Surgery', status: 'Active', attendance: 94, salary: 66000 },
]

export type EmrTimeline = {
  date: string
  title: string
  type: 'Diagnosis' | 'Medication' | 'Lab' | 'Procedure' | 'Visit'
  detail: string
  provider: string
}

export const emrTimeline: EmrTimeline[] = [
  { date: '2026-07-16', title: 'Cardiac Catheterization', type: 'Procedure', detail: 'Diagnostic angiography, 70% LAD stenosis identified.', provider: 'Dr. Sarah Chen' },
  { date: '2026-07-14', title: 'Prescribed Atorvastatin 40mg', type: 'Medication', detail: 'Once daily, evening. Monitor LFTs in 6 weeks.', provider: 'Dr. Sarah Chen' },
  { date: '2026-07-14', title: 'Lipid Panel', type: 'Lab', detail: 'LDL 168 mg/dL, HDL 38 mg/dL, TG 210 mg/dL.', provider: 'Central Lab' },
  { date: '2026-07-10', title: 'Coronary Artery Disease', type: 'Diagnosis', detail: 'ICD-10 I25.10 — stable angina, exertional.', provider: 'Dr. Sarah Chen' },
  { date: '2026-06-28', title: 'Cardiology Consultation', type: 'Visit', detail: 'Chief complaint: chest tightness on exertion.', provider: 'Dr. Sarah Chen' },
]

export const emrMedications = [
  { name: 'Atorvastatin 40mg', dose: '1 tab PO daily', started: '2026-07-14', status: 'Active' },
  { name: 'Aspirin 81mg', dose: '1 tab PO daily', started: '2026-07-10', status: 'Active' },
  { name: 'Metoprolol 25mg', dose: '1 tab PO BID', started: '2026-07-10', status: 'Active' },
  { name: 'Nitroglycerin 0.4mg', dose: 'SL PRN chest pain', started: '2026-06-28', status: 'PRN' },
]

export const emrAllergies = [
  { allergen: 'Penicillin', reaction: 'Anaphylaxis', severity: 'Severe' },
  { allergen: 'Sulfa drugs', reaction: 'Rash', severity: 'Moderate' },
  { allergen: 'Latex', reaction: 'Contact dermatitis', severity: 'Mild' },
]

export const vitals = [
  { label: 'Heart Rate', value: '72', unit: 'bpm', status: 'normal' },
  { label: 'Blood Pressure', value: '128/82', unit: 'mmHg', status: 'elevated' },
  { label: 'Temperature', value: '98.6', unit: '°F', status: 'normal' },
  { label: 'SpO₂', value: '97', unit: '%', status: 'normal' },
  { label: 'Resp. Rate', value: '16', unit: '/min', status: 'normal' },
  { label: 'BMI', value: '27.4', unit: 'kg/m²', status: 'elevated' },
]

export type AiInsight = {
  title: string
  detail: string
  confidence: number
  severity: 'high' | 'medium' | 'low'
}

export const aiInsights: AiInsight[] = [
  { title: 'Elevated readmission risk', detail: 'William Chen shows a 34% 30-day readmission probability based on CHF history and recent labs.', confidence: 91, severity: 'high' },
  { title: 'Sepsis early warning', detail: 'ICU-06 vitals trending toward SIRS criteria. Recommend lactate + blood cultures.', confidence: 78, severity: 'high' },
  { title: 'Medication interaction', detail: 'Potential interaction between Warfarin and newly ordered Amoxicillin for P-10240.', confidence: 84, severity: 'medium' },
  { title: 'Discharge optimization', detail: '6 stable patients meet criteria for discharge today — projected 4 beds freed by 3PM.', confidence: 88, severity: 'low' },
]
