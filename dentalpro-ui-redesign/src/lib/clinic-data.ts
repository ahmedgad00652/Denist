/**
 * Clinic data adapter.
 *
 * All clinic screens read from and write to the Laravel Rust API through this
 * module. The view-model types match what the screens already use, so the UI
 * components stay unchanged while every record is loaded from PostgreSQL and
 * every change is persisted on the server.
 *
 * Display codes (patient_code, appointment_code, visit_code, plan_code) are
 * used as UI ids. Numeric server ids stay inside the lookup maps below.
 */
import * as api from './dentalpro-api';
import { isApiError, type AppointmentRecord, type PatientRecord } from './dentalpro-api';
import { addDaysToDateKey, CLINIC_TIME_ZONE, dateKey, formatClinicDate, formatClinicDateTime, money } from './clinic-format';
import type { WorkspaceRole } from './clinic-permissions';
import { type ClinicStoredFile } from '../modules/clinic-file-store';
import type {
  InventoryItem, InventoryMovement, LabCase, PatientAccountEntry, PrescriptionRecord, RecallTask, SterilizationCycle,
} from '../modules/ClinicOperations';

// ---------- View-model types (same shapes the screens already use) ----------

export type AppointmentStatus = 'Confirmed' | 'Pending' | 'Checked in' | 'Waiting' | 'In consultation' | 'Plan sent' | 'Payment pending' | 'In treatment' | 'Awaiting return' | 'Follow-up needed' | 'Needs reschedule' | 'Rescheduled' | 'Completed' | 'Cancelled';

export type Appointment = {
  id: string;
  patientId?: string;
  queueNumber?: number;
  queueDate?: string;
  date?: string;
  time: string;
  patient: string;
  treatment: string;
  status: AppointmentStatus;
  accent: string;
  doctorName?: string;
  patientPhone?: string;
  anesthesiaAt?: string;
  rescheduledFromId?: string;
  cancelledAt?: string;
};

export type DoctorAbsence = {
  id: string;
  doctorName: string;
  startDate: string;
  endDate: string;
  reason: string;
  createdAt: string;
  affectedCount: number;
};

export type AbsenceRebookingCase = {
  id: string;
  patientId?: string;
  absenceId: string;
  appointmentId: string;
  patientName: string;
  patientPhone: string;
  originalDate: string;
  originalTime: string;
  replacementAppointmentId?: string;
  newDate?: string;
  newTime?: string;
  contactStatus: 'Pending call' | 'Contacted' | 'No answer';
  callAttempts: number;
  lastCallAt?: string;
  contactedAt?: string;
};

export type TreatmentPlanItem = { id: string; name: string; tooth: string; price: number; status: 'Planned' | 'In progress' | 'Completed' };
export type TreatmentOption = { name: string; price: number; tooth?: string };
export type ReceptionPlanItem = TreatmentPlanItem & { chargeId?: number; paid: number };
export type PlanPayment = { id: string; receiptId: string; amount: number; method: 'Cash' | 'Card' | 'Instapay' | 'Bank transfer' | 'Other'; date: string; visitId?: string; refundedAmount?: number };
export type TreatmentPlan = {
  id: string;
  patient: string;
  items: TreatmentPlanItem[];
  discount: number;
  minimumDepositPercent: number;
  status: 'Draft' | 'Sent to reception';
  payments: PlanPayment[];
};
export type ReceptionPlan = {
  id: string; patientId: string; patient: string; appointmentId?: string;
  items: ReceptionPlanItem[]; total: number; paid: number; minimum: number; notes: string;
};
export type ConsultationCharge = { id: number; patientId: string; appointmentId: string; total: number; paid: number };

export type ClinicalVisit = {
  id: string;
  recordStatus?: 'open' | 'closed';
  patientId: string;
  patientName: string;
  appointmentId: string;
  date: string;
  chiefComplaint: string;
  examination: string;
  diagnosis: string;
  treatmentPerformed: string;
  nextStep: string;
  outcome: 'In progress' | 'Continue treatment' | 'Treatment completed';
  recommendedStart?: string;
  nextAppointmentId?: string;
  nextAppointmentDate?: string;
  nextAppointmentTime?: string;
};

export type WaitlistRequest = {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  treatment: string;
  preferredFrom: string;
  priority: 'Urgent' | 'Soon' | 'Flexible';
  status: 'Waiting' | 'Booked' | 'Removed';
  createdAt: string;
  bookedAppointmentId?: string;
};

export type ContactLog = {
  taskId: string;
  status: 'Contacted' | 'No answer' | 'Skipped';
  attempts: number;
  lastAttemptAt: string;
  completedAt?: string;
  channel?: 'Phone' | 'WhatsApp';
};

export type FinanceEntry = {
  id: string;
  date: string;
  direction: 'Income' | 'Expense';
  category: 'Treatment payment' | 'Consultation fee' | 'Other income' | 'Operating expense' | 'Patient refund';
  description: string;
  patientName?: string;
  amount: number;
  method: 'Cash' | 'Card' | 'Instapay' | 'Bank transfer' | 'Other';
  createdAt: string;
};

export type DailyClosing = {
  id: string;
  date: string;
  income: number;
  expenses: number;
  net: number;
  cashIncome: number;
  expectedCash: number;
  countedCash: number;
  cashVariance: number;
  cardIncome: number;
  transferIncome: number;
  transactionCount: number;
  note: string;
  closedAt: string;
};

export type Patient = {
  name: string;
  id: string;
  phone: string;
  lastVisit: string;
  status: 'Active' | 'Follow-up';
  balance: string;
  gender: string;
  birthDate: string;
  email: string;
  emergencyContact: string;
  medicalHistory: string;
  allergies: string;
};

export type ClinicSnapshot = {
  patients: Patient[];
  appointments: Appointment[];
  treatmentPlan: TreatmentPlan;
  receptionPlans: ReceptionPlan[];
  consultationCharges: ConsultationCharge[];
  drawer: api.DrawerPreview | null;
  clinicalVisits: ClinicalVisit[];
  doctorAbsences: DoctorAbsence[];
  absenceCases: AbsenceRebookingCase[];
  waitlist: WaitlistRequest[];
  contactLogs: ContactLog[];
  financeEntries: FinanceEntry[];
  dailyClosings: DailyClosing[];
  patientAccount: PatientAccountEntry[];
  patientDocuments: ClinicStoredFile[];
  prescriptions: PrescriptionRecord[];
  recallTasks: RecallTask[];
  labCases: LabCase[];
  inventoryItems: InventoryItem[];
  inventoryMovements: InventoryMovement[];
  sterilizationCycles: SterilizationCycle[];
};

export const EMPTY_SNAPSHOT: ClinicSnapshot = {
  patients: [], appointments: [], receptionPlans: [], consultationCharges: [], drawer: null,
  treatmentPlan: { id: '', patient: '', items: [], discount: 0, minimumDepositPercent: 0, status: 'Draft', payments: [] },
  clinicalVisits: [], doctorAbsences: [], absenceCases: [], waitlist: [], contactLogs: [], financeEntries: [], dailyClosings: [],
  patientAccount: [], patientDocuments: [], prescriptions: [], recallTasks: [], labCases: [], inventoryItems: [], inventoryMovements: [], sterilizationCycles: [],
};

// ---------- Server record shapes ----------

type Row = Record<string, unknown>;
type PlanApi = {
  id: number; plan_code: string; patient_id: number; patient_name: string; status: string;
  visit_id: number | null;
  minimum_deposit_amount?: string;
  subtotal: string; discount: string; total: string; minimum_deposit_percent: string; paid: string; notes: string | null;
  items: Array<{ id: number; description: string; tooth_code: string | null; quantity: string; unit_price: string; discount: string; quoted_amount: string; completed_quantity: string; status: string; invoiced: boolean; charge_id?: number | null; paid?: string }>;
  updated_at: string;
};
type AbsenceApi = { id: number; starts_at: string; ends_at: string; reason: string; status: string; cases_total: number; cases_open: number };
type AbsenceCaseApi = { id: number; absence_id: number; appointment_id: number; appointment_code?: string; patient_id: number; patient_name: string; patient_phone: string; old_starts_at: string; status: string; new_appointment_id: number | null; new_appointment_code?: string | null; new_starts_at: string | null; notified_at: string | null; attempts: number };
type FollowUpApi = { id: number; visit_id: number; visit_code: string; patient_id: number; patient_name: string; recommendation: string; earliest_date: string; status: string; booked_appointment_id: number | null };
type WaitlistApi = { id: number; patient_id: number; patient_name: string; patient_phone: string; reason: string; priority: string; preferred_date: string | null; status: string; notes: string | null; created_at: string };
type ContactApi = { id: number; patient_id: number; appointment_id: number | null; absence_case_id: number | null; follow_up_request_id: number | null; channel: string; outcome: string; notes: string | null; attempt_at: string };
type ClosingApi = { id: number; closing_date: string; opening_cash: string; cash_collected: string; card_total: string; instapay_total: string; other_total: string; authorized_expenses: string; expected_cash: string; counted_cash: string; variance: string; notes: string | null; created_at: string };
type DocumentApi = { id: number; patient_id: number; visit_id: number | null; document_type: string; title: string; notes: string | null; original_name: string; mime_type: string; size_bytes: number; created_at: string };
type PrescriptionApi = { id: number; prescription_code: string; patient_id: number; patient_name: string; visit_id: number | null; issue_date: string; diagnosis: string; general_instructions: string | null; status: string; created_at: string; items: Array<{ id: number; medication: string; dose: string; frequency: string; duration: string; instructions: string | null }> };
type RecallApi = { id: number; patient_id: number; patient_name: string; visit_id: number | null; due_date: string; reason: string; priority: string; status: string; notes: string | null; created_at: string };
type LabApi = { id: number; case_code: string; patient_id: number; patient_name: string; visit_id: number | null; restoration: string; tooth: string; material: string | null; shade: string | null; lab_name: string; sent_date: string | null; due_date: string | null; status: string; cost: string; notes: string | null };
type InventoryApi = { id: number; sku: string; name: string; category: string; unit: string; reorder_level: string; on_hand: string; low_stock: boolean; lots: Array<{ id: number; lot_number: string | null; supplier: string | null; expiry_date: string | null; quantity_on_hand: string; unit_cost: string }> };
type MovementApi = { id: number; lot_id: number; item_id: number; item_name: string; movement_type: string; quantity: string; reason: string | null; attempt_date?: string; created_at?: string; occurred_at?: string };
type CycleApi = { id: number; cycle_code: string; machine: string; cycle_started_at: string; operator_name: string; load_description: string; chemical_indicator: string; biological_indicator: string; result: string; notes: string | null };

