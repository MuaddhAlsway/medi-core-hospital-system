export type RoleId =
  | 'super_admin'
  | 'hospital_admin'
  | 'chief_medical_officer'
  | 'doctor'
  | 'nurse'
  | 'receptionist'
  | 'pharmacist'
  | 'lab_technician'
  | 'radiologist'
  | 'finance_officer'

export const ROLES: Record<RoleId, string> = {
  super_admin: 'Super Admin',
  hospital_admin: 'Hospital Admin',
  chief_medical_officer: 'Chief Medical Officer',
  doctor: 'Doctor',
  nurse: 'Nurse',
  receptionist: 'Receptionist',
  pharmacist: 'Pharmacist',
  lab_technician: 'Lab Technician',
  radiologist: 'Radiologist',
  finance_officer: 'Finance Officer',
}

export type Permission =
  | 'patient.read'
  | 'patient.create'
  | 'patient.update'
  | 'patient.delete'
  | 'appointment.read'
  | 'appointment.create'
  | 'appointment.update'
  | 'appointment.delete'
  | 'doctor.read'
  | 'doctor.update'
  | 'emr.read'
  | 'emr.write'
  | 'pharmacy.read'
  | 'pharmacy.update'
  | 'lab.read'
  | 'lab.update'
  | 'radiology.read'
  | 'radiology.update'
  | 'billing.read'
  | 'billing.manage'
  | 'claims.read'
  | 'claims.manage'
  | 'staff.read'
  | 'staff.manage'
  | 'ward.read'
  | 'ward.update'
  | 'icu.read'
  | 'icu.update'
  | 'settings.read'
  | 'settings.manage'
  | 'rbac.manage'
  | 'audit.read'
  | 'notification.read'
  | 'notification.manage'
  | 'report.read'

export interface Role {
  id: RoleId
  name: string
  description: string
}

export interface UserRole {
  user_id: string
  role_id: RoleId
}

export interface RolePermission {
  role_id: RoleId
  permission: Permission
}

export const DEFAULT_ROLE_PERMISSIONS: Record<RoleId, Permission[]> = {
  super_admin: [
    'patient.read','patient.create','patient.update','patient.delete',
    'appointment.read','appointment.create','appointment.update','appointment.delete',
    'doctor.read','doctor.update',
    'emr.read','emr.write',
    'pharmacy.read','pharmacy.update',
    'lab.read','lab.update',
    'radiology.read','radiology.update',
    'billing.read','billing.manage',
    'claims.read','claims.manage',
    'staff.read','staff.manage',
    'ward.read','ward.update',
    'icu.read','icu.update',
    'settings.read','settings.manage',
    'rbac.manage',
    'audit.read',
    'notification.read','notification.manage',
    'report.read',
  ],
  chief_medical_officer: [
    'patient.read','patient.create','patient.update','patient.delete',
    'appointment.read','appointment.create','appointment.update','appointment.delete',
    'doctor.read','doctor.update',
    'emr.read','emr.write',
    'pharmacy.read','pharmacy.update',
    'lab.read','lab.update',
    'radiology.read','radiology.update',
    'billing.read','billing.manage',
    'claims.read','claims.manage',
    'staff.read','staff.manage',
    'ward.read','ward.update',
    'icu.read','icu.update',
    'settings.read','settings.manage',
    'rbac.manage',
    'audit.read',
    'notification.read','notification.manage',
    'report.read',
  ],
  hospital_admin: [
    'patient.read','patient.create','patient.update',
    'appointment.read','appointment.create','appointment.update','appointment.delete',
    'doctor.read','doctor.update',
    'emr.read','emr.write',
    'pharmacy.read','pharmacy.update',
    'lab.read','lab.update',
    'radiology.read','radiology.update',
    'billing.read','billing.manage',
    'claims.read','claims.manage',
    'staff.read','staff.manage',
    'ward.read','ward.update',
    'icu.read','icu.update',
    'settings.read','settings.manage',
    'audit.read',
    'notification.read','notification.manage',
    'report.read',
  ],
  doctor: [
    'patient.read','patient.create','patient.update',
    'appointment.read','appointment.create','appointment.update',
    'doctor.read',
    'emr.read','emr.write',
    'lab.read',
    'radiology.read',
    'notification.read',
    'report.read',
  ],
  nurse: [
    'patient.read','patient.update',
    'appointment.read','appointment.update',
    'doctor.read',
    'emr.read','emr.write',
    'lab.read',
    'radiology.read',
    'ward.read',
    'icu.read',
    'notification.read',
  ],
  receptionist: [
    'patient.read','patient.create',
    'appointment.read','appointment.create','appointment.update',
    'doctor.read',
    'notification.read',
  ],
  pharmacist: [
    'pharmacy.read','pharmacy.update',
    'notification.read',
  ],
  lab_technician: ['lab.read','lab.update','notification.read'],
  radiologist: ['radiology.read','radiology.update','notification.read'],
  finance_officer: [
    'billing.read','billing.manage',
    'claims.read','claims.manage',
    'notification.read',
    'report.read',
  ],
}
