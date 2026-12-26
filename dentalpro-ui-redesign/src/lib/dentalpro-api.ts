/**
 * DentalPro LAN API client (v1).
 *
 * Same-origin by default so Caddy terminates local TLS and proxies `/api`,
 * `/broadcasting/auth` and `/realtime-config.json` to the clinic server.
 * Every request sends the encrypted session cookie and the CSRF token that
 * the server placed in the `XSRF-TOKEN` cookie.
 */
export type ApiError = { message: string; status: number; details?: unknown };

export function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'message' in value && 'status' in value;
}

const configuredBase = (import.meta.env.VITE_DENTALPRO_API_BASE ?? '').replace(/\/$/, '');
export const dentalProServerMode = import.meta.env.VITE_DENTALPRO_SERVER_MODE === 'lan';
export const usesDeviceLocalApi = typeof window !== 'undefined' && (() => {
  const host = new URL(configuredBase || window.location.origin, window.location.origin).hostname;
  return ['localhost', '127.0.0.1', '[::1]'].includes(host);
})();

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  for (const part of document.cookie.split(';')) {
    const item = part.trim();
    if (item.startsWith(prefix)) {
      try { return decodeURIComponent(item.slice(prefix.length)); } catch { return item.slice(prefix.length); }
    }
  }
  return null;
}