// ---------- Small helpers ----------

const num = (value: unknown) => { const parsed = Number(value); return Number.isFinite(parsed) ? parsed : 0; };
const str = (value: unknown, fallback = '') => (typeof value === 'string' && value ? value : fallback);
const optStr = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

function errorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (isApiError(error)) return error.message;
  return 'The clinic server did not accept the change.';
}
export { errorMessage };

async function call<T>(promise: Promise<T>): Promise<T> {
  try { return await promise; } catch (error) { throw new Error(errorMessage(error)); }
}

function newKey(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `key-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function timeToMinutes(value: string): number {
  const [clock, period] = value.split(' ');
  const [rawHours, rawMinutes] = clock.split(':').map(Number);
  const hours = (rawHours % 12) + (period === 'PM' ? 12 : 0);
  return hours * 60 + rawMinutes;
}

function minutesToTimeLabel(total: number): string {
  const normalized = ((total % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const minutes = normalized % 60;
  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${String(hour12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
}

function cairoOffsetMs(ts: number): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: CLINIC_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(ts));
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')) - Math.floor(ts / 1000) * 1000;
}

/** Converts a clinic date (YYYY-MM-DD) and time label (09:30 AM) in Cairo to a UTC ISO instant. */
export function cairoToUtcIso(date: string, time: string): string {
  const [year, month, day] = date.split('-').map(Number);
  const minutes = timeToMinutes(time);
  const guess = Date.UTC(year, month - 1, day, Math.floor(minutes / 60), minutes % 60);
  let ts = guess - cairoOffsetMs(guess);
  ts = guess - cairoOffsetMs(ts);
  return `${new Date(ts).toISOString().slice(0, 19)}Z`;
}

function addMinutesIso(iso: string, minutes: number): string {
  return `${new Date(new Date(iso).getTime() + minutes * 60000).toISOString().slice(0, 19)}Z`;
}

function utcToCairoDate(iso: string): string { return dateKey(new Date(iso)); }
function utcToCairoTime(iso: string): string {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: CLINIC_TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(iso));
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  return minutesToTimeLabel(get('hour') * 60 + get('minute'));
}

// ---------- Status and method maps ----------

const API_TO_UI_STATUS: Record<string, AppointmentStatus> = {
  pending: 'Pending', confirmed: 'Confirmed', checked_in: 'Checked in', waiting: 'Waiting',
  in_consultation: 'In consultation', plan_sent: 'Plan sent', payment_pending: 'Payment pending',
  in_treatment: 'In treatment', follow_up_needed: 'Follow-up needed', needs_reschedule: 'Needs reschedule',
  awaiting_return: 'Awaiting return',
  rescheduled: 'Rescheduled', completed: 'Completed', cancelled: 'Cancelled', no_show: 'Cancelled',
};
const UI_TO_API_STATUS: Record<AppointmentStatus, string> = {
  Confirmed: 'confirmed', Pending: 'pending', 'Checked in': 'checked_in', Waiting: 'waiting',
  'In consultation': 'in_consultation', 'Plan sent': 'plan_sent', 'Payment pending': 'payment_pending',
  'In treatment': 'in_treatment', 'Follow-up needed': 'follow_up_needed', 'Needs reschedule': 'needs_reschedule',
  'Awaiting return': 'awaiting_return',
  Rescheduled: 'rescheduled', Completed: 'completed', Cancelled: 'cancelled',
};

type UiMethod = 'Cash' | 'Card' | 'Instapay' | 'Bank transfer' | 'Other';
function apiToUiMethod(method: unknown): UiMethod {
  switch (str(method)) {
    case 'cash': return 'Cash';
    case 'card': return 'Card';
    case 'instapay': return 'Instapay';
    case 'bank_transfer': return 'Bank transfer';
    default: return 'Other';
  }
}
function uiToApiMethod(method: UiMethod): string {
  switch (method) {
    case 'Cash': return 'cash';
    case 'Card': return 'card';
    case 'Instapay': return 'instapay';
    case 'Bank transfer': return 'bank_transfer';
    default: return 'other';
  }
}

type UiCategory = 'Consultation' | 'Treatment' | 'Other';
function uiCategoryToChargeType(category: UiCategory): 'consultation' | 'treatment' | 'other' { return category === 'Consultation' ? 'consultation' : category === 'Treatment' ? 'treatment' : 'other'; }

function describeMedical(value: unknown): string {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (Array.isArray(value)) return value.map((item) => String(item)).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    const obj = value as Row;
    const preferred = obj.notes;
    if (typeof preferred === 'string' && preferred.trim()) return preferred.trim();
    return Object.entries(obj).map(([key, item]) => `${key}: ${Array.isArray(item) ? item.join(', ') : String(item)}`).filter((line) => !line.endsWith(': ')).join('; ');
  }
  return String(value);
}

function describeAllergies(value: unknown): string {
  if (Array.isArray(value)) return value.map(String).filter(Boolean).join(', ');
  if (typeof value === 'string') return value.trim();
  return '';
}

// ---------- Module state ----------

let role: WorkspaceRole = 'doctor';
let snapshot: ClinicSnapshot = EMPTY_SNAPSHOT;

const patientByCode = new Map<string, PatientRecord>();
const patientByNumeric = new Map<number, PatientRecord>();
const appointmentByCode = new Map<string, AppointmentRecord>();
const appointmentByNumeric = new Map<number, AppointmentRecord>();
const visitByCode = new Map<string, Row>();
const visitByNumeric = new Map<number, Row>();
const planByCode = new Map<string, PlanApi>();
const planByNumeric = new Map<number, PlanApi>();
const absenceByCode = new Map<string, AbsenceApi>();
const absenceCaseByCode = new Map<string, AbsenceCaseApi>();
const waitlistByCode = new Map<string, WaitlistApi>();
const paymentIdByReceipt = new Map<string, number>();
const documentByCode = new Map<string, DocumentApi>();
const prescriptionByCode = new Map<string, PrescriptionApi>();
const recallByCode = new Map<string, RecallApi>();
const labByCode = new Map<string, LabApi>();
const inventoryByCode = new Map<string, InventoryApi>();
const cycleByCode = new Map<string, CycleApi>();
const followUpByVisitNumeric = new Map<number, FollowUpApi>();

export function setClinicRole(next: WorkspaceRole) { role = next; }
export function getSnapshot(): ClinicSnapshot { return snapshot; }

/** Load the selected patient's full history independently of the clinic overview limits. */
export async function loadPatientHistory(patientId: string): Promise<{ visits: ClinicalVisit[]; appointments: Appointment[] }> {
  const patient = requirePatient(patientId);
  const [visitResponse, appointmentResponse] = await Promise.all([
    api.listVisits(patient.id), api.listAppointments({ patient_id: patient.id }),
  ]);
  const appointments: Appointment[] = appointmentResponse.data.map((record) => {
    appointmentByCode.set(record.appointment_code, record);
    appointmentByNumeric.set(record.id, record);
    return {
      id: record.appointment_code, patientId, patient: patient.full_name,
      patientPhone: patient.phone, date: utcToCairoDate(record.starts_at),
      time: utcToCairoTime(record.starts_at), treatment: record.visit_type,
      status: API_TO_UI_STATUS[record.status] ?? 'Confirmed', accent: 'teal',
      anesthesiaAt: record.anesthesia_at ?? undefined,
    };
  });
  const visits: ClinicalVisit[] = visitResponse.data.map((record) => {
    const row = record as unknown as Row;
    visitByCode.set(record.visit_code, row);
    visitByNumeric.set(record.id, row);
    const followUp = followUpByVisitNumeric.get(record.id);
    const next = followUp?.booked_appointment_id ? appointmentByNumeric.get(followUp.booked_appointment_id) : undefined;
    return {
      id: record.visit_code, recordStatus: record.status === 'closed' ? 'closed' : 'open', patientId, patientName: patient.full_name,
      appointmentId: record.appointment_id ? appointmentByNumeric.get(record.appointment_id)?.appointment_code ?? '' : '',
      date: dateKey(new Date(record.created_at)),
      chiefComplaint: record.chief_complaint ?? '', examination: record.examination ?? '',
      diagnosis: record.diagnosis ?? '', treatmentPerformed: record.treatment_performed ?? '',
      nextStep: record.recommendation ?? '',
      outcome: record.outcome === 'continue_treatment' ? 'Continue treatment' : record.outcome === 'finish_treatment' ? 'Treatment completed' : 'In progress',
      recommendedStart: record.recommended_follow_up_from ?? undefined,
      nextAppointmentId: next?.appointment_code,
      nextAppointmentDate: next ? utcToCairoDate(next.starts_at) : undefined,
      nextAppointmentTime: next ? utcToCairoTime(next.starts_at) : undefined,
    };
  });
  return { visits, appointments };
}

export type PatientJourneyPlan = { id: string; date: string; status: string; total: number; paid: number; items: Array<{ name: string; tooth: string }> };

export async function loadPatientJourneyPlans(patientId: string): Promise<PatientJourneyPlan[]> {
  const patient = requirePatient(patientId);
  const response = await api.listTreatmentPlans(patient.id);
  return (response.data as Array<PlanApi & { created_at: string }>).map((plan) => ({
    id: plan.plan_code, date: plan.created_at, status: plan.status, total: num(plan.total), paid: num(plan.paid),
    items: plan.items.map((item) => ({ name: item.description, tooth: item.tooth_code ?? '' })),
  }));
}

/** Save the doctor's treatment notes to the patient's own visit record. */
export async function savePatientTreatmentVisit(input: {
  patientId: string; visitCode?: string; appointmentCode?: string;
  diagnosis: string; treatmentPerformed: string; nextStep: string;
}): Promise<string> {
  const patient = requirePatient(input.patientId);
  const [visits, appointments] = await Promise.all([
    call(api.listVisits(patient.id)), call(api.listAppointments({ patient_id: patient.id })),
  ]);
  const body = {
    diagnosis: input.diagnosis.trim(), treatment_performed: input.treatmentPerformed.trim(),
    recommendation: input.nextStep.trim(),
  };
  if (!body.diagnosis || !body.treatment_performed || !body.recommendation) {
    throw new Error('Complete the condition, treatment performed, and next step.');
  }
  if (input.visitCode) {
    const visit = visits.data.find((row) => row.visit_code === input.visitCode);
    if (!visit || visit.status !== 'open') throw new Error('This visit is closed or unavailable.');
    return (await call(api.updateVisit(visit.id, body))).visit.visit_code;
  }
  const appointment = input.appointmentCode
    ? appointments.data.find((row) => row.appointment_code === input.appointmentCode) : undefined;
  if (input.appointmentCode && !appointment) throw new Error('The appointment does not belong to this patient.');
  if (appointment && visits.data.some((row) => row.appointment_id === appointment.id)) {
    throw new Error('This appointment already has a visit record. Select that visit to edit it.');
  }
  return (await call(api.createVisit(patient.id, { ...body, appointment_id: appointment?.id }))).visit.visit_code;
}

function patientCode(numericId: unknown): string {
  return patientByNumeric.get(num(numericId))?.patient_code ?? `#${num(numericId)}`;
}

