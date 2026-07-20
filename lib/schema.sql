-- Users
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  avatar TEXT,
  password_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO users (id, name, email) VALUES
  ('U-001', 'Dr. Alan Whitmore', 'awhitmore@medicore.org'),
  ('U-002', 'Nurse Karen Blake', 'kblake@medicore.org');

-- RBAC
CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id TEXT NOT NULL,
  role_id TEXT NOT NULL,
  PRIMARY KEY (user_id, role_id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

CREATE TABLE IF NOT EXISTS permissions (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  category TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id TEXT NOT NULL,
  permission_id TEXT NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id) REFERENCES roles(id),
  FOREIGN KEY (permission_id) REFERENCES permissions(id)
);

-- Audit Logs
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  before_data TEXT,
  after_data TEXT,
  ip_address TEXT,
  user_agent TEXT,
  severity TEXT NOT NULL DEFAULT 'info',
  timestamp TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('low','medium','high','critical')),
  entity_type TEXT,
  entity_id TEXT,
  read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Patients
CREATE TABLE IF NOT EXISTS patients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL CHECK(gender IN ('Male','Female')),
  mrn TEXT NOT NULL UNIQUE,
  department TEXT NOT NULL,
  physician TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Admitted','Outpatient','Discharged','Critical')),
  blood_type TEXT NOT NULL,
  insurance TEXT NOT NULL,
  last_visit TEXT NOT NULL,
  risk TEXT NOT NULL CHECK(risk IN ('Low','Moderate','High'))
);

-- Doctors
CREATE TABLE IF NOT EXISTS doctors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  department TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Available','In Surgery','On Rounds','Off Duty')),
  rating REAL NOT NULL DEFAULT 0,
  patients INTEGER NOT NULL DEFAULT 0,
  experience INTEGER NOT NULL DEFAULT 0,
  shift TEXT NOT NULL DEFAULT '08:00 – 16:00'
);

-- Appointments
CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  patient TEXT NOT NULL,
  doctor TEXT NOT NULL,
  time TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 30,
  type TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Confirmed','Checked In','In Progress','Completed','Cancelled')),
  room TEXT NOT NULL
);

-- Medicines (Pharmacy)
CREATE TABLE IF NOT EXISTS medicines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  reorder INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'units',
  expiry TEXT NOT NULL,
  price REAL NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK(status IN ('In Stock','Low Stock','Out of Stock','Expiring Soon'))
);

-- Lab Tests
CREATE TABLE IF NOT EXISTS lab_tests (
  id TEXT PRIMARY KEY,
  patient TEXT NOT NULL,
  test TEXT NOT NULL,
  ordered TEXT NOT NULL,
  priority TEXT NOT NULL CHECK(priority IN ('Routine','Urgent','STAT')),
  status TEXT NOT NULL CHECK(status IN ('Collected','Processing','Completed','Pending')),
  sample TEXT NOT NULL
);

-- Radiology Studies
CREATE TABLE IF NOT EXISTS radiology_studies (
  id TEXT PRIMARY KEY,
  patient TEXT NOT NULL,
  modality TEXT NOT NULL CHECK(modality IN ('X-Ray','CT','MRI','Ultrasound')),
  body_part TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Scheduled','Acquired','Reported','Reviewed')),
  radiologist TEXT NOT NULL,
  date TEXT NOT NULL
);

-- Invoices (Billing)
CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  patient TEXT NOT NULL,
  amount REAL NOT NULL,
  paid REAL NOT NULL DEFAULT 0,
  date TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Paid','Partial','Overdue','Pending')),
  method TEXT NOT NULL DEFAULT 'Insurance'
);

-- Insurance Claims
CREATE TABLE IF NOT EXISTS claims (
  id TEXT PRIMARY KEY,
  patient TEXT NOT NULL,
  payer TEXT NOT NULL,
  amount REAL NOT NULL,
  submitted TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Approved','Pending','Denied','In Review'))
);

-- Wards & Beds
CREATE TABLE IF NOT EXISTS wards (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  total INTEGER NOT NULL,
  occupied INTEGER NOT NULL DEFAULT 0,
  type TEXT NOT NULL CHECK(type IN ('General','ICU','Emergency','Maternity','Pediatric'))
);

CREATE TABLE IF NOT EXISTS icu_beds (
  bed TEXT PRIMARY KEY,
  status TEXT NOT NULL CHECK(status IN ('available','occupied','critical')),
  patient_name TEXT
);

-- Staff
CREATE TABLE IF NOT EXISTS staff (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  department TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Active','On Leave','Break')),
  attendance REAL NOT NULL DEFAULT 100,
  salary REAL NOT NULL DEFAULT 0
);

-- EMR Timeline
CREATE TABLE IF NOT EXISTS emr_timeline (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK(type IN ('Diagnosis','Medication','Lab','Procedure','Visit')),
  detail TEXT NOT NULL,
  provider TEXT NOT NULL,
  patient_id TEXT NOT NULL
);

-- EMR Medications
CREATE TABLE IF NOT EXISTS emr_medications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  dose TEXT NOT NULL,
  started TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('Active','PRN','Discontinued')),
  patient_id TEXT NOT NULL
);

-- EMR Allergies
CREATE TABLE IF NOT EXISTS emr_allergies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  allergen TEXT NOT NULL,
  reaction TEXT NOT NULL,
  severity TEXT NOT NULL CHECK(severity IN ('Mild','Moderate','Severe')),
  patient_id TEXT NOT NULL
);

-- Documents (File Management)
CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
  size_bytes INTEGER NOT NULL DEFAULT 0,
  storage_path TEXT NOT NULL,
  patient_id TEXT,
  category TEXT NOT NULL DEFAULT 'general' CHECK(category IN ('general','lab','radiology','prescription','billing','consent','report','other')),
  uploaded_by TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Vitals
CREATE TABLE IF NOT EXISTS vitals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  label TEXT NOT NULL,
  value TEXT NOT NULL,
  unit TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK(status IN ('normal','elevated','low','critical')),
  patient_id TEXT NOT NULL
);