/** Reads the XSRF cookie. When it is missing, asks the server for a session first. */
export async function ensureCsrfToken(): Promise<string | null> {
  const existing = readCookie('XSRF-TOKEN');
  if (existing) return existing;
  try {
    await fetch(`${configuredBase}/api/v1/setup/status`, {
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
  } catch { /* the caller reports the connection failure */ }
  return readCookie('XSRF-TOKEN');
}

export async function dentalProRequest<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const method = (init.method ?? 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (init.body && !headers.has('Content-Type') && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const token = await ensureCsrfToken();
    if (token) headers.set('X-XSRF-TOKEN', token);
  }

  let response: Response;
  try {
    response = await fetch(`${configuredBase}${normalizedPath}`, {
      ...init,
      method,
      headers,
      credentials: 'include',
      cache: 'no-store',
    });
  } catch {
    throw { message: 'Cannot reach the clinic server. Check the server and the local network.', status: 0 } satisfies ApiError;
  }

  if ((response.status === 419 || response.status === 403) && retry && !['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfHeader = response.headers.get('x-csrf-error');
    if (response.status === 419 || csrfHeader) return dentalProRequest<T>(path, init, false);
  }

  const contentType = response.headers.get('content-type') ?? '';
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => '');

  if (!response.ok) {
    let message = `DentalPro server request failed (${response.status})`;
    if (response.status === 401) message = 'Your session has ended. Sign in again.';
    if (response.status === 403) message = 'Your account is not allowed to do this action.';
    if (response.status === 422) message = 'Check the entered data and try again.';
    if (response.status === 429) message = 'Too many attempts. Wait one minute and try again.';
    if (typeof payload === 'object' && payload && 'message' in payload) {
      const serverMessage = String((payload as { message: unknown }).message);
      if (serverMessage && ![401, 403, 422, 429].includes(response.status)) message = serverMessage;
      else if (serverMessage && response.status === 422) message = serverMessage;
    }
    throw { message, status: response.status, details: payload } satisfies ApiError;
  }

  return payload as T;
}

function sendJson(method: 'POST' | 'PATCH' | 'PUT', path: string, body: unknown = {}): Promise<unknown> {
  return dentalProRequest(path, { method, body: JSON.stringify(body) });
}

// ---------- Shared types ----------

export type ServerRole = 'doctor_owner' | 'reception';
export type ApiUser = { id: number; name: string; email: string; role: ServerRole; is_active: boolean };
export type SetupStatus = { needs_setup: boolean; clinic_name: string | null };
export type ClinicSettings = {
  clinic_name: string; doctor_name: string; phone: string | null; address: string | null;
  timezone: string; currency: string; consultation_fee: string; updated_at: string;
};
export type PatientRecord = {
  id: number; patient_code: string; full_name: string; phone: string; email: string | null;
  birth_date: string | null; sex: string | null; address: string | null;
  emergency_contact_name: string | null; emergency_contact_phone: string | null;
  notes: string | null; alerts: string | null; allergies: unknown; medications: unknown;
  medical_history: unknown; balance: string; created_at: string; updated_at: string;
};
export type AppointmentRecord = {
  queue_number?: number | null; queue_date?: string | null;
  id: number; appointment_code: string; patient_id: number; patient_name: string; patient_phone: string;
  starts_at: string; ends_at: string; visit_type: string; status: string; notes: string | null; version: number;
  rescheduled_from_id?: number | null;
  anesthesia_at?: string | null;
};
export type ClinicalVisit = {
  id: number; visit_code: string; patient_id: number; appointment_id: number | null; chief_complaint: string | null;
  examination: string | null; diagnosis: string | null; treatment_performed: string | null; recommendation: string | null;
  outcome: string; recommended_follow_up_from: string | null; status: string; closed_at: string | null;
  author_name: string; created_at: string; addenda?: Array<{ id: number; addendum: string; reason: string; author_name: string; created_at: string }>;
};

// ---------- Auth and setup ----------

export function getSetupStatus(): Promise<SetupStatus> {
  return dentalProRequest('/api/v1/setup/status');
}
export function setupOwner(input: {
  name: string; email: string; password: string; clinic_name: string; doctor_name?: string; consultation_fee?: string;
}): Promise<{ user: ApiUser }> {
  return sendJson('POST', '/api/v1/setup', input) as Promise<{ user: ApiUser }>;
}
export function login(email: string, password: string): Promise<{ user: ApiUser }> {
  return sendJson('POST', '/api/v1/login', { email, password }) as Promise<{ user: ApiUser }>;
}
export function logout(): Promise<{ ok: boolean }> {
  return dentalProRequest('/api/v1/logout', { method: 'POST' });
}
export function getMe(): Promise<{ user: ApiUser }> {
  return dentalProRequest('/api/v1/me');
}
export function getSettings(): Promise<{ settings: ClinicSettings }> {
  return dentalProRequest('/api/v1/settings');
}
export function updateSettings(input: Partial<{ clinic_name: string; doctor_name: string; phone: string; address: string; consultation_fee: string }>) {
  return sendJson('PATCH', '/api/v1/settings', input) as Promise<{ settings: ClinicSettings }>;
}
export function listUsers(): Promise<{ data: ApiUser[] }> { return dentalProRequest('/api/v1/users'); }
export function createUser(input: { name: string; email: string; password: string; role: 'reception' }): Promise<{ user: ApiUser }> {
  return sendJson('POST', '/api/v1/users', input) as Promise<{ user: ApiUser }>;
}
export function deactivateUser(id: number): Promise<{ user: ApiUser }> {
  return dentalProRequest(`/api/v1/users/${id}`, { method: 'DELETE' });
}
export function getDashboard(): Promise<Record<string, number | string | boolean>> {
  return dentalProRequest('/api/v1/dashboard');
}
export type DailyAnalytics = {
  finance: Array<{ date: string; kind: 'income' | 'refund' | 'expense'; method: string; amount: string }>;
  appointments: Array<{ date: string; status: string; count: number }>;
  patients: { current: number; previous: number };
};
export function getDailyAnalytics(end: string, days: number): Promise<DailyAnalytics> {
  return dentalProRequest(`/api/v1/analytics/daily?${new URLSearchParams({ end, days: String(days) })}`);
}

// ---------- Patients ----------

export function listPatients(params: { q?: string; page?: number; per_page?: number } = {}) {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  if (params.page) search.set('page', String(params.page));
  if (params.per_page) search.set('per_page', String(params.per_page));
  const query = search.toString();
  return dentalProRequest<{ data: PatientRecord[]; meta?: unknown }>(`/api/v1/patients${query ? `?${query}` : ''}`);
}
export function getPatient(id: number): Promise<{ patient: PatientRecord }> { return dentalProRequest(`/api/v1/patients/${id}`); }
export function createPatient(input: Record<string, unknown>): Promise<{ patient: PatientRecord }> {
  return sendJson('POST', '/api/v1/patients', input) as Promise<{ patient: PatientRecord }>;
}
export function updatePatient(id: number, input: Record<string, unknown>): Promise<{ patient: PatientRecord }> {
  return sendJson('PATCH', `/api/v1/patients/${id}`, input) as Promise<{ patient: PatientRecord }>;
}
export function createCharge(patientId: number, input: { charge_type: 'consultation' | 'treatment' | 'other'; description: string; amount: string; visit_id?: number; appointment_id?: number; treatment_plan_id?: number; plan_item_id?: number }) {
  return sendJson('POST', `/api/v1/patients/${patientId}/charges`, input) as Promise<{ charge: unknown }>;
}
export function getLedger(patientId: number): Promise<{ balance: string; totals: Record<string, string>; entries: unknown[] }> {
  return dentalProRequest(`/api/v1/patients/${patientId}/ledger`);
}

// ---------- Visits, chart, treatment plans ----------

export function listVisits(patientId: number): Promise<{ data: ClinicalVisit[] }> {
  return dentalProRequest(`/api/v1/patients/${patientId}/visits`);
}
export type AllVisitRecord = ClinicalVisit & { patient_name: string };
export function listAllVisits(): Promise<{ data: AllVisitRecord[] }> {
  return dentalProRequest('/api/v1/visits');
}
export function updateVisit(id: number, input: Record<string, unknown>): Promise<{ visit: ClinicalVisit }> {
  return sendJson('PATCH', `/api/v1/visits/${id}`, input) as Promise<{ visit: ClinicalVisit }>;
}
export function createVisit(patientId: number, input: Record<string, unknown>): Promise<{ visit: ClinicalVisit }> {
  return sendJson('POST', `/api/v1/patients/${patientId}/visits`, input) as Promise<{ visit: ClinicalVisit }>;
}
export function closeVisit(visitId: number, input: { outcome: 'finish_treatment' | 'continue_treatment'; diagnosis?: string; treatment_performed?: string; recommendation?: string; recommended_follow_up_from?: string; notes?: string }) {
  return sendJson('POST', `/api/v1/visits/${visitId}/close`, input) as Promise<{ visit: ClinicalVisit }>;
}
export function addVisitAddendum(visitId: number, input: { addendum: string; reason: string }) {
  return sendJson('POST', `/api/v1/visits/${visitId}/addenda`, input);
}
export function getChart(patientId: number): Promise<{ patient_id: number; chart_version: number; chart_data: Record<string, unknown> }> {
  return dentalProRequest(`/api/v1/patients/${patientId}/chart`);
}
export function saveChart(patientId: number, input: { visit_id?: number; chart_data: Record<string, unknown> }) {
  return sendJson('PUT', `/api/v1/patients/${patientId}/chart`, input) as Promise<{ chart_version: number }>;
}
export type ChartVersion = { chart_version: number; visit_id: number | null; chart_data: Record<string, unknown>; created_at: string };
export function listChartHistory(patientId: number): Promise<{ data: ChartVersion[] }> {
  return dentalProRequest(`/api/v1/patients/${patientId}/chart/history`);
}
export function listTreatmentPlans(patientId: number): Promise<{ data: unknown[] }> {
  return dentalProRequest(`/api/v1/patients/${patientId}/treatment-plans`);
}
export function listAllTreatmentPlans(): Promise<{ data: Array<Record<string, unknown>> }> {
  return dentalProRequest('/api/v1/treatment-plans');
}
export function createTreatmentPlan(patientId: number, input: { visit_id?: number; discount?: string; minimum_deposit_percent?: string; minimum_deposit_amount?: string; notes?: string; items: Array<{ description: string; tooth_code?: string; surface_code?: string; quantity?: string; unit_price?: string; discount?: string }> }) {
  return sendJson('POST', `/api/v1/patients/${patientId}/treatment-plans`, input);
}
export function updateTreatmentPlan(id: number, input: Record<string, unknown>) {
  return sendJson('PATCH', `/api/v1/treatment-plans/${id}`, input);
}
export function updateTreatmentPlanItem(id: number, input: Record<string, unknown>) {
  return sendJson('PATCH', `/api/v1/treatment-plan-items/${id}`, input);
}
export function invoiceTreatmentPlan(id: number) {
  return sendJson('POST', `/api/v1/treatment-plans/${id}/invoice`, {});
}

// ---------- Prescriptions and documents ----------

export function listPrescriptions(patientId: number): Promise<{ data: unknown[] }> {
  return dentalProRequest(`/api/v1/patients/${patientId}/prescriptions`);
}
export function listAllPrescriptions(): Promise<{ data: unknown[] }> {
  return dentalProRequest('/api/v1/prescriptions');
}
export function createPrescription(patientId: number, input: Record<string, unknown>) {
  return sendJson('POST', `/api/v1/patients/${patientId}/prescriptions`, input);
}
export function approvePrescription(id: number) {
  return sendJson('POST', `/api/v1/prescriptions/${id}/approve`, {});
}
export function listDocuments(patientId: number): Promise<{ data: unknown[] }> {
  return dentalProRequest(`/api/v1/patients/${patientId}/documents`);
}
export function listAllDocuments(): Promise<{ data: unknown[] }> {
  return dentalProRequest('/api/v1/documents');
}
export function deleteDocument(id: number): Promise<{ ok: boolean }> {
  return dentalProRequest(`/api/v1/documents/${id}`, { method: 'DELETE' }) as Promise<{ ok: boolean }>;
}
export function registerDocument(patientId: number, input: Record<string, unknown>) {
  const body = new FormData();
  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined && value !== null && value !== '') body.append(key, String(value));
  }
  const file = input.file;
  if (!(file instanceof File)) throw new Error('A document file is required.');
  body.set('file', file);
  return dentalProRequest(`/api/v1/patients/${patientId}/documents`, { method: 'POST', body });
}
export async function downloadDocumentFile(id: number): Promise<Blob> {
  let response: Response;
  try {
    response = await fetch(`${configuredBase}/api/v1/documents/${id}/download`, {
      credentials: 'include', cache: 'no-store', headers: { Accept: '*/*' },
    });
  } catch {
    throw { message: 'Cannot reach the clinic server. Check the server and the local network.', status: 0 } satisfies ApiError;
  }
  if (!response.ok) {
    let message = `Document download failed (${response.status}).`;
    try { message = ((await response.json()) as { message?: string }).message ?? message; } catch { /* keep status message */ }
    throw { message, status: response.status } satisfies ApiError;
  }
  return response.blob();
}