function mapQueueAppointment(record: AppointmentRecord, index: number): Appointment {
  const accents = ['blue', 'teal', 'gold', 'coral'];
  return {
    id: record.appointment_code, patientId: patientCode(record.patient_id),
    queueNumber: record.queue_number ?? undefined, queueDate: record.queue_date ?? undefined,
    date: utcToCairoDate(record.starts_at), time: utcToCairoTime(record.starts_at),
    patient: record.patient_name, treatment: record.visit_type,
    status: API_TO_UI_STATUS[record.status] ?? 'Confirmed', accent: accents[index % accents.length],
    patientPhone: record.patient_phone,
    anesthesiaAt: record.anesthesia_at ?? undefined,
  };
}

function mapReceptionPlan(plan: PlanApi): ReceptionPlan {
  return {
    id: plan.plan_code, patientId: patientCode(plan.patient_id), patient: plan.patient_name,
    appointmentId: plan.visit_id ? appointmentByNumeric.get(num(visitByNumeric.get(plan.visit_id)?.appointment_id))?.appointment_code : undefined,
    items: plan.items.map((item) => ({ id: `ITEM-${item.id}`, name: item.description, tooth: item.tooth_code ?? '', price: num(item.quoted_amount), status: 'Planned', chargeId: item.charge_id ?? undefined, paid: num(item.paid) })),
    total: num(plan.total), paid: num(plan.paid),
    minimum: plan.minimum_deposit_amount != null ? num(plan.minimum_deposit_amount) : Math.round(num(plan.total) * num(plan.minimum_deposit_percent)) / 100,
    notes: plan.notes ?? '',
  };
}

function mapConsultationCharges(accounts: Awaited<ReturnType<typeof api.listAccountActivity>>): ConsultationCharge[] {
  return accounts.charges.filter((c) => c.charge_type === 'consultation' && c.appointment_id).map((c) => ({
    id: num(c.id), patientId: patientCode(c.patient_id), appointmentId: appointmentByNumeric.get(num(c.appointment_id))?.appointment_code ?? '',
    total: num(c.amount), paid: accounts.payments.filter((p) => num(p.charge_id) === num(c.id)).reduce((sum, p) => sum + num(p.amount), 0),
  })).filter((c) => c.appointmentId);
}

