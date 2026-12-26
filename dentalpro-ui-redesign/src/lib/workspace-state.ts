export function workspaceRoute(label: string) {
  return '#/' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export type DoctorDraft = {
  appointmentId: string;
  notes?: { chiefComplaint: string; examination: string; diagnosis: string; treatmentPerformed: string; nextStep: string; followUpFrom: string };
  plan?: TreatmentOptionsDraft;
};
export type TreatmentOptionsDraft = {
  options: Array<{ name: string; price: string; tooth: string }>;
  additional: Array<{ name: string; price: string; tooth: string }>;
  selected: number;
  minimum: string;
};
export function emptyTreatmentOptions(): TreatmentOptionsDraft {
  return { options: [{ name: '', price: '', tooth: '' }], additional: [], selected: 0, minimum: '' };
}

const draftKey = (scope: string) => 'dentalpro.doctor-workspace.' + scope;
export function readDoctorDraft(scope: string): DoctorDraft | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(draftKey(scope)) || 'null') as DoctorDraft | null;
    return value && typeof value.appointmentId === 'string' ? value : null;
  } catch { return null; }
}
export function writeDoctorDraft(scope: string, draft: DoctorDraft): boolean {
  try { sessionStorage.setItem(draftKey(scope), JSON.stringify(draft)); return true; }
  catch { return false; }
}
export function clearDoctorDraft(scope: string) {
  try { sessionStorage.removeItem(draftKey(scope)); } catch { /* storage unavailable */ }
}