// ---------- Appointments, waiting list, absences, follow-ups ----------

export function getAppointmentAvailability(from: string, days = 7) {
  return dentalProRequest<{ slots: Array<{ date: string; time: string }> }>(
    `/api/v1/appointments/availability?${new URLSearchParams({ from, days: String(days) })}`,
  );
}

export function listAppointments(filters: { from?: string; to?: string; date?: string; status?: string; patient_id?: number } = {}): Promise<{ data: AppointmentRecord[] }> {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value !== undefined && value !== '') search.set(key, String(value));
  const query = search.toString();
  return dentalProRequest(`/api/v1/appointments${query ? `?${query}` : ''}`);
}
export function createAppointment(input: Record<string, unknown>): Promise<{ appointment: AppointmentRecord }> {
  return sendJson('POST', '/api/v1/appointments', input) as Promise<{ appointment: AppointmentRecord }>;
}
export function checkInWalkIn(patientId: number): Promise<{ appointment: AppointmentRecord }> {
  return sendJson('POST', '/api/v1/appointments/walk-in', { patient_id: patientId }) as Promise<{ appointment: AppointmentRecord }>;
}
export function updateAppointment(id: number, input: Record<string, unknown>): Promise<{ appointment: AppointmentRecord }> {
  return sendJson('PATCH', `/api/v1/appointments/${id}`, input) as Promise<{ appointment: AppointmentRecord }>;
}
export function recordAppointmentAnesthesia(id: number, administeredAt: string): Promise<{ ok: boolean }> {
  return sendJson('POST', `/api/v1/appointments/${id}/anesthesia`, { administered_at: administeredAt }) as Promise<{ ok: boolean }>;
}
export function resolveAppointmentConflict(input: { source_id: number; target_id: number; source_version: number; target_version: number; alternate_start: string }): Promise<{ ok: boolean }> {
  return sendJson('POST', '/api/v1/appointments/resolve-conflict', input) as Promise<{ ok: boolean }>;
}
export function cancelAppointment(id: number, input: { reason?: string } = {}) {
  return sendJson('POST', `/api/v1/appointments/${id}/cancel`, input);
}
export function listWaitlist(): Promise<{ data: unknown[] }> { return dentalProRequest('/api/v1/waitlist'); }
export function createWaitlistEntry(input: Record<string, unknown>) { return sendJson('POST', '/api/v1/waitlist', input); }
export function updateWaitlistEntry(id: number, input: { status: string; notes?: string }) { return sendJson('PATCH', `/api/v1/waitlist/${id}`, input); }
export function getWaitlistSuggestions(filters: { from?: string; to?: string } = {}): Promise<{ data: unknown[] }> {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) search.set(key, value);
  const query = search.toString();
  return dentalProRequest(`/api/v1/waitlist/suggestions${query ? `?${query}` : ''}`);
}
export function listAbsences(): Promise<{ data: unknown[] }> { return dentalProRequest('/api/v1/absences'); }
export function createAbsence(input: Record<string, unknown>) { return sendJson('POST', '/api/v1/absences', input); }
export function listAbsenceCases(absenceId: number): Promise<{ data: unknown[] }> {
  return dentalProRequest(`/api/v1/absences/${absenceId}/cases`);
}
export function contactAbsenceCase(caseId: number, input: Record<string, unknown>) {
  return sendJson('POST', `/api/v1/absence-cases/${caseId}/contact`, input);
}
export function linkAbsenceReplacement(caseId: number, appointmentId: number) {
  return sendJson('POST', `/api/v1/absence-cases/${caseId}/replacement`, { appointment_id: appointmentId });
}