/** Refresh visit and booking links without reloading the whole clinic workspace. */
export async function loadCareCoordination() {
  const [visits, followUps, appointments] = await Promise.all([
    api.listAllVisits(), api.listFollowUps(), api.listAppointments(),
  ]);
  for (const appointment of appointments.data) {
    appointmentByCode.set(appointment.appointment_code, appointment);
    appointmentByNumeric.set(appointment.id, appointment);
  }
  followUpByVisitNumeric.clear();
  for (const request of followUps.data as FollowUpApi[]) followUpByVisitNumeric.set(request.visit_id, request);
  return visits.data.map((record): ClinicalVisit => {
    const row = record as unknown as Row;
    visitByCode.set(record.visit_code, row);
    visitByNumeric.set(record.id, row);
    const request = followUpByVisitNumeric.get(record.id);
    const booked = request?.booked_appointment_id ? appointmentByNumeric.get(request.booked_appointment_id) : undefined;
    return {
      id: record.visit_code, patientId: patientCode(record.patient_id), patientName: record.patient_name,
      appointmentId: record.appointment_id ? appointmentByNumeric.get(record.appointment_id)?.appointment_code ?? '' : '',
      date: record.created_at, chiefComplaint: record.chief_complaint ?? '', examination: record.examination ?? '',
      diagnosis: record.diagnosis ?? '', treatmentPerformed: record.treatment_performed ?? '', nextStep: record.recommendation ?? '',
      outcome: record.outcome === 'continue_treatment' ? 'Continue treatment' : record.outcome === 'finish_treatment' ? 'Treatment completed' : 'In progress',
      recommendedStart: record.recommended_follow_up_from ?? undefined,
      nextAppointmentId: booked?.appointment_code, nextAppointmentDate: booked ? utcToCairoDate(booked.starts_at) : undefined,
      nextAppointmentTime: booked ? utcToCairoTime(booked.starts_at) : undefined,
    };
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export async function loadLiveFlow() {
  const [appointments, plans, accounts, drawer] = await Promise.all([
    api.listAppointments({ date: dateKey() }), api.listAllTreatmentPlans(),
    api.listAccountActivity({ from: dateKey(), to: dateKey() }),
    api.getDrawerPreview(dateKey()),
  ]);
  if (appointments.data.some((a) => !patientByNumeric.has(a.patient_id))) return null;
  for (const a of appointments.data) {
    appointmentByCode.set(a.appointment_code, a);
    appointmentByNumeric.set(a.id, a);
  }
  const rows = plans.data as unknown as PlanApi[];
  for (const plan of rows) { planByCode.set(plan.plan_code, plan); planByNumeric.set(plan.id, plan); }
  return {
    appointments: appointments.data.map((a) => mapQueueAppointment(a, a.id)),
    plans: rows.filter((p) => !['draft', 'cancelled', 'completed'].includes(p.status)).map(mapReceptionPlan),
    consultationCharges: mapConsultationCharges(accounts),
    drawer,
  };
}

function mapFinanceEntries(rows: Array<Record<string, unknown>>): FinanceEntry[] {
  return rows.map((entry) => ({
    id: `FIN-${str(entry.id)}`, date: str(entry.date, dateKey()),
    direction: str(entry.direction) === 'Expense' ? 'Expense' : 'Income',
    category: (['Treatment payment', 'Consultation fee', 'Other income', 'Operating expense', 'Patient refund'].includes(str(entry.category)) ? str(entry.category) : 'Other income') as FinanceEntry['category'],
    description: str(entry.description), patientName: optStr(entry.patient_name), amount: num(entry.amount),
    method: apiToUiMethod(entry.method), createdAt: str(entry.created_at),
  }));
}

function visitCode(numericId: unknown): string | undefined {
  if (numericId === null || numericId === undefined) return undefined;
  return str(visitByNumeric.get(num(numericId))?.visit_code) || undefined;
}
function numericFromCode(prefix: string, code: string): number | null {
  if (!code.startsWith(prefix)) return null;
  const parsed = Number(code.slice(prefix.length));
  return Number.isFinite(parsed) ? parsed : null;
}

function activePlanApi(): PlanApi | null {
  const plan = planByCode.get(snapshot.treatmentPlan.id);
  return plan ?? null;
}

// ---------- Loading ----------

async function loadEveryPatient(): Promise<PatientRecord[]> {
  const all: PatientRecord[] = [];
  for (let page = 1; page <= 50; page += 1) {
    const response = await api.listPatients({ page, per_page: 100 });
    all.push(...response.data);
    if (response.data.length < 100) break;
  }
  return all;
}

export async function loadAll(): Promise<ClinicSnapshot> {
  const [patientRows, appointmentsRes, visitsRes, plansRes, accounts, transactionsRes, absencesRes, waitlistRes, contactRes, closingsRes, documentsRes, prescriptionsRes, recallRes, labRes, inventoryRes, movementsRes, cyclesRes, followUpsRes, drawer] = await Promise.all([
    loadEveryPatient(),
    api.listAppointments(),
    api.listAllVisits(),
    api.listAllTreatmentPlans(),
    api.listAccountActivity(),
    api.listFinanceTransactions(),
    api.listAbsences(),
    api.listWaitlist(),
    api.listContactLogs(),
    api.listClosings(),
    api.listAllDocuments(),
    api.listAllPrescriptions(),
    api.listRecallTasks(),
    api.listLabCases(),
    api.listInventory(),
    api.listInventoryMovements().catch(() => ({ data: [] as unknown[] })),
    api.listSterilizationCycles(),
    api.listFollowUps(),
    api.getDrawerPreview(dateKey()),
  ]);

  patientByCode.clear(); patientByNumeric.clear();
  for (const patient of patientRows) { patientByCode.set(patient.patient_code, patient); patientByNumeric.set(patient.id, patient); }

  appointmentByCode.clear(); appointmentByNumeric.clear();
  for (const appointment of appointmentsRes.data) { appointmentByCode.set(appointment.appointment_code, appointment); appointmentByNumeric.set(appointment.id, appointment); }

  const visitRows = visitsRes.data as unknown as Array<Row>;
  visitByCode.clear(); visitByNumeric.clear();
  for (const visit of visitRows) { visitByCode.set(str(visit.visit_code), visit); visitByNumeric.set(num(visit.id), visit); }

  const planRows = plansRes.data as unknown as PlanApi[];
  planByCode.clear(); planByNumeric.clear();
  for (const plan of planRows) { planByCode.set(plan.plan_code, plan); planByNumeric.set(plan.id, plan); }

  const absenceRows = absencesRes.data as unknown as AbsenceApi[];
  absenceByCode.clear();
  for (const absence of absenceRows) absenceByCode.set(`ABS-${absence.id}`, absence);

  const caseLists = await Promise.all(absenceRows.map((absence) => api.listAbsenceCases(absence.id).catch(() => ({ data: [] as unknown[] }))));
  absenceCaseByCode.clear();
  const caseRows: AbsenceCaseApi[] = [];
  for (const list of caseLists) for (const row of list.data as unknown as AbsenceCaseApi[]) { caseRows.push(row); absenceCaseByCode.set(`CASE-${row.id}`, row); }

  const waitlistRows = waitlistRes.data as unknown as WaitlistApi[];
  waitlistByCode.clear();
  for (const entry of waitlistRows) waitlistByCode.set(`WL-${entry.id}`, entry);

  const followUps = followUpsRes.data as unknown as FollowUpApi[];
  followUpByVisitNumeric.clear();
  for (const request of followUps) followUpByVisitNumeric.set(request.visit_id, request);
  const pendingFollowUpPatients = new Set(followUps.filter((request) => request.status === 'pending').map((request) => request.patient_id));

  const recallRows = recallRes.data as unknown as RecallApi[];
  recallByCode.clear();
  for (const task of recallRows) recallByCode.set(`REC-${task.id}`, task);

  const labRows = labRes.data as unknown as LabApi[];
  labByCode.clear();
  for (const item of labRows) labByCode.set(item.case_code, item);

  const inventoryRows = inventoryRes.data as unknown as InventoryApi[];
  inventoryByCode.clear();
  for (const item of inventoryRows) inventoryByCode.set(`INV-${item.id}`, item);

  const cycleRows = cyclesRes.data as unknown as CycleApi[];
  cycleByCode.clear();
  for (const cycle of cycleRows) cycleByCode.set(cycle.cycle_code, cycle);

  const documentRows = documentsRes.data as unknown as DocumentApi[];
  documentByCode.clear();
  for (const doc of documentRows) documentByCode.set(`DOC-${doc.id}`, doc);

  const prescriptionRows = prescriptionsRes.data as unknown as PrescriptionApi[];
  prescriptionByCode.clear();
  for (const item of prescriptionRows) prescriptionByCode.set(item.prescription_code, item);

  paymentIdByReceipt.clear();
  for (const payment of accounts.payments) paymentIdByReceipt.set(str(payment.receipt_number), num(payment.id));

  // --- patients ---
  const lastVisitByPatient = new Map<number, string>();
  for (const visit of visitRows) {
    const numericId = num(visit.patient_id);
    const created = str(visit.created_at);
    const current = lastVisitByPatient.get(numericId);
    if (!current || created > current) lastVisitByPatient.set(numericId, created);
  }
  const patients: Patient[] = patientRows.map((record) => {
    const lastVisit = lastVisitByPatient.get(record.id);
    const emergency = [record.emergency_contact_name, record.emergency_contact_phone].filter(Boolean).join(' · ');
    return {
      name: record.full_name,
      id: record.patient_code,
      phone: record.phone,
      lastVisit: lastVisit ? formatClinicDate(dateKey(new Date(lastVisit)), { day: '2-digit', month: 'short', year: 'numeric' }) : 'New patient',
      status: pendingFollowUpPatients.has(record.id) ? 'Follow-up' : 'Active',
      balance: money(num(record.balance)),
      gender: record.sex || 'Not specified',
      birthDate: record.birth_date ?? '',
      email: record.email || 'Not provided',
      emergencyContact: emergency || 'Not provided',
      medicalHistory: describeMedical(record.medical_history) || 'None recorded',
      allergies: describeAllergies(record.allergies) || 'None recorded',
    };
  });

  // --- appointments ---
  const accents = ['blue', 'teal', 'gold', 'coral'];
  const appointments: Appointment[] = appointmentsRes.data.map((record) => ({
    id: record.appointment_code,
    patientId: patientCode(record.patient_id),
    queueNumber: record.queue_number ?? undefined,
    queueDate: record.queue_date ?? undefined,
    date: utcToCairoDate(record.starts_at),
    time: utcToCairoTime(record.starts_at),
    patient: record.patient_name,
    treatment: record.visit_type,
    status: API_TO_UI_STATUS[record.status] ?? 'Confirmed',
    accent: accents[record.id % accents.length],
    patientPhone: record.patient_phone,
    anesthesiaAt: record.anesthesia_at ?? undefined,
    rescheduledFromId: record.rescheduled_from_id ? appointmentByNumeric.get(record.rescheduled_from_id)?.appointment_code : undefined,
  }));

  // --- visits ---
  const clinicalVisits: ClinicalVisit[] = visitRows.map((visit) => {
    const followUp = followUpByVisitNumeric.get(num(visit.id));
    const booked = followUp?.booked_appointment_id ? appointmentByNumeric.get(followUp.booked_appointment_id) : undefined;
    const rawOutcome = str(visit.outcome, 'in_progress');
    const outcome: ClinicalVisit['outcome'] = rawOutcome === 'continue_treatment' ? 'Continue treatment' : rawOutcome === 'finish_treatment' ? 'Treatment completed' : 'In progress';
    return {
      id: str(visit.visit_code),
      patientId: patientCode(visit.patient_id),
      patientName: str(visit.patient_name),
      appointmentId: visit.appointment_id ? appointmentByNumeric.get(num(visit.appointment_id))?.appointment_code ?? '' : '',
      date: str(visit.created_at),
      chiefComplaint: str(visit.chief_complaint),
      examination: str(visit.examination),
      diagnosis: str(visit.diagnosis),
      treatmentPerformed: str(visit.treatment_performed),
      nextStep: str(visit.recommendation),
      outcome,
      recommendedStart: optStr(visit.recommended_follow_up_from),
      nextAppointmentId: booked?.appointment_code,
      nextAppointmentDate: booked ? utcToCairoDate(booked.starts_at) : undefined,
      nextAppointmentTime: booked ? utcToCairoTime(booked.starts_at) : undefined,
    };
  }).sort((a, b) => b.date.localeCompare(a.date));

  // --- absences and cases ---
  const doctorAbsences: DoctorAbsence[] = absenceRows.map((absence) => ({
    id: `ABS-${absence.id}`,
    doctorName: '',
    startDate: utcToCairoDate(absence.starts_at),
    endDate: dateKey(new Date(new Date(absence.ends_at).getTime() - 60000)),
    reason: absence.reason,
    createdAt: absence.starts_at,
    affectedCount: absence.cases_total,
  }));
  const absenceCases: AbsenceRebookingCase[] = caseRows.map((row) => {
    const newStart = row.new_starts_at ? new Date(row.new_starts_at) : null;
    return {
      id: `CASE-${row.id}`,
      patientId: patientCode(row.patient_id),
      absenceId: `ABS-${row.absence_id}`,
      appointmentId: row.appointment_code ?? appointmentByNumeric.get(row.appointment_id)?.appointment_code ?? `#${row.appointment_id}`,
      patientName: row.patient_name,
      patientPhone: row.patient_phone,
      originalDate: utcToCairoDate(row.old_starts_at),
      originalTime: utcToCairoTime(row.old_starts_at),
      replacementAppointmentId: row.new_appointment_id ? row.new_appointment_code ?? appointmentByNumeric.get(row.new_appointment_id)?.appointment_code ?? `#${row.new_appointment_id}` : undefined,
      newDate: newStart ? utcToCairoDate(row.new_starts_at as string) : undefined,
      newTime: newStart ? utcToCairoTime(row.new_starts_at as string) : undefined,
      contactStatus: row.status === 'resolved' || row.notified_at ? 'Contacted' : row.attempts > 0 ? 'No answer' : 'Pending call',
      callAttempts: row.attempts,
      contactedAt: row.notified_at ?? undefined,
    };
  });

  // --- waitlist ---
  const waitlist: WaitlistRequest[] = waitlistRows.map((entry) => {
    const bookedMatch = entry.notes?.match(/Booked appointment: (\d+)/);
    const bookedCode = bookedMatch ? appointmentByNumeric.get(Number(bookedMatch[1]))?.appointment_code : undefined;
    return {
      id: `WL-${entry.id}`,
      patientId: patientCode(entry.patient_id),
      patientName: entry.patient_name,
      patientPhone: entry.patient_phone,
      treatment: entry.reason,
      preferredFrom: entry.preferred_date ?? dateKey(),
      priority: entry.priority === 'urgent' ? 'Urgent' : entry.priority === 'soon' ? 'Soon' : 'Flexible',
      status: entry.status === 'booked' ? 'Booked' : entry.status === 'removed' ? 'Removed' : 'Waiting',
      createdAt: entry.created_at,
      bookedAppointmentId: bookedCode,
    };
  });

  // --- contact logs ---
  const taskIdFor = (row: ContactApi): string => {
    if (row.notes?.startsWith('task:')) return row.notes.slice(5);
    if (row.absence_case_id) return `absence:CASE-${row.absence_case_id}`;
    if (row.appointment_id) {
      const appointment = appointmentByNumeric.get(row.appointment_id);
      return `appointment:${appointment?.appointment_code ?? row.appointment_id}`;
    }
    const patient = patientByNumeric.get(row.patient_id);
    return `patient:${patient?.patient_code ?? row.patient_id}`;
  };
  const contactLogs: ContactLog[] = [];
  const grouped = new Map<string, ContactApi[]>();
  for (const row of contactRes.data as unknown as ContactApi[]) {
    const taskId = taskIdFor(row);
    const list = grouped.get(taskId) ?? [];
    list.push(row);
    grouped.set(taskId, list);
  }
  for (const [taskId, rows] of grouped) {
    const sorted = rows.slice().sort((a, b) => b.attempt_at.localeCompare(a.attempt_at));
    const reached = sorted.find((row) => ['reached', 'scheduled'].includes(row.outcome));
    contactLogs.push({
      taskId,
      status: reached ? 'Contacted' : 'No answer',
      attempts: sorted.length,
      lastAttemptAt: sorted[0].attempt_at,
      completedAt: reached?.attempt_at,
      channel: sorted[0].channel === 'whatsapp' ? 'WhatsApp' : 'Phone',
    });
  }

  // --- finance entries ---
  const txRows = transactionsRes.data;
  const financeEntries = mapFinanceEntries(txRows);

  // --- daily closings ---
  const closingRows = closingsRes.data as unknown as ClosingApi[];
  const dailyClosings: DailyClosing[] = closingRows.map((closing) => {
    const cashIncome = num(closing.cash_collected);
    const cardIncome = num(closing.card_total);
    const transferIncome = num(closing.instapay_total) + num(closing.other_total);
    const expenses = num(closing.authorized_expenses);
    const income = cashIncome + cardIncome + transferIncome + expenses;
    return {
      id: `CLS-${closing.id}`,
      date: closing.closing_date,
      income,
      expenses,
      net: income - expenses,
      cashIncome,
      expectedCash: num(closing.expected_cash),
      countedCash: num(closing.counted_cash),
      cashVariance: num(closing.variance),
      cardIncome,
      transferIncome,
      transactionCount: financeEntries.filter((entry) => entry.date === closing.closing_date).length,
      note: closing.notes ?? '',
      closedAt: closing.created_at,
    };
  });

  // --- patient accounts ---
  const paymentCategoryById = new Map<number, UiCategory>();
  const patientAccount: PatientAccountEntry[] = [];
  for (const payment of accounts.payments) {
    const chargeType = optStr(payment.charge_type);
    const category: UiCategory = chargeType === 'consultation' ? 'Consultation' : chargeType === 'treatment' ? 'Treatment' : chargeType === 'other' ? 'Other' : payment.treatment_plan_id ? 'Treatment' : 'Other';
    paymentCategoryById.set(num(payment.id), category);
    patientAccount.push({
      id: `PAY-${num(payment.id)}`,
      patientId: patientCode(payment.patient_id),
      patientName: str(payment.patient_name),
      date: str(payment.date, dateKey()),
      type: 'Payment',
      category,
      description: str(payment.notes) || 'Patient payment',
      amount: num(payment.amount),
      method: apiToUiMethod(payment.method),
      receiptId: str(payment.receipt_number),
      visitId: visitCode(payment.visit_id),
      createdAt: str(payment.created_at),
    });
  }
  for (const charge of accounts.charges) {
    const chargeType = str(charge.charge_type);
    const category: UiCategory = chargeType === 'consultation' ? 'Consultation' : chargeType === 'treatment' ? 'Treatment' : 'Other';
    patientAccount.push({
      id: str(charge.charge_code, `CH-${num(charge.id)}`),
      patientId: patientCode(charge.patient_id),
      patientName: str(charge.patient_name),
      date: str(charge.date, dateKey()),
      type: 'Charge',
      category,
      description: str(charge.description),
      amount: num(charge.amount),
      visitId: visitCode(charge.visit_id),
      createdAt: str(charge.created_at),
    });
  }
  for (const refund of accounts.refunds) {
    const originalPaymentId = num(refund.original_payment_id);
    patientAccount.push({
      id: `REF-${num(refund.id)}`,
      patientId: patientCode(refund.patient_id),
      patientName: str(refund.patient_name),
      date: str(refund.date, dateKey()),
      type: 'Refund',
      category: paymentCategoryById.get(originalPaymentId) ?? 'Other',
      description: str(refund.reason) || 'Patient refund',
      amount: num(refund.amount),
      method: apiToUiMethod(refund.method),
      receiptId: str(refund.refund_number),
      referenceReceiptId: str(refund.original_receipt_number),
      visitId: visitCode(refund.visit_id),
      createdAt: str(refund.created_at),
    });
  }
  patientAccount.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

  // --- active treatment plan ---
  const activePlan = planRows.find((plan) => plan.status !== 'cancelled' && plan.status !== 'completed')
    ?? planRows.find((plan) => plan.status !== 'cancelled')
    ?? planRows[0];
  let treatmentPlan: TreatmentPlan;
  if (activePlan) {
    const refundedByPayment = new Map<number, number>();
    for (const refund of accounts.refunds) {
      const original = num(refund.original_payment_id);
      refundedByPayment.set(original, (refundedByPayment.get(original) ?? 0) + num(refund.amount));
    }
    const payments: PlanPayment[] = accounts.payments
      .filter((payment) => num(payment.treatment_plan_id) === activePlan.id)
      .map((payment) => ({
        id: `PAY-${num(payment.id)}`,
        receiptId: str(payment.receipt_number),
        amount: num(payment.amount),
        method: apiToUiMethod(payment.method),
        date: formatClinicDateTime(str(payment.created_at)),
        visitId: visitCode(payment.visit_id),
        refundedAmount: refundedByPayment.get(num(payment.id)) ?? 0,
      }));
    treatmentPlan = {
      id: activePlan.plan_code,
      patient: activePlan.patient_name || patientByNumeric.get(activePlan.patient_id)?.full_name || '',
      items: activePlan.items.map((item) => ({
        id: `ITEM-${item.id}`,
        name: item.description,
        tooth: item.tooth_code ? `#${item.tooth_code}` : '—',
        price: num(item.quoted_amount),
        status: item.status === 'completed' ? 'Completed' : item.status === 'in_progress' ? 'In progress' : 'Planned',
      })),
      discount: num(activePlan.discount),
      minimumDepositPercent: num(activePlan.minimum_deposit_percent),
      status: activePlan.status === 'draft' ? 'Draft' : 'Sent to reception',
      payments,
    };
  } else {
    treatmentPlan = { ...EMPTY_SNAPSHOT.treatmentPlan };
  }

  // --- documents ---
  const patientDocuments: ClinicStoredFile[] = documentRows.map((doc) => ({
    id: `DOC-${doc.id}`,
    patientId: patientCode(doc.patient_id),
    visitId: visitCode(doc.visit_id),
    category: (['X-ray', 'Clinical photo', 'Consent', 'Referral', 'Other'].includes(doc.document_type) ? doc.document_type : 'Other') as ClinicStoredFile['category'],
    title: doc.title,
    notes: doc.notes ?? '',
    fileName: doc.original_name,
    mimeType: doc.mime_type,
    size: num(doc.size_bytes),
    uploadedAt: doc.created_at,
  }));

  // --- prescriptions ---
  const prescriptions: PrescriptionRecord[] = prescriptionRows.map((item) => ({
    id: item.prescription_code,
    patientId: patientCode(item.patient_id),
    patientName: item.patient_name || patientByNumeric.get(item.patient_id)?.full_name || '',
    visitId: visitCode(item.visit_id),
    issueDate: item.issue_date,
    diagnosis: item.diagnosis,
    medications: item.items.map((med) => ({ name: med.medication, dose: med.dose, frequency: med.frequency, duration: med.duration, instructions: med.instructions ?? '' })),
    generalInstructions: item.general_instructions ?? '',
    status: item.status === 'approved' ? 'Issued' : item.status === 'cancelled' ? 'Cancelled' : 'Draft',
    createdAt: item.created_at,
  }));

  // --- recall ---
  const recallTasks: RecallTask[] = recallRows.map((task) => ({
    id: `REC-${task.id}`,
    patientId: patientCode(task.patient_id),
    patientName: task.patient_name,
    dueDate: task.due_date,
    reason: task.reason,
    priority: task.priority === 'Urgent' ? 'Urgent' : task.priority === 'High' || task.priority === 'Soon' ? 'Soon' : 'Routine',
    status: task.status === 'Scheduled' ? 'Booked' : task.status === 'Cancelled' ? 'Dismissed' : (task.status as RecallTask['status']),
    sourceVisitId: task.visit_id ? visitCode(task.visit_id) : undefined,
    notes: task.notes ?? undefined,
    createdAt: task.created_at,
  }));

  // --- lab ---
  const LAB_STATUS: Record<string, LabCase['status']> = { planned: 'Planned', sent: 'Sent to lab', in_lab: 'Trial ready', received: 'Trial ready', fitted: 'Delivered', remake: 'Adjustment', cancelled: 'Cancelled' };
  const labCases: LabCase[] = labRows.map((item) => ({
    id: item.case_code,
    patientId: patientCode(item.patient_id),
    patientName: item.patient_name,
    visitId: visitCode(item.visit_id),
    restoration: item.restoration,
    tooth: item.tooth,
    material: item.material ?? '',
    shade: item.shade ?? '',
    labName: item.lab_name,
    sentDate: item.sent_date ?? dateKey(),
    dueDate: item.due_date ?? dateKey(),
    status: LAB_STATUS[item.status] ?? 'Planned',
    cost: num(item.cost),
    notes: item.notes ?? '',
  }));

  // --- inventory ---
  const inventoryItems: InventoryItem[] = inventoryRows.map((item) => {
    const primaryLot = item.lots[0];
    return {
      id: `INV-${item.id}`,
      name: item.name,
      category: item.category,
      quantity: num(item.on_hand),
      unit: item.unit,
      minimumQuantity: num(item.reorder_level),
      lotNumber: primaryLot?.lot_number ?? '',
      expiryDate: primaryLot?.expiry_date ?? '',
      supplier: primaryLot?.supplier ?? '',
      updatedAt: '',
    };
  });
  const MOVEMENT_TYPE: Record<string, InventoryMovement['type']> = { opening: 'Stock in', restock: 'Stock in', return: 'Stock in', usage: 'Used', expired: 'Waste', waste: 'Waste', return_to_supplier: 'Waste', adjustment: 'Adjustment' };
  const movementRows = (movementsRes.data ?? []) as unknown as MovementApi[];
  const inventoryMovements: InventoryMovement[] = movementRows.map((movement) => ({
    id: `MOV-${movement.id}`,
    itemId: `INV-${movement.item_id}`,
    type: MOVEMENT_TYPE[movement.movement_type] ?? 'Adjustment',
    quantity: Math.abs(num(movement.quantity)),
    reason: movement.reason ?? '',
    date: str(movement.created_at ?? movement.attempt_date ?? movement.occurred_at),
  }));

  // --- sterilization ---
  const INDICATOR: Record<string, SterilizationCycle['chemicalIndicator']> = { pass: 'Passed', fail: 'Failed', pending: 'Pending' };
  const BIOLOGICAL: Record<string, SterilizationCycle['biologicalIndicator']> = { pass: 'Passed', fail: 'Failed', pending: 'Pending', not_required: 'Not required' };
  const sterilizationCycles: SterilizationCycle[] = cycleRows.map((cycle) => ({
    id: cycle.cycle_code,
    dateTime: cycle.cycle_started_at,
    autoclave: cycle.machine,
    cycleNumber: cycle.cycle_code,
    operator: cycle.operator_name,
    loadDescription: cycle.load_description,
    chemicalIndicator: INDICATOR[cycle.chemical_indicator] ?? 'Pending',
    biologicalIndicator: BIOLOGICAL[cycle.biological_indicator] ?? 'Not required',
    result: cycle.result === 'pass' ? 'Passed' : cycle.result === 'fail' ? 'Failed' : 'Pending',
    notes: cycle.notes ?? '',
  }));

  snapshot = {
    patients, appointments, treatmentPlan, clinicalVisits, doctorAbsences, absenceCases, waitlist, contactLogs,
    receptionPlans: planRows.filter((plan) => !['draft', 'cancelled', 'completed'].includes(plan.status)).map(mapReceptionPlan),
    consultationCharges: mapConsultationCharges(accounts),
    drawer,
    financeEntries, dailyClosings, patientAccount, patientDocuments, prescriptions, recallTasks, labCases,
    inventoryItems, inventoryMovements, sterilizationCycles,
  };
  return snapshot;
}

// ---------- Validation helpers ----------

function assertDayOpen() {
  if (snapshot.dailyClosings.some((closing) => closing.date === dateKey())) {
    throw new Error('Today is closed. Ask the doctor/owner to review the closing before adding more transactions.');
  }
}

function requirePatient(patientCodeValue: string): PatientRecord {
  const patient = patientByCode.get(patientCodeValue);
  if (!patient) throw new Error('Select a registered patient first.');
  return patient;
}

export async function loadPatientChartHistory(patientId: string) {
  return (await call(api.listChartHistory(requirePatient(patientId).id))).data;
}

export async function savePatientChart(patientId: string, chart: Record<string, unknown>) {
  return call(api.saveChart(requirePatient(patientId).id, { chart_data: chart }));
}

// ---------- Patients ----------

export async function createPatient(input: { fullName: string; phone: string; gender?: string; birthDate: string; email?: string; emergencyContact?: string; medicalHistory?: string; allergies?: string }) {
  const body: Record<string, unknown> = {
    full_name: input.fullName.trim(),
    phone: input.phone.trim(),
    birth_date: input.birthDate || undefined,
    sex: input.gender || undefined,
    email: input.email?.trim() || undefined,
  };
  const contact = input.emergencyContact?.trim();
  if (contact) {
    const [name, ...phoneParts] = contact.split('·').map((part) => part.trim());
    body.emergency_contact_name = name || contact;
    body.emergency_contact_phone = phoneParts.join(' · ') || undefined;
  }
  // Medical fields are owner-only on the server; reception never sends them.
  if (role === 'doctor') {
    const history = input.medicalHistory?.trim();
    if (history) body.medical_history = { notes: history };
    const allergies = input.allergies?.trim();
    if (allergies) body.allergies = allergies.split(',').map((item) => item.trim()).filter(Boolean);
  }
  const response = await call(api.createPatient(body));
  return response.patient;
}

// ---------- Appointments ----------

export async function checkInPatient(patientId: string) {
  const patient = requirePatient(patientId);
  const result = await call(api.checkInWalkIn(patient.id));
  return result.appointment;
}

export async function sendPatientTreatmentOptions(appointmentCode: string, options: TreatmentOption[], selected: number, minimum: number, additional: TreatmentOption[] = []) {
  const appointment = appointmentByCode.get(appointmentCode);
  const choice = options[selected];
  const billable = choice ? [choice, ...additional] : [];
  const total = billable.reduce((sum, item) => sum + item.price, 0);
  if (!appointment || !choice || billable.some((item) => !item.name.trim() || !Number.isFinite(item.price) || item.price <= 0) || !Number.isFinite(minimum) || minimum < 0 || minimum > total) {
    throw new Error('Enter a treatment, a valid price and a minimum payment up to that price.');
  }
  const existing = [...visitByNumeric.values()].find((visit) => num(visit.appointment_id) === appointment.id && str(visit.status) === 'open');
  const visitId = existing ? num(existing.id) : (await call(api.createVisit(appointment.patient_id, { appointment_id: appointment.id }))).visit.id;
  const notes = options.map((option, index) => `${index === selected ? 'Selected' : 'Alternative'}: ${option.name} — ${money(option.price)}`).join('\n');
  const result = await call(api.createTreatmentPlan(appointment.patient_id, {
    visit_id: visitId, minimum_deposit_amount: minimum.toFixed(2), notes,
    items: billable.map((item) => ({ description: item.name.trim(), tooth_code: item.tooth?.trim() || undefined, unit_price: item.price.toFixed(2) })),
  })) as { plan: { id: number } };
  await call(api.updateTreatmentPlan(result.plan.id, { status: 'approved' }));
  await call(api.invoiceTreatmentPlan(result.plan.id));
  await call(api.updateAppointment(appointment.id, { status: 'plan_sent' }));
}

export async function collectReceptionPlan(planCode: string, amount: number, method: UiMethod, itemId?: string) {
  const plan = planByCode.get(planCode);
  if (!plan || !Number.isFinite(amount) || amount <= 0 || amount > num(plan.total) - num(plan.paid)) {
    throw new Error('Enter an amount within the remaining treatment balance.');
  }
  const item = itemId ? plan.items.find((entry) => `ITEM-${entry.id}` === itemId) : undefined;
  if (itemId && (!item || amount > num(item.quoted_amount) - num(item.paid))) throw new Error('Payment exceeds the remaining amount for this treatment.');
  await call(api.recordPayment(plan.patient_id, {
    amount: amount.toFixed(2), method: uiToApiMethod(method), treatment_plan_id: plan.id,
    charge_id: item?.charge_id ?? undefined,
    notes: item ? `${plan.plan_code} · ${item.description}${item.tooth_code ? ` · Tooth ${item.tooth_code}` : ''}` : `Treatment plan ${plan.plan_code}`, idempotency_key: newKey(),
  }));
}


export async function collectConsultation(charge: ConsultationCharge, amount: number, method: UiMethod) {
  const patient = requirePatient(charge.patientId);
  if (!Number.isFinite(amount) || amount <= 0 || amount > charge.total - charge.paid) {
    throw new Error('Enter an amount within the remaining consultation balance.');
  }
  await call(api.recordPayment(patient.id, {
    amount: amount.toFixed(2), method: uiToApiMethod(method), charge_id: charge.id,
    notes: 'Consultation fee', idempotency_key: newKey(),
  }));
}

export async function recordWithdrawal(amount: number, method: 'cash' | 'instapay', notes: string) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter a positive withdrawal amount.');
  await call(api.recordOwnerWithdrawal({ amount: amount.toFixed(2), method, notes: notes.trim() || undefined }));
}

export async function createAppointmentFor(input: { patientId: string; date: string; time: string; treatment: string }) {
  const patient = requirePatient(input.patientId);
  const startsAt = cairoToUtcIso(input.date, input.time);
  await call(api.createAppointment({ patient_id: patient.id, starts_at: startsAt, ends_at: addMinutesIso(startsAt, 30), visit_type: input.treatment }));
}

export async function setAppointmentStatus(code: string, status: AppointmentStatus) {
  const appointment = appointmentByCode.get(code);
  if (!appointment) throw new Error('Appointment not found.');
  await call(api.updateAppointment(appointment.id, { status: UI_TO_API_STATUS[status] }));
}

export async function recordAnesthesia(code: string, administeredAt: string) {
  const appointment = appointmentByCode.get(code);
  if (!appointment) throw new Error('Appointment not found.');
  await call(api.recordAppointmentAnesthesia(appointment.id, administeredAt));
}

export async function editAppointment(code: string, input: { date: string; time: string; treatment: string; status: AppointmentStatus }) {
  const appointment = appointmentByCode.get(code);
  if (!appointment) throw new Error('Appointment not found.');
  const startsAt = cairoToUtcIso(input.date, input.time);
  const body: Record<string, unknown> = { visit_type: input.treatment, status: UI_TO_API_STATUS[input.status] };
  if (input.status !== 'Cancelled' && input.status !== 'Rescheduled') {
    body.starts_at = startsAt;
    body.ends_at = addMinutesIso(startsAt, 30);
  }
  await call(api.updateAppointment(appointment.id, body));
}

export async function moveAppointmentTo(code: string, date: string, time: string) {
  const appointment = appointmentByCode.get(code);
  if (!appointment) throw new Error('Appointment not found.');
  const startsAt = cairoToUtcIso(date, time);
  await call(api.updateAppointment(appointment.id, { starts_at: startsAt, ends_at: addMinutesIso(startsAt, 30) }));
}

export async function resolveAppointmentConflict(sourceCode: string, targetCode: string, date: string, time: string,
  sourceDate: string, sourceTime: string, targetDate: string, targetTime: string) {
  const source = appointmentByCode.get(sourceCode);
  const target = appointmentByCode.get(targetCode);
  if (!source || !target) throw new Error('Appointment not found. Refresh and try again.');
  if (Date.parse(source.starts_at) !== Date.parse(cairoToUtcIso(sourceDate, sourceTime)) ||
      Date.parse(target.starts_at) !== Date.parse(cairoToUtcIso(targetDate, targetTime))) {
    throw new Error('An appointment changed. Refresh and try again.');
  }
  await call(api.resolveAppointmentConflict({
    source_id: source.id, target_id: target.id, source_version: source.version, target_version: target.version,
    alternate_start: cairoToUtcIso(date, time),
  }));
}

export async function cancelAppointmentByCode(code: string) {
  const appointment = appointmentByCode.get(code);
  if (!appointment) throw new Error('Appointment not found.');
  await call(api.cancelAppointment(appointment.id));
}

// ---------- Doctor absences ----------

export async function createAbsenceFor(input: { startDate: string; endDate: string; reason: string }): Promise<string> {
  const startsAt = cairoToUtcIso(input.startDate, '12:00 AM');
  const endsAt = cairoToUtcIso(addDaysToDateKey(input.endDate, 1), '12:00 AM');
  const response = await call(api.createAbsence({ starts_at: startsAt, ends_at: endsAt, reason: input.reason.trim() })) as { absence_id?: number };
  return `ABS-${num(response.absence_id)}`;
}

export async function rescheduleAbsenceCaseTo(caseCode: string, date: string, time: string) {
  const absenceCase = absenceCaseByCode.get(caseCode);
  if (!absenceCase) throw new Error('Absence case not found.');
  const startsAt = cairoToUtcIso(date, time);
  await call(api.bookAbsenceCase(absenceCase.id, { starts_at: startsAt, ends_at: addMinutesIso(startsAt, 30) }));
}

export async function markAbsenceCaseContact(caseCode: string, contacted: boolean) {
  const absenceCase = absenceCaseByCode.get(caseCode);
  if (!absenceCase) throw new Error('Absence case not found.');
  if (contacted && !absenceCase.new_appointment_id) throw new Error('Book a new appointment before marking the patient as contacted.');
  await call(api.contactAbsenceCase(absenceCase.id, { channel: 'phone', outcome: contacted ? 'notified' : 'no_answer' }));
}

// ---------- Follow-ups ----------

export async function bookFollowUpFor(visitCodeValue: string, date: string, time: string, treatment: string) {
  const visit = visitByCode.get(visitCodeValue);
  if (!visit) throw new Error('Visit record not found.');
  const request = followUpByVisitNumeric.get(num(visit.id));
  if (!request) throw new Error('No follow-up request exists for this visit.');
  await bookFollowUpRequest(request.id, date, time, treatment);
}

export async function bookFollowUpRequest(requestId: number, date: string, time: string, treatment: string) {
  const startsAt = cairoToUtcIso(date, time);
  await call(api.bookFollowUp(requestId, {
    starts_at: startsAt,
    ends_at: addMinutesIso(startsAt, 30),
    visit_type: `${treatment} · Follow-up`,
    idempotency_key: newKey(),
  }));
}

// ---------- Clinical visits ----------

export async function saveVisitNotes(visit: ClinicalVisit) {
  const patient = requirePatient(visit.patientId);
  const appointment = appointmentByCode.get(visit.appointmentId);
  const existing = visitByCode.get(visit.id) ?? [...visitByNumeric.values()].find((row) => appointment && num(row.appointment_id) === appointment.id && str(row.status) === 'open');
  const payload: Record<string, unknown> = {
    chief_complaint: visit.chiefComplaint || undefined,
    examination: visit.examination || undefined,
    diagnosis: visit.diagnosis || undefined,
    treatment_performed: visit.treatmentPerformed || undefined,
    recommendation: visit.nextStep || undefined,
    recommended_follow_up_from: visit.recommendedStart || undefined,
  };
  if (existing) {
    await call(api.updateVisit(num(existing.id), {
      chief_complaint: visit.chiefComplaint, examination: visit.examination, diagnosis: visit.diagnosis,
      treatment_performed: visit.treatmentPerformed, recommendation: visit.nextStep,
      recommended_follow_up_from: visit.recommendedStart || undefined,
    }));
  } else {
    await call(api.createVisit(patient.id, { ...payload, appointment_id: appointment?.id }));
  }
}

export async function finishVisit(visit: ClinicalVisit, outcome: 'Continue treatment' | 'Treatment completed') {
  await saveVisitNotes(visit);
  const rows = (await call(api.listAllVisits())).data;
  const appointment = appointmentByCode.get(visit.appointmentId);
  const open = rows.find((row) => (appointment ? row.appointment_id === appointment.id : false) && row.status === 'open');
  if (!open) throw new Error('The open visit record could not be found on the server.');
  const isContinue = outcome === 'Continue treatment';
  const recommended = visit.recommendedStart ?? dateKey();
  await call(api.closeVisit(open.id, {
    outcome: isContinue ? 'continue_treatment' : 'finish_treatment',
    diagnosis: visit.diagnosis || undefined,
    treatment_performed: visit.treatmentPerformed || undefined,
    recommendation: visit.nextStep || undefined,
    recommended_follow_up_from: isContinue ? recommended : undefined,
  }));
  if (isContinue) {
    try {
      await api.createRecallTask({ patient_id: open.patient_id, visit_id: open.id, due_date: recommended, reason: visit.nextStep || 'Continue treatment', priority: 'High' });
    } catch { /* the follow-up request already routes this visit to reception */ }
  }
}

// ---------- Treatment plans and payments ----------

export async function updatePlanFields(patch: { discount?: number; minimumDepositPercent?: number; status?: TreatmentPlan['status'] }) {
  const plan = activePlanApi();
  if (!plan) return;
  const body: Record<string, unknown> = {};
  if (patch.discount !== undefined) body.discount = String(patch.discount.toFixed(2));
  if (patch.minimumDepositPercent !== undefined) body.minimum_deposit_percent = String(patch.minimumDepositPercent.toFixed(2));
  if (patch.status !== undefined) body.status = patch.status === 'Sent to reception' ? 'approved' : 'draft';
  if (Object.keys(body).length === 0) return;
  await call(api.updateTreatmentPlan(plan.id, body));
}

export async function recordPlanPayment(amount: number, method: UiMethod) {
  const plan = activePlanApi();
  if (!plan) throw new Error('No active treatment plan is available on the server.');
  assertDayOpen();
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('Enter a payment amount greater than zero.');
  const outstanding = Math.max(0, num(plan.total) - num(plan.paid));
  if (amount > outstanding) throw new Error(`Payment exceeds the outstanding balance of ${money(outstanding)}.`);
  return call(api.recordPayment(plan.patient_id, {
    amount: amount.toFixed(2),
    method: uiToApiMethod(method),
    treatment_plan_id: plan.id,
    notes: `Treatment plan ${plan.plan_code}`,
    idempotency_key: newKey(),
  }));
}

export async function addAccountCharge(patientCodeValue: string, category: UiCategory, description: string, amount: number, visitId?: string) {
  if (role !== 'doctor') throw new Error('Only the doctor/owner can add a patient charge.');
  assertDayOpen();
  const patient = requirePatient(patientCodeValue);
  if (!description.trim() || !Number.isFinite(amount) || amount <= 0) throw new Error('Enter a valid patient charge.');
  const visitNumeric = visitId ? num(visitByCode.get(visitId)?.id) : undefined;
  await call(api.createCharge(patient.id, {
    charge_type: uiCategoryToChargeType(category),
    description: description.trim(),
    amount: amount.toFixed(2),
    visit_id: visitNumeric || undefined,
  }));
}

export async function addAccountPayment(patientCodeValue: string, category: UiCategory, description: string, amount: number, method: UiMethod, visitId?: string) {
  assertDayOpen();
  const patient = requirePatient(patientCodeValue);
  if (!description.trim() || !Number.isFinite(amount) || amount <= 0) throw new Error('Enter a valid patient payment.');
  const rows = snapshot.patientAccount.filter((entry) => entry.patientId === patient.patient_code && entry.category === category);
  const outstanding = Math.max(0, rows.reduce((sum, entry) => sum + (entry.type === 'Charge' || entry.type === 'Adjustment' ? entry.amount : entry.type === 'Payment' ? -entry.amount : entry.type === 'Refund' ? entry.amount : 0), 0));
  if (amount > outstanding) throw new Error(`Payment exceeds this category's outstanding balance of ${money(outstanding)}.`);
  const plan = activePlanApi();
  const visitNumeric = visitId ? num(visitByCode.get(visitId)?.id) : undefined;
  await call(api.recordPayment(patient.id, {
    amount: amount.toFixed(2),
    method: uiToApiMethod(method),
    notes: description.trim(),
    visit_id: visitNumeric || undefined,
    treatment_plan_id: plan && plan.patient_id === patient.id && category === 'Treatment' ? plan.id : undefined,
    idempotency_key: newKey(),
  }));
}

export async function addAccountRefund(patientCodeValue: string, description: string, amount: number, method: UiMethod, referenceReceiptId: string) {
  if (role !== 'doctor') throw new Error('Only the doctor/owner can approve and record patient refunds.');
  assertDayOpen();
  requirePatient(patientCodeValue);
  if (!description.trim() || !Number.isFinite(amount) || amount <= 0 || !referenceReceiptId) throw new Error('Choose the original receipt and enter a valid refund.');
  const paymentId = paymentIdByReceipt.get(referenceReceiptId);
  if (!paymentId) throw new Error('The selected original receipt was not found for this patient.');
  await call(api.recordRefund(paymentId, {
    amount: amount.toFixed(2),
    reason: description.trim(),
    method: uiToApiMethod(method),
    idempotency_key: newKey(),
  }));
}

// ---------- Waiting list ----------

export async function addWaitlistEntry(patientCodeValue: string, treatment: string, preferredFrom: string, priority: WaitlistRequest['priority']) {
  const patient = requirePatient(patientCodeValue);
  if (snapshot.waitlist.some((entry) => entry.patientId === patient.patient_code && entry.status === 'Waiting')) throw new Error('This patient is already on the waiting list.');
  await call(api.createWaitlistEntry({ patient_id: patient.id, reason: treatment, priority: priority.toLowerCase(), preferred_date: preferredFrom }));
}

export async function bookWaitlistEntry(requestCode: string, slotAppointmentCode: string) {
  const request = waitlistByCode.get(requestCode);
  const slot = appointmentByCode.get(slotAppointmentCode);
  if (!request || !slot) throw new Error('This waiting-list request or cancelled slot is no longer available.');
  const created = await call(api.createAppointment({
    patient_id: request.patient_id,
    starts_at: slot.starts_at,
    ends_at: slot.ends_at,
    visit_type: request.reason,
    notes: `Booked from waiting list ${requestCode}`,
    idempotency_key: newKey(),
  })) as { appointment: AppointmentRecord };
  await call(api.updateWaitlistEntry(request.id, { status: 'booked', notes: `Booked appointment: ${created.appointment.id}` }));
}

export async function removeWaitlistEntry(requestCode: string) {
  const request = waitlistByCode.get(requestCode);
  if (!request) throw new Error('Waiting-list request not found.');
  await call(api.updateWaitlistEntry(request.id, { status: 'removed' }));
}

// ---------- Finance ----------

export async function addFinanceEntry(input: { direction: FinanceEntry['direction']; category: FinanceEntry['category']; description: string; amount: number; method: UiMethod; patientName?: string }) {
  if (input.direction === 'Expense' && role !== 'doctor') throw new Error('Only the doctor/clinic owner can record operating expenses.');
  assertDayOpen();
  if (!Number.isFinite(input.amount) || input.amount <= 0 || !input.description.trim()) throw new Error('Enter a valid amount and transaction description.');
  if (input.direction === 'Expense') {
    await call(api.createExpense({ category: input.category, description: input.description.trim(), amount: input.amount.toFixed(2), method: uiToApiMethod(input.method), spent_at: new Date().toISOString() }));
    return;
  }
  const name = input.patientName?.trim().toLowerCase();
  const patient = name ? [...patientByCode.values()].find((item) => item.full_name.toLowerCase() === name) : undefined;
  if (!patient) throw new Error('Income entries must name a registered patient; treatment payments are recorded from the treatment plan or patient account.');
  await call(api.recordPayment(patient.id, {
    amount: input.amount.toFixed(2),
    method: uiToApiMethod(input.method),
    notes: input.description.trim(),
    idempotency_key: newKey(),
  }));
}

export async function closeBusinessDay(note: string, countedCash: number, openingCash: number) {
  if (!Number.isFinite(countedCash) || countedCash < 0) throw new Error('Enter the actual cash counted in the drawer before closing.');
  if (!Number.isFinite(openingCash) || openingCash < 0) throw new Error('Enter a valid opening cash amount.');
  await call(api.createClosing({ closing_date: dateKey(), opening_cash: openingCash.toFixed(2), counted_cash: countedCash.toFixed(2), notes: note.trim() || undefined }));
}

// ---------- Contact logs ----------

export async function logContact(taskId: string, contacted: boolean, channel: 'Phone' | 'WhatsApp' = 'Phone') {
  // Absence-case calls are recorded by the absence case endpoint itself.
  if (taskId.startsWith('absence:')) return;
  const outcome = contacted ? 'reached' : 'no_answer';
  const apiChannel = channel === 'WhatsApp' ? 'whatsapp' : 'phone';
  let payload: Record<string, unknown> | null = null;
  if (taskId.startsWith('appointment:')) {
    const appointment = appointmentByCode.get(taskId.slice('appointment:'.length));
    if (appointment) payload = { patient_id: appointment.patient_id, appointment_id: appointment.id, channel: apiChannel, outcome };
  } else if (taskId.startsWith('waitlist:')) {
    const request = waitlistByCode.get(taskId.slice('waitlist:'.length));
    if (request) payload = { patient_id: request.patient_id, channel: apiChannel, outcome, notes: `task:${taskId}` };
  } else if (taskId.startsWith('stalled:')) {
    const patient = patientByCode.get(taskId.slice('stalled:'.length));
    if (patient) payload = { patient_id: patient.id, channel: apiChannel, outcome, notes: `task:${taskId}` };
  } else if (taskId.startsWith('patient:')) {
    const patient = patientByCode.get(taskId.slice('patient:'.length));
    if (patient) payload = { patient_id: patient.id, channel: apiChannel, outcome, notes: `task:${taskId}` };
  }
  if (!payload) throw new Error('The patient for this contact task could not be found.');
  await call(api.createContactLog(payload));
}

// ---------- Documents ----------

export async function uploadPatientDocument(patientCodeValue: string, input: Omit<ClinicStoredFile, 'id' | 'uploadedAt'>, file: File) {
  const patient = requirePatient(patientCodeValue);
  const visitNumeric = input.visitId ? num(visitByCode.get(input.visitId)?.id) : undefined;
  const response = await call(api.registerDocument(patient.id, {
    document_type: input.category,
    title: input.title,
    notes: input.notes || undefined,
    visit_id: visitNumeric || undefined,
    file,
  })) as Row;
  if (!response.id) throw new Error('The clinic server did not confirm the uploaded document.');
}

export async function removePatientDocument(documentCode: string) {
  if (role !== 'doctor') throw new Error('Only the doctor/owner can remove a patient document.');
  const numericId = numericFromCode('DOC-', documentCode);
  if (numericId === null) throw new Error('Document not found.');
  await call(api.deleteDocument(numericId));
}

// ---------- Recall ----------

export async function createRecallTask(task: RecallTask) {
  const patient = requirePatient(task.patientId);
  const visitNumeric = task.sourceVisitId ? num(visitByCode.get(task.sourceVisitId)?.id) : undefined;
  const priority = task.priority === 'Soon' ? 'High' : task.priority;
  await call(api.createRecallTask({
    patient_id: patient.id,
    visit_id: visitNumeric || undefined,
    due_date: task.dueDate,
    reason: task.reason,
    priority,
    notes: task.notes || undefined,
  }));
}

export async function updateRecallTaskStatus(taskCode: string, status: RecallTask['status']) {
  const task = recallByCode.get(taskCode);
  if (!task) throw new Error('Recall task not found.');
  const apiStatus = status === 'Booked' ? 'Scheduled' : status === 'Dismissed' ? 'Cancelled' : status;
  await call(api.updateRecallTask(task.id, { status: apiStatus }));
}

// ---------- Prescriptions ----------

export async function createPrescriptionFor(record: PrescriptionRecord) {
  const patient = requirePatient(record.patientId);
  const visitNumeric = record.visitId ? num(visitByCode.get(record.visitId)?.id) : undefined;
  const response = await call(api.createPrescription(patient.id, {
    diagnosis: record.diagnosis,
    general_instructions: record.generalInstructions || undefined,
    issue_date: record.issueDate,
    visit_id: visitNumeric || undefined,
    items: record.medications.map((med) => ({ medication: med.name, dose: med.dose, frequency: med.frequency, duration: med.duration, instructions: med.instructions || undefined })),
  })) as { prescription?: { id?: number } };
  if (record.status === 'Issued' && response.prescription?.id) {
    await call(api.approvePrescription(response.prescription.id));
  }
}

export async function approvePrescriptionFor(recordCode: string) {
  const record = prescriptionByCode.get(recordCode);
  if (!record) throw new Error('Prescription not found.');
  await call(api.approvePrescription(record.id));
}

// ---------- Lab cases ----------

const LAB_TO_API: Record<LabCase['status'], string> = {
  Planned: 'planned', 'Sent to lab': 'sent', 'Trial ready': 'in_lab', Adjustment: 'remake', Delivered: 'fitted', Cancelled: 'cancelled',
};

export async function createLabCaseFor(item: LabCase) {
  if (role !== 'doctor') throw new Error('Only the doctor/owner can create lab cases.');
  const patient = requirePatient(item.patientId);
  const visitNumeric = item.visitId ? num(visitByCode.get(item.visitId)?.id) : undefined;
  await call(api.createLabCase({
    patient_id: patient.id,
    visit_id: visitNumeric || undefined,
    restoration: item.restoration,
    tooth: item.tooth,
    material: item.material || undefined,
    shade: item.shade || undefined,
    lab_name: item.labName,
    sent_date: item.sentDate || dateKey(),
    due_date: item.dueDate || undefined,
    cost: item.cost.toFixed(2),
    notes: item.notes || undefined,
  }));
}

export async function updateLabCaseStatus(caseCode: string, status: LabCase['status']) {
  const item = labByCode.get(caseCode);
  if (!item) throw new Error('Lab case not found.');
  await call(api.updateLabCase(item.id, { status: LAB_TO_API[status] }));
}

// ---------- Inventory and sterilization ----------

export async function createInventoryItemFor(item: InventoryItem) {
  if (role !== 'doctor') throw new Error('Only the doctor/owner controls item registration.');
  const created = await call(api.createInventoryItem({
    sku: `SKU-${Date.now()}`,
    name: item.name,
    category: item.category,
    unit: item.unit || 'pcs',
    reorder_level: String(item.minimumQuantity),
  })) as Row;
  await call(api.createInventoryLot({
    item_id: num(created.id),
    lot_number: item.lotNumber || undefined,
    supplier: item.supplier || undefined,
    expiry_date: item.expiryDate || undefined,
    quantity_on_hand: item.quantity.toFixed(2),
    unit_cost: '0.00',
  }));
}

const MOVEMENT_TO_API: Record<InventoryMovement['type'], string> = {
  'Stock in': 'restock', Used: 'usage', Waste: 'waste', Adjustment: 'adjustment',
};

export async function recordInventoryMovement(itemCode: string, type: InventoryMovement['type'], quantity: number, reason: string) {
  const item = inventoryByCode.get(itemCode);
  if (!item) throw new Error('Inventory item not found.');
  const lot = item.lots.find((entry) => num(entry.quantity_on_hand) > 0) ?? item.lots[0];
  if (!lot) throw new Error('This item has no stock lot yet.');
  const movementType = MOVEMENT_TO_API[type];
  let quantityValue = quantity;
  if (type === 'Adjustment') {
    quantityValue = quantity - num(item.on_hand);
    if (quantityValue === 0) throw new Error('Stock adjustment must change the quantity.');
  }
  await call(api.recordInventoryMovement(lot.id, {
    movement_type: movementType,
    quantity: quantityValue.toFixed(2),
    reason: reason.trim() || undefined,
  }));
}

const CHEMICAL_TO_API: Record<SterilizationCycle['chemicalIndicator'], string> = { Passed: 'pass', Failed: 'fail', Pending: 'pending' };
const BIOLOGICAL_TO_API: Record<SterilizationCycle['biologicalIndicator'], string> = { Passed: 'pass', Failed: 'fail', Pending: 'pending', 'Not required': 'not_required' };
const RESULT_TO_API: Record<SterilizationCycle['result'], string> = { Passed: 'pass', Failed: 'fail', Pending: 'pending' };

export async function createSterilizationCycleFor(cycle: SterilizationCycle) {
  const created = await call(api.createSterilizationCycle({
    machine: cycle.autoclave,
    operator_name: cycle.operator,
    load_description: cycle.cycleNumber ? `${cycle.loadDescription} (${cycle.cycleNumber})` : cycle.loadDescription,
    notes: cycle.notes || undefined,
  })) as Row;
  const cycleId = num(created.id);
  try {
    await api.updateSterilizationCycle(cycleId, {
      chemical_indicator: CHEMICAL_TO_API[cycle.chemicalIndicator],
      biological_indicator: BIOLOGICAL_TO_API[cycle.biologicalIndicator],
      result: RESULT_TO_API[cycle.result],
      notes: cycle.notes || undefined,
    });
  } catch (error) {
    // Only the owner reviews indicators; reception can still register the cycle.
    if (!(isApiError(error) && error.status === 403)) throw new Error(errorMessage(error));
  }
}

export async function updateSterilizationCycleFor(cycleCode: string, cycle: SterilizationCycle) {
  const existing = cycleByCode.get(cycleCode);
  if (!existing) throw new Error('Sterilization cycle not found.');
  await call(api.updateSterilizationCycle(existing.id, {
    chemical_indicator: CHEMICAL_TO_API[cycle.chemicalIndicator],
    biological_indicator: BIOLOGICAL_TO_API[cycle.biologicalIndicator],
    result: RESULT_TO_API[cycle.result],
    notes: cycle.notes || undefined,
  }));
}

export function formatCairoDateKey(value: string) { return utcToCairoDate(value); }
