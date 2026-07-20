import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { seedRbac } from '@/lib/rbac'
import fs from 'node:fs'
import path from 'node:path'

export async function GET() {
  try {
    // Run schema migration
    const sql = fs.readFileSync(path.join(process.cwd(), 'lib/schema.sql'), 'utf-8')
    const statements = sql.split(';').map((s) => s.trim()).filter(Boolean)
    for (const stmt of statements) {
      await db.execute(stmt + ';')
    }

    // Seed RBAC
    await seedRbac()

    // Check if already seeded
    const check = await db.execute('SELECT COUNT(*) as count FROM patients')
    if (Number(check.rows[0]?.count ?? 0) > 0) {
      return NextResponse.json({ message: 'Database already seeded' })
    }

    // Seed data
    const seedSQL = fs.readFileSync(path.join(process.cwd(), 'lib/seed.ts'), 'utf-8')
    // Extract data and insert - run the inline inserts
    // Patients
    const patients = [
      ['P-10231','Emma Richardson',34,'Female','MRN-889201','Cardiology','Dr. Sarah Chen','Admitted','A+','BlueCross','2026-07-14','Moderate'],
      ['P-10232','Michael Torres',58,'Male','MRN-889202','Oncology','Dr. James Patel','Critical','O-','Aetna','2026-07-16','High'],
      ['P-10233','Sofia Nguyen',27,'Female','MRN-889203','Obstetrics','Dr. Amelia Ross','Outpatient','B+','UnitedHealth','2026-07-15','Low'],
      ['P-10234','David Okafor',45,'Male','MRN-889204','Orthopedics','Dr. Liam Wright','Admitted','AB+','Cigna','2026-07-13','Moderate'],
      ['P-10235','Olivia Martins',71,'Female','MRN-889205','Neurology','Dr. Noah Kim','Admitted','A-','Medicare','2026-07-12','High'],
      ['P-10236','Lucas Bennett',9,'Male','MRN-889206','Pediatrics','Dr. Maya Singh','Outpatient','O+','BlueCross','2026-07-16','Low'],
      ['P-10237','Isabella Rossi',39,'Female','MRN-889207','Dermatology','Dr. Ethan Cole','Discharged','B-','Aetna','2026-07-10','Low'],
      ['P-10238','William Chen',63,'Male','MRN-889208','Cardiology','Dr. Sarah Chen','Critical','A+','Medicare','2026-07-16','High'],
      ['P-10239','Grace Adeyemi',52,'Female','MRN-889209','Endocrinology','Dr. Ava Morgan','Outpatient','O+','Cigna','2026-07-15','Moderate'],
      ['P-10240','Henry Foster',48,'Male','MRN-889210','Gastroenterology','Dr. Oliver Reed','Admitted','AB-','UnitedHealth','2026-07-14','Moderate'],
      ['P-10241','Chloe Dubois',31,'Female','MRN-889211','Pulmonology','Dr. Sophia Lee','Outpatient','A+','BlueCross','2026-07-16','Low'],
      ['P-10242','Benjamin Silva',67,'Male','MRN-889212','Nephrology','Dr. Lucas Grant','Admitted','O-','Medicare','2026-07-11','High'],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO patients (id,name,age,gender,mrn,department,physician,status,blood_type,insurance,last_visit,risk) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
      patients,
    )

    const doctors = [
      ['D-201','Dr. Sarah Chen','Interventional Cardiology','Cardiology','Available',4.9,214,14,'08:00 – 16:00'],
      ['D-202','Dr. James Patel','Medical Oncology','Oncology','On Rounds',4.8,187,18,'07:00 – 15:00'],
      ['D-203','Dr. Amelia Ross','Obstetrics & Gynecology','Obstetrics','In Surgery',4.9,156,11,'06:00 – 14:00'],
      ['D-204','Dr. Liam Wright','Orthopedic Surgery','Orthopedics','Available',4.7,143,16,'09:00 – 17:00'],
      ['D-205','Dr. Noah Kim','Neurology','Neurology','Off Duty',4.8,121,13,'Off'],
      ['D-206','Dr. Maya Singh','Pediatrics','Pediatrics','Available',5.0,198,9,'08:00 – 16:00'],
      ['D-207','Dr. Ava Morgan','Endocrinology','Endocrinology','On Rounds',4.6,109,12,'10:00 – 18:00'],
      ['D-208','Dr. Oliver Reed','Gastroenterology','Gastroenterology','Available',4.7,132,15,'08:00 – 16:00'],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO doctors (id,name,specialty,department,status,rating,patients,experience,shift) VALUES (?,?,?,?,?,?,?,?,?)`,
      doctors,
    )

    const appointments = [
      ['A-501','Emma Richardson','Dr. Sarah Chen','09:00',30,'Follow-up','Completed','C-201'],
      ['A-502','Sofia Nguyen','Dr. Amelia Ross','09:30',45,'Prenatal','In Progress','OB-104'],
      ['A-503','Lucas Bennett','Dr. Maya Singh','10:15',30,'Vaccination','Checked In','P-110'],
      ['A-504','Grace Adeyemi','Dr. Ava Morgan','11:00',30,'Consultation','Confirmed','E-302'],
      ['A-505','Henry Foster','Dr. Oliver Reed','11:45',60,'Endoscopy','Confirmed','G-208'],
      ['A-506','Chloe Dubois','Dr. Sophia Lee','13:30',30,'Follow-up','Confirmed','PU-115'],
      ['A-507','David Okafor','Dr. Liam Wright','14:15',45,'Post-op','Cancelled','O-220'],
      ['A-508','Isabella Rossi','Dr. Ethan Cole','15:00',30,'Skin Check','Confirmed','D-118'],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO appointments (id,patient,doctor,time,duration,type,status,room) VALUES (?,?,?,?,?,?,?,?)`,
      appointments,
    )

    const medicines = [
      ['M-01','Amoxicillin 500mg','Antibiotic',42,100,'capsules','2027-03',0.35,'Low Stock'],
      ['M-02','Atorvastatin 20mg','Statin',860,200,'tablets','2027-08',0.22,'In Stock'],
      ['M-03','Metformin 850mg','Antidiabetic',1240,300,'tablets','2026-09',0.18,'Expiring Soon'],
      ['M-04','Salbutamol Inhaler','Bronchodilator',0,50,'units','2027-01',6.40,'Out of Stock'],
      ['M-05','Omeprazole 40mg','PPI',520,150,'capsules','2027-05',0.29,'In Stock'],
      ['M-06','Lisinopril 10mg','ACE Inhibitor',78,120,'tablets','2026-08',0.19,'Low Stock'],
      ['M-07','Insulin Glargine','Antidiabetic',210,60,'vials','2026-10',24.50,'In Stock'],
      ['M-08','Morphine Sulfate 10mg','Analgesic',34,40,'ampoules','2027-02',1.85,'Low Stock'],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO medicines (id,name,category,stock,reorder,unit,expiry,price,status) VALUES (?,?,?,?,?,?,?,?,?)`,
      medicines,
    )

    const labTests = [
      ['L-9001','Michael Torres','Complete Blood Count','08:12','STAT','Completed','Blood'],
      ['L-9002','Olivia Martins','Lipid Panel','08:40','Routine','Processing','Blood'],
      ['L-9003','William Chen','Troponin I','09:05','STAT','Completed','Blood'],
      ['L-9004','Grace Adeyemi','HbA1c','09:22','Routine','Collected','Blood'],
      ['L-9005','Henry Foster','Liver Function','09:48','Urgent','Pending','Blood'],
      ['L-9006','Chloe Dubois','Urinalysis','10:10','Routine','Processing','Urine'],
      ['L-9007','Benjamin Silva','Creatinine / eGFR','10:31','Urgent','Completed','Blood'],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO lab_tests (id,patient,test,ordered,priority,status,sample) VALUES (?,?,?,?,?,?,?)`,
      labTests,
    )

    const radiology = [
      ['R-3001','David Okafor','MRI','Right Knee','Reported','Dr. Elena Voss','2026-07-16'],
      ['R-3002','William Chen','CT','Chest','Acquired','Dr. Elena Voss','2026-07-16'],
      ['R-3003','Olivia Martins','CT','Brain','Reviewed','Dr. Marcus Hale','2026-07-15'],
      ['R-3004','Sofia Nguyen','Ultrasound','Abdomen','Reported','Dr. Priya Nair','2026-07-16'],
      ['R-3005','Emma Richardson','X-Ray','Chest','Scheduled','Dr. Marcus Hale','2026-07-17'],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO radiology_studies (id,patient,modality,body_part,status,radiologist,date) VALUES (?,?,?,?,?,?,?)`,
      radiology,
    )

    const invoices = [
      ['INV-77201','Emma Richardson',4820,4820,'2026-07-14','Paid','Insurance'],
      ['INV-77202','Michael Torres',18940,12000,'2026-07-16','Partial','Insurance + Card'],
      ['INV-77203','David Okafor',9650,0,'2026-07-13','Pending','Insurance'],
      ['INV-77204','Olivia Martins',22100,0,'2026-07-02','Overdue','Medicare'],
      ['INV-77205','Grace Adeyemi',640,640,'2026-07-15','Paid','Card'],
      ['INV-77206','Benjamin Silva',15320,7660,'2026-07-11','Partial','Medicare'],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO invoices (id,patient,amount,paid,date,status,method) VALUES (?,?,?,?,?,?,?)`,
      invoices,
    )

    const claims = [
      ['CLM-99210','Emma Richardson','BlueCross',4820,'2026-07-14','Approved'],
      ['CLM-99211','Michael Torres','Aetna',18940,'2026-07-16','In Review'],
      ['CLM-99212','David Okafor','Cigna',9650,'2026-07-13','Pending'],
      ['CLM-99213','Olivia Martins','Medicare',22100,'2026-07-02','Denied'],
      ['CLM-99214','Benjamin Silva','Medicare',15320,'2026-07-11','Approved'],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO claims (id,patient,payer,amount,submitted,status) VALUES (?,?,?,?,?,?)`,
      claims,
    )

    const wards = [
      ['W-A','General Ward A',40,33,'General'],
      ['W-B','General Ward B',40,29,'General'],
      ['W-ICU','Intensive Care Unit',16,14,'ICU'],
      ['W-ER','Emergency Department',24,21,'Emergency'],
      ['W-MAT','Maternity Ward',20,12,'Maternity'],
      ['W-PED','Pediatric Ward',24,17,'Pediatric'],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO wards (id,name,total,occupied,type) VALUES (?,?,?,?,?)`,
      wards,
    )

    const staff = [
      ['S-401','Nurse Karen Blake','Head Nurse','ICU','Active',98,82000],
      ['S-402','Nurse Tomas Vega','Registered Nurse','Emergency','Active',95,68000],
      ['S-403','Raj Malhotra','Lab Technician','Laboratory','Break',92,54000],
      ['S-404','Fiona Walsh','Radiographer','Radiology','Active',96,61000],
      ['S-405','Gregory Sanders','Pharmacist','Pharmacy','Active',99,74000],
      ['S-406','Nadia Hassan','Administrator','Front Desk','On Leave',88,49000],
      ['S-407','Peter Novak','Anesthesia Tech','Surgery','Active',94,66000],
    ]
    await db.executeMany(
      `INSERT OR REPLACE INTO staff (id,name,role,department,status,attendance,salary) VALUES (?,?,?,?,?,?,?)`,
      staff,
    )

    // ICU beds
    const icuPatients = ['Emma Richardson','Michael Torres','Sofia Nguyen','David Okafor','Olivia Martins','Lucas Bennett','Isabella Rossi','William Chen','Grace Adeyemi','Henry Foster','Chloe Dubois','Benjamin Silva']
    for (let i = 0; i < 16; i++) {
      const critical = [1, 5, 8, 13].includes(i)
      const occupied = [0, 1, 2, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15].includes(i)
      await db.execute(
        `INSERT OR REPLACE INTO icu_beds (bed,status,patient_name) VALUES (?,?,?)`,
        [`ICU-${String(i + 1).padStart(2, '0')}`, critical ? 'critical' : occupied ? 'occupied' : 'available', occupied ? icuPatients[i % icuPatients.length] : null],
      )
    }

    // EMR data
    await db.executeMany(
      `INSERT OR REPLACE INTO emr_timeline (date,title,type,detail,provider,patient_id) VALUES (?,?,?,?,?,?)`,
      [
        ['2026-07-16','Cardiac Catheterization','Procedure','Diagnostic angiography, 70% LAD stenosis identified.','Dr. Sarah Chen','P-10231'],
        ['2026-07-14','Prescribed Atorvastatin 40mg','Medication','Once daily, evening. Monitor LFTs in 6 weeks.','Dr. Sarah Chen','P-10231'],
        ['2026-07-14','Lipid Panel','Lab','LDL 168 mg/dL, HDL 38 mg/dL, TG 210 mg/dL.','Central Lab','P-10231'],
        ['2026-07-10','Coronary Artery Disease','Diagnosis','ICD-10 I25.10 — stable angina, exertional.','Dr. Sarah Chen','P-10231'],
        ['2026-06-28','Cardiology Consultation','Visit','Chief complaint: chest tightness on exertion.','Dr. Sarah Chen','P-10231'],
      ],
    )
    await db.executeMany(
      `INSERT OR REPLACE INTO emr_medications (name,dose,started,status,patient_id) VALUES (?,?,?,?,?)`,
      [
        ['Atorvastatin 40mg','1 tab PO daily','2026-07-14','Active','P-10231'],
        ['Aspirin 81mg','1 tab PO daily','2026-07-10','Active','P-10231'],
        ['Metoprolol 25mg','1 tab PO BID','2026-07-10','Active','P-10231'],
        ['Nitroglycerin 0.4mg','SL PRN chest pain','2026-06-28','PRN','P-10231'],
      ],
    )
    await db.executeMany(
      `INSERT OR REPLACE INTO emr_allergies (allergen,reaction,severity,patient_id) VALUES (?,?,?,?)`,
      [
        ['Penicillin','Anaphylaxis','Severe','P-10231'],
        ['Sulfa drugs','Rash','Moderate','P-10231'],
        ['Latex','Contact dermatitis','Mild','P-10231'],
      ],
    )
    await db.executeMany(
      `INSERT OR REPLACE INTO vitals (label,value,unit,status,patient_id) VALUES (?,?,?,?,?)`,
      [
        ['Heart Rate','72','bpm','normal','P-10231'],
        ['Blood Pressure','128/82','mmHg','elevated','P-10231'],
        ['Temperature','98.6','°F','normal','P-10231'],
        ['SpO₂','97','%','normal','P-10231'],
        ['Resp. Rate','16','/min','normal','P-10231'],
        ['BMI','27.4','kg/m²','elevated','P-10231'],
      ],
    )

    return NextResponse.json({ message: 'Database seeded successfully' })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