export function bookAbsenceCase(caseId: number, input: { starts_at: string; ends_at: string }) {
  return sendJson('POST', `/api/v1/absence-cases/${caseId}/book`, input);
}
export type StalledCase = {
  patient_code: string; patient_name: string; phone: string; kind: 'followup' | 'missed' | 'plan';
  due_date: string; reason: string; follow_up_id: number; attempts: number; last_attempt: string; contact_outcome: string;
};

export function listStalledCases(): Promise<{ data: StalledCase[] }> {
  return dentalProRequest('/api/v1/stalled-cases');
}

export function listFollowUps(status?: string): Promise<{ data: unknown[] }> {
  return dentalProRequest(`/api/v1/follow-ups${status ? `?status=${encodeURIComponent(status)}` : ''}`);
}
export function bookFollowUp(id: number, input: Record<string, unknown>) {
  return sendJson('POST', `/api/v1/follow-ups/${id}/book`, input);
}

// ---------- Finance ----------

export function recordPayment(patientId: number, input: { amount: string; method: string; reference_number?: string; notes?: string; visit_id?: number; treatment_plan_id?: number; charge_id?: number; idempotency_key: string }) {
  return sendJson('POST', `/api/v1/patients/${patientId}/payments`, input) as Promise<{ idempotent_replay: boolean; payment: Record<string, unknown>; balance: string }>;
}
export function recordRefund(paymentId: number, input: { amount: string; reason: string; method?: string; idempotency_key: string }) {
  return sendJson('POST', `/api/v1/payments/${paymentId}/refunds`, input) as Promise<{ idempotent_replay: boolean; refund: Record<string, unknown>; balance: string }>;
}
export function listAccountActivity(range: { from?: string; to?: string } = {}): Promise<{ charges: Array<Record<string, unknown>>; payments: Array<Record<string, unknown>>; refunds: Array<Record<string, unknown>> }> {
  const search = new URLSearchParams();
  if (range.from) search.set('from', range.from);
  if (range.to) search.set('to', range.to);
  const query = search.toString();
  return dentalProRequest(`/api/v1/finance/accounts${query ? `?${query}` : ''}`);
}
export function listFinanceTransactions(range: { from?: string; to?: string } = {}): Promise<{ data: Array<Record<string, unknown>> }> {
  const search = new URLSearchParams();
  if (range.from) search.set('from', range.from);
  if (range.to) search.set('to', range.to);
  const query = search.toString();
  return dentalProRequest(`/api/v1/finance/transactions${query ? `?${query}` : ''}`);
}
export function getFinanceSummary(range: { from?: string; to?: string } = {}) {
  const search = new URLSearchParams();
  if (range.from) search.set('from', range.from);
  if (range.to) search.set('to', range.to);
  const query = search.toString();
  return dentalProRequest<Record<string, unknown>>(`/api/v1/finance/summary${query ? `?${query}` : ''}`);
}
export function listExpenses(range: { from?: string; to?: string } = {}): Promise<{ data: unknown[] }> {
  const search = new URLSearchParams();
  if (range.from) search.set('from', range.from);
  if (range.to) search.set('to', range.to);
  const query = search.toString();
  return dentalProRequest(`/api/v1/finance/expenses${query ? `?${query}` : ''}`);
}
export function createExpense(input: { category: string; description: string; amount: string; method?: string; paid_to?: string; spent_at?: string }) {
  return sendJson('POST', '/api/v1/finance/expenses', input);
}
export type DrawerPreview = {
  closing_date: string; cash_collected_net: string; card_total: string; instapay_total: string; other_total: string;
  authorized_cash_expenses: string; owner_cash_withdrawals: string; already_closed: boolean;
  withdrawals: Array<{ id: number; amount: string; method: 'cash' | 'instapay'; notes: string | null; recorded_at: string }>;
};
export function getDrawerPreview(date?: string): Promise<DrawerPreview> {
  return dentalProRequest(`/api/v1/finance/drawer${date ? `?from=${encodeURIComponent(date)}` : ''}`);
}
export type DailyReport = {
  date: string;
  charges: Array<{ id: number; code: string; patient: string; patient_id: number; type: string; description: string; amount: string; paid: string; date: string }>;
  payments: Array<{ id: number; receipt: string; patient: string; patient_id: number; amount: string; method: string; description: string | null; type: string | null; plan: string | null; recorded_at: string }>;
  refunds: Array<{ id: number; receipt: string; original_receipt: string; patient: string; amount: string; method: string; reason: string; recorded_at: string }>;
};
export function getDailyReport(date: string): Promise<DailyReport> {
  return dentalProRequest(`/api/v1/finance/daily-report?from=${encodeURIComponent(date)}`);
}
export function recordOwnerWithdrawal(input: { amount: string; method: 'cash' | 'instapay'; notes?: string }) {
  return sendJson('POST', '/api/v1/finance/withdrawals', input);
}
export function listClosings(range: { from?: string; to?: string } = {}): Promise<{ data: unknown[] }> {
  const search = new URLSearchParams();
  if (range.from) search.set('from', range.from);
  if (range.to) search.set('to', range.to);
  const query = search.toString();
  return dentalProRequest(`/api/v1/finance/closings${query ? `?${query}` : ''}`);
}
export function createClosing(input: { closing_date?: string; opening_cash: string; counted_cash: string; notes?: string }) {
  return sendJson('POST', '/api/v1/finance/closings', input);
}
export function reviewClosing(id: number, input: { review_status: 'approved' | 'needs_attention'; notes?: string }) {
  return sendJson('POST', `/api/v1/finance/closings/${id}/review`, input);
}

