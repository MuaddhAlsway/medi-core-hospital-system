# MediCore Hospital System — Feature Inventory

## Database — 16 Tables

| Table | Purpose |
|-------|---------|
| `users` | System user accounts / auth stubs |
| `patients` | Patient demographics + clinical status |
| `doctors` | Physician directory + availability + workload |
| `appointments` | Patient-doctor appointment schedule |
| `medicines` | Pharmacy medication inventory |
| `lab_tests` | Laboratory test orders |
| `radiology_studies` | Imaging study orders |
| `invoices` | Patient billing invoices |
| `claims` | Insurance claim submissions |
| `wards` | Ward/department bed capacity |
| `icu_beds` | Individual ICU bed status |
| `staff` | Non-physician staff directory |
| `emr_timeline` | Chronological EMR events |
| `emr_medications` | Patient medication prescriptions |
| `emr_allergies` | Patient allergy records |
| `vitals` | Patient vital signs readings |

All tables have `CHECK` constraints on status/enum fields. Seeded with 12 patients, 8 doctors, 8 appointments, 10 medicines, 7 lab tests, 5 radiology studies, 6 invoices, 5 claims, 6 wards, 16 ICU beds, 7 staff, plus EMR data.

---

## API — 13 Route Files, 48 Handlers

| Endpoint | Methods |
|----------|---------|
| `/api/patients` | GET (list), POST (create), PATCH (update), DELETE (cascades to EMR) |
| `/api/doctors` | GET, POST, PATCH, DELETE |
| `/api/appointments` | GET, POST, PATCH, DELETE |
| `/api/medicines` | GET, POST, PATCH, DELETE |
| `/api/lab-tests` | GET, POST, PATCH, DELETE |
| `/api/radiology` | GET, POST, PATCH, DELETE |
| `/api/invoices` | GET, POST, PATCH, DELETE |
| `/api/claims` | GET, POST, PATCH, DELETE |
| `/api/wards` | GET, POST, PATCH, DELETE |
| `/api/icu-beds` | GET, POST (upsert), PATCH, DELETE |
| `/api/staff` | GET, POST, PATCH, DELETE |
| `/api/emr` | GET (all sections), POST (multi-section insert), DELETE (multi-section) |
| `/api/seed` | GET (migrate + seed, idempotent) |

All return JSON. Patient delete cascades across 5 tables (timeline, meds, allergies, vitals, patients).

---

## UI — 18 Pages

### Dashboard `/`
- 5 Recharts visualizations: Revenue (area), Admissions (stacked bar), Demographics (donut), Claims (donut), Utilization (radar)
- 4 KPI stat cards with sparkline micro-charts
- Real-time alert feed (4 alerts with severity coding)
- Today's appointment schedule

### Patients `/patients`
- CRUD table with inline delete
- Status filter cards (All / Admitted / Outpatient / Discharged / Critical)
- Add/edit dialog with select fields
- Links to patient detail page

### Patient Detail `/patients/[id]`
- Server-rendered from DB
- 5 info stat cards, 6 vitals cards
- Clinical timeline with color-coded type icons
- Medications + allergies sidebar

### Doctors `/doctors`
- Inline status dropdown (updates immediately)
- Star rating display, workload progress bars
- Add doctor dialog

### Appointments `/appointments`
- Appointment list + hourly schedule overview
- Click to open status update dialog (5 status buttons)
- Add appointment dialog with patient/doctor selects

### Pharmacy `/pharmacy`
- Stock alerts warning banner
- Inventory table with +/-10 stock buttons
- Stock level progress bars (color-coded)
- Add medication dialog

### Laboratory `/laboratory`
- Lab orders table with inline status dropdown
- Add lab order dialog with sample type + priority selects

### Radiology `/radiology`
- Imaging studies table with inline status dropdown
- DICOM modality badges (X-Ray / CT / MRI / Ultrasound)
- Add study dialog

### Billing `/billing`
- Billed / Collected / Outstanding stat cards
- Invoices table with inline status dropdown + delete
- Add invoice dialog

