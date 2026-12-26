/**
 * Workspace permissions for a single dental clinic owned and managed by its one doctor.
 * The doctor is the clinic owner/manager; there is no separate administrator role.
 */
export type WorkspaceRole = 'doctor' | 'reception';

export const ROLE_PERMISSIONS: Record<WorkspaceRole, string[]> = {
  doctor: [
    'Dashboard', 'Clinic Insights', 'Doctor Workspace', 'Patients', 'Appointments', 'Waiting List',
    'Clinical Records', 'Patient Communication', 'Dental Chart', 'Treatment Plans', 'Patient Recall', 'Stalled Cases', 'Prescriptions', 'Lab Cases', 'Inventory & Sterilization',
    'Finance', 'Daily Closing', 'Doctor Availability', 'Settings',
  ],
  reception: [
    'Dashboard', 'Clinic Insights', 'Patients', 'Appointments', 'Waiting List', 'Clinical Records', 'Patient Recall', 'Stalled Cases', 'Prescriptions', 'Lab Cases', 'Inventory & Sterilization',
    'Patient Communication', 'Treatment Plans', 'Daily Closing', 'Doctor Availability',
  ],
};

export function canAccessNav(role: WorkspaceRole, label: string) {
  return ROLE_PERMISSIONS[role].includes(label);
}

/** The doctor/owner has full authority; reception handles routine booking and rescheduling. */
export function canManageAppointments(role: WorkspaceRole) {
  return role === 'doctor' || role === 'reception';
}

export function canRegisterPatients(role: WorkspaceRole) {
  return role === 'doctor' || role === 'reception';
}

export function canCollectPayments(role: WorkspaceRole) {
  return role === 'doctor' || role === 'reception';
}

/** The doctor is the owner and the only role allowed to record clinic expenses. */
export function canRecordExpenses(role: WorkspaceRole) {
  return role === 'doctor';
}

/** Full ledger, profit/net figures, expenses and financial reports belong to the doctor/owner. */
export function canViewFinancialLedger(role: WorkspaceRole) {
  return role === 'doctor';
}