// ---------- Operations ----------

export function listRecallTasks(status?: string): Promise<{ data: unknown[] }> {
  return dentalProRequest(`/api/v1/recall-tasks${status ? `?status=${encodeURIComponent(status)}` : ''}`);
}
export function createRecallTask(input: Record<string, unknown>) { return sendJson('POST', '/api/v1/recall-tasks', input); }
export function updateRecallTask(id: number, input: { status: string; notes?: string }) { return sendJson('PATCH', `/api/v1/recall-tasks/${id}`, input); }
export function listContactLogs(patientId?: number): Promise<{ data: unknown[] }> {
  return dentalProRequest(`/api/v1/contact-logs${patientId ? `?patient_id=${patientId}` : ''}`);
}
export function createContactLog(input: Record<string, unknown>) { return sendJson('POST', '/api/v1/contact-logs', input); }
export function listLabCases(status?: string): Promise<{ data: unknown[] }> {
  return dentalProRequest(`/api/v1/lab-cases${status ? `?status=${encodeURIComponent(status)}` : ''}`);
}
export function createLabCase(input: Record<string, unknown>) { return sendJson('POST', '/api/v1/lab-cases', input); }
export function updateLabCase(id: number, input: Record<string, unknown>) { return sendJson('PATCH', `/api/v1/lab-cases/${id}`, input); }
export function listInventory(): Promise<{ data: Array<Record<string, unknown>> }> { return dentalProRequest('/api/v1/inventory'); }
export function createInventoryItem(input: Record<string, unknown>) { return sendJson('POST', '/api/v1/inventory/items', input); }
export function createInventoryLot(input: Record<string, unknown>) { return sendJson('POST', '/api/v1/inventory/lots', input); }
export function recordInventoryMovement(lotId: number, input: Record<string, unknown>) { return sendJson('POST', `/api/v1/inventory/lots/${lotId}/movements`, input); }
export function listSterilizationCycles(): Promise<{ data: unknown[] }> { return dentalProRequest('/api/v1/sterilization-cycles'); }
export function listInventoryMovements(): Promise<{ data: unknown[] }> { return dentalProRequest('/api/v1/inventory/movements'); }
export function createSterilizationCycle(input: Record<string, unknown>) { return sendJson('POST', '/api/v1/sterilization-cycles', input); }
export function updateSterilizationCycle(id: number, input: Record<string, unknown>) { return sendJson('PATCH', `/api/v1/sterilization-cycles/${id}`, input); }