### Insurance `/insurance`
- Total / Approved / Denied claim stat cards
- Claims table with inline status dropdown + delete
- Add claim dialog

### Beds & Wards `/beds`
- Ward occupancy -/+ buttons + progress bars
- Interactive 4×4 ICU floor plan
- Click to cycle bed status (available → occupied → critical)
- Per-bed and per-ward delete

### Staff `/staff`
- Total / Active / On Leave / Avg Attendance stats
- Table with inline status select + salary input
- Add staff dialog

### EMR `/emr`
- Server-rendered: vitals, clinical timeline, medications, allergies

### Telemedicine `/telemedicine`
- Session cards in 2-column grid with tab filters
- "Join Call" navigates to room
- "Start Session" button

### Telemedicine Room `/telemedicine/room/[id]`
- WebRTC camera + microphone access via `getUserMedia`
- Real self-view picture-in-picture (bottom-right)
- Animated doctor avatar (canvas-drawn, 10fps)
- Mic toggle, video toggle, call timer (MM:SS)
- End call button (stops tracks + navigates back)
- In-call chat panel with simulated doctor replies
- Doctor & patient info sidebar with appointment metadata
- Camera error handling (denied, not found, HTTPS requirement)

### AI Assistant `/ai-assistant`
- ChatGPT-style conversational chat
- 15+ live query handlers fetching from 8+ API endpoints:
  - Patient count by status, patient search by name
  - Doctor count, specialties, availability
  - Appointment schedule breakdown
  - Medication stock levels, low stock alerts
  - Billing totals, overdue invoices
  - Lab test status, urgent/STAT count
  - Radiology study counts by modality
  - Bed occupancy, ICU critical count
  - Staff count, roles, active status
  - Greetings, help, fallback summary
- Live AI Insights panel (4 computed analytics with severity + confidence)

### Reports `/reports`
- 6 report cards (Finance, Clinical, Operations, HR) with download buttons

### Settings `/settings`
- 4 tabs: General, Notifications (toggles), Security (audit log), Appearance (light/dark/system theme)

---

## Custom Components — 20

### UI Primitives
- `AvatarInitials` — deterministic color from name, prefix-stripping (Dr./Nurse)
- `Badge` — 7 variants (default, secondary, outline, success, warning, destructive, info)
- `Button` — 6 variants × 8 sizes, built on `@base-ui/react`
- `Card` — compound (Card, Header, Title, Description, Content, Footer)
- `Dialog` — modal with backdrop blur, escape/click-outside to close
- `Input` — styled text input with focus ring, dark mode
- `Progress` — animated progress bar with aria attributes
- `Select` — custom dropdown with checkmark, click-outside close
- `Separator` — horizontal/vertical with aria-orientation
- `Table` — compound (Table, Header, Body, Row, Head, Cell), overflow-x-auto
- `Tabs` — horizontal tab bar with optional count badges

### Dashboard
- `Shell` — layout wrapper with sidebar + topbar + main
- `Sidebar` — responsive fixed sidebar, 4 nav groups, mobile hamburger + backdrop
- `Topbar` — sticky header, search bar, notification dropdown, theme toggle, user avatar
- `PageHeader` — reusable header with title, description, action slots
- `StatCard` — KPI card with sparkline chart, delta %, trend arrow
- `StatusBadge` — auto-maps 30+ status strings to 6 color variants
- `Charts` — 5 Recharts components (Revenue, Admissions, Demographics, Claims, Utilization)

### Theme
- `ThemeProvider` — wraps `next-themes`
- `ThemeToggle` — sun/moon icon, hydration-safe

---

## Infrastructure

- **Turso/libSQL** client with auto `.env.local` loading (`lib/db.ts`)
- **Schema migration** script (`lib/migrate.ts`)
- **Database seeding** script + HTTP endpoint (`lib/seed.ts`, `/api/seed`)
- **Dark/light theme** via `next-themes` with system preference detection
- **Responsive mobile-first** layout (sidebar collapses, tables hide columns, cards reflow)
- **Vercel Analytics** (`@vercel/analytics/next`)
- **Geist Sans + Geist Mono** fonts via `next/font/google`