// ---------- Owner system views ----------

export function getSystemHealth(): Promise<Record<string, unknown>> { return dentalProRequest('/api/v1/system/health'); }
export function replayOutbox(): Promise<{ replayed: number }> { return sendJson('POST', '/api/v1/system/outbox/replay', {}) as Promise<{ replayed: number }>; }
export function listAuditLogs(filters: { action?: string; resource_type?: string; from?: string; to?: string } = {}): Promise<{ data: unknown[] }> {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) if (value) search.set(key, value);
  const query = search.toString();
  return dentalProRequest(`/api/v1/audit-logs${query ? `?${query}` : ''}`);
}
export type BackupRun = {
  id: number;
  backup_code: string;
  kind: string;
  file_name: string | null;
  sha256: string | null;
  destination: string;
  status: string;
  size_bytes: number;
  error_message: string | null;
  includes_files: boolean;
  file_count: number;
  files_size_bytes: number;
  db_size_bytes: number;
  drive_file_id: string | null;
  drive_file_name: string | null;
  drive_status: 'not_configured' | 'pending' | 'uploaded' | 'failed' | 'skipped' | string;
  drive_error: string | null;
  restored_verified_at: string | null;
  uploaded_at: string | null;
  verified_at: string | null;
  created_at: string;
};

export type GoogleDriveStatus = {
  connected: boolean;
  google_email: string | null;
  google_display_name: string | null;
  folder_name: string;
  folder_id: string | null;
  scope: string;
  auto_backup_enabled: boolean;
  oauth_configured: boolean;
  client_id_configured: boolean;
  client_secret_configured: boolean;
  client_id_hint: string | null;
  redirect_uri: string;
  credentials_source: 'settings' | 'env' | 'none' | string;
  last_sync_at: string | null;
  last_sync_status: string | null;
  last_sync_error: string | null;
  updated_at: string | null;
};

export type BackupsStatusResponse = {
  encryption_format: string;
  bundle_format: string;
  key_configured: boolean;
  pg_tools_available: boolean;
  private_file_count: number;
  private_files_bytes: number;
  outbox_path: string;
  last_backup: BackupRun | null;
  google_drive: GoogleDriveStatus;
};

export type BackupVerificationReport = {
  file_name: string;
  format: string;
  hmac_verified: boolean;
  database_sha256_verified: boolean;
  files_verified: number;
  files_total_bytes: number;
  restore_drill: {
    tables_restored: number;
    patients: number;
    visits: number;
    payments: number;
    users: number;
    constraints: number;
    passed: boolean;
  };
};

export function listBackups(): Promise<{ data: BackupRun[] }> { return dentalProRequest('/api/v1/backups'); }
export function requestBackup(input: { kind?: string; notes?: string } = {}) { return sendJson('POST', '/api/v1/backups', input); }
export function updateBackup(id: number, input: Record<string, unknown>) { return sendJson('PATCH', `/api/v1/backups/${id}`, input); }
export function getBackupsStatus(): Promise<BackupsStatusResponse> { return dentalProRequest('/api/v1/backups/status'); }
export function runFullBackup(input: { upload_to_drive?: boolean } = {}): Promise<{ backup: BackupRun }> {
  return sendJson('POST', '/api/v1/backups/run', input) as Promise<{ backup: BackupRun }>;
}
export function verifyBackup(id: number): Promise<{ backup: BackupRun; verification: BackupVerificationReport }> {
  return sendJson('POST', `/api/v1/backups/${id}/verify`, {}) as Promise<{ backup: BackupRun; verification: BackupVerificationReport }>;
}
export function uploadBackupToDrive(id: number): Promise<{ backup: BackupRun }> {
  return sendJson('POST', `/api/v1/backups/${id}/upload-drive`, {}) as Promise<{ backup: BackupRun }>;
}
export function getGoogleDriveStatus(): Promise<GoogleDriveStatus> { return dentalProRequest('/api/v1/backups/google-drive'); }
export function updateGoogleDriveConfig(input: {
  client_id?: string;
  client_secret?: string;
  folder_name?: string;
  auto_backup_enabled?: boolean;
}): Promise<GoogleDriveStatus> {
  return sendJson('PUT', '/api/v1/backups/google-drive/config', input) as Promise<GoogleDriveStatus>;
}
export function connectGoogleDrive(returnOrigin: string): Promise<{ auth_url: string; redirect_uri: string }> {
  return sendJson('POST', '/api/v1/backups/google-drive/connect', { return_origin: returnOrigin }) as Promise<{ auth_url: string; redirect_uri: string }>;
}
export function disconnectGoogleDrive(): Promise<GoogleDriveStatus> {
  return sendJson('POST', '/api/v1/backups/google-drive/disconnect', {}) as Promise<GoogleDriveStatus>;
}

export type DentalProHealth = { service: string; status: 'ok'; database?: 'ok' | 'degraded'; time_utc?: string };
export function getDentalProHealth(): Promise<DentalProHealth> {
  return dentalProRequest<DentalProHealth>('/api/v1/health', { method: 'GET' });
}
