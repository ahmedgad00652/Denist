import { DEFAULT_API_BASE } from './config';
import {
  loadBaseUrl,
  loadCookieHeader,
  mergeSetCookies,
  readCookieValue,
  saveBaseUrl,
  saveCookieHeader,
} from './session';

export type ApiUser = { id: number; name: string; email: string; role: 'doctor_owner' | 'reception'; is_active: boolean };
export type ApiError = { message: string; status: number };

let baseUrl = DEFAULT_API_BASE;
let cookieHeader = '';
let csrfToken: string | null = null;

export async function initApi(): Promise<string> {
  baseUrl = await loadBaseUrl(DEFAULT_API_BASE);
  cookieHeader = await loadCookieHeader();
  csrfToken = readCookieValue(cookieHeader, 'XSRF-TOKEN');
  return baseUrl;
}

export function getBaseUrl(): string {
  return baseUrl;
}

export async function setBaseUrl(next: string): Promise<void> {
  baseUrl = next.replace(/\/$/, '');
  await saveBaseUrl(baseUrl);
}

export function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'status' in value && 'message' in value;
}

function captureCookies(response: Response): void {
  const headers = response.headers as Headers & { getSetCookie?: () => string[] };
  let setCookies: string[] = [];
  if (typeof headers.getSetCookie === 'function') {
    setCookies = headers.getSetCookie();
  } else {
    const single = headers.get('set-cookie');
    if (single) setCookies = [single];
  }
  // React Native may join several cookies with commas in one header value.
  setCookies = setCookies.flatMap((raw) => raw.split(/,(?=\s*[A-Za-z0-9_.\-]+=)/));
  if (setCookies.length > 0) {
    cookieHeader = mergeSetCookies(cookieHeader, setCookies);
    csrfToken = readCookieValue(cookieHeader, 'XSRF-TOKEN');
    void saveCookieHeader(cookieHeader);
  }
}

export async function apiRequest<T>(path: string, options: { method?: string; body?: unknown } = {}, retry = true): Promise<T> {
  const method = (options.method ?? 'GET').toUpperCase();
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (cookieHeader) headers.Cookie = cookieHeader;
  if (!['GET', 'HEAD'].includes(method) && csrfToken) headers['X-XSRF-TOKEN'] = csrfToken;

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch {
    throw { message: 'تعذر الوصول إلى سيرفر العيادة. راجع الـ Wi-Fi والسيرفر.', status: 0 } satisfies ApiError;
  }
  captureCookies(response);

  if ((response.status === 419 || response.status === 403) && retry && !['GET', 'HEAD'].includes(method)) {
    if (response.status === 419 || response.headers.get('x-csrf-error')) {
      await apiRequest(path, options, false);
    }
  }

  const text = await response.text();
  let payload: unknown = null;
  try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }

  if (!response.ok) {
    let message = `فشل الطلب (${response.status})`;
    if (response.status === 401) message = 'انتهت الجلسة. سجّل الدخول مرة أخرى.';
    if (response.status === 403) message = 'حسابك غير مسموح له بهذا الإجراء.';
    if (response.status === 422) message = 'راجع البيانات وحاول مرة أخرى.';
    if (typeof payload === 'object' && payload && 'message' in payload) {
      const serverMessage = String((payload as { message: unknown }).message);
      if (serverMessage && ![401, 403, 429].includes(response.status)) message = serverMessage;
    }
    throw { message, status: response.status } satisfies ApiError;
  }
  return payload as T;
}

// ---------- Auth ----------

export async function setupStatus(): Promise<{ needs_setup: boolean; clinic_name: string | null }> {
  return apiRequest('/api/v1/setup/status');
}
export async function login(email: string, password: string): Promise<{ user: ApiUser }> {
  return apiRequest('/api/v1/login', { method: 'POST', body: { email, password } });
}
export async function setupOwner(input: { name: string; email: string; password: string; clinic_name: string; doctor_name?: string; consultation_fee?: string }): Promise<{ user: ApiUser }> {
  return apiRequest('/api/v1/setup', { method: 'POST', body: input });
}
export async function logout(): Promise<void> {
  try { await apiRequest('/api/v1/logout', { method: 'POST' }); } finally {
    cookieHeader = '';
    csrfToken = null;
    await saveCookieHeader('');
  }
}
export async function me(): Promise<{ user: ApiUser }> {
  return apiRequest('/api/v1/me');
}

// ---------- Clinic data ----------

export type DashboardSummary = {
  today: string; appointments_today: number; waiting_list: number; pending_follow_ups: number;
  absence_cases_open: number; recalls_due: number; today_collected: string; today_closed: boolean;
  low_stock_items: number; open_visits: number;
};
export type Appointment = {
  id: number; appointment_code: string; patient_id: number; patient_name: string; patient_phone: string;
  starts_at: string; ends_at: string; visit_type: string; status: string; notes: string | null; version: number;
};
export type Patient = {
  id: number; patient_code: string; full_name: string; phone: string; email: string | null; balance: string;
  alerts: string | null; allergies: unknown; medications: unknown;
};
export type Charge = { id: number; charge_code: string; charge_type: string; description: string; amount: string; paid?: string };
export type Visit = {
  id: number; visit_code: string; chief_complaint: string | null; diagnosis: string | null; treatment_performed: string | null;
  recommendation: string | null; outcome: string; status: string; created_at: string; author_name: string;
};

export function getDashboard() { return apiRequest<DashboardSummary>('/api/v1/dashboard'); }
export function getSettings() { return apiRequest<{ settings: { clinic_name: string; doctor_name: string; consultation_fee: string } }>('/api/v1/settings'); }

export function listAppointments(params: { date?: string; status?: string } = {}) {
  const search = new URLSearchParams();
  if (params.date) search.set('date', params.date);
  if (params.status) search.set('status', params.status);
  const q = search.toString();
  return apiRequest<{ data: Appointment[] }>(`/api/v1/appointments${q ? `?${q}` : ''}`);
}
export function updateAppointment(id: number, body: Record<string, unknown>) {
  return apiRequest<{ appointment: Appointment }>(`/api/v1/appointments/${id}`, { method: 'PATCH', body });
}
export function bookFollowUp(id: number, body: Record<string, unknown>) {
  return apiRequest(`/api/v1/follow-ups/${id}/book`, { method: 'POST', body });
}
export function listFollowUps(status = 'pending') {
  return apiRequest<{ data: Array<{ id: number; patient_id: number; patient_name: string; phone: string; recommendation: string; earliest_date: string; status: string }> }>(`/api/v1/follow-ups?status=${status}`);
}

export function listPatients(q: string) {
  const search = new URLSearchParams({ per_page: '50' });
  if (q) search.set('q', q);
  return apiRequest<{ data: Patient[] }>(`/api/v1/patients?${search.toString()}`);
}
export function getPatient(id: number) { return apiRequest<{ patient: Patient }>(`/api/v1/patients/${id}`); }
export function getLedger(id: number) {
  return apiRequest<{ balance: string; totals: Record<string, string>; charges?: Charge[]; entries: Array<Record<string, unknown>> }>(`/api/v1/patients/${id}/ledger`);
}
export function createPatient(body: Record<string, unknown>) {
  return apiRequest<{ patient: Patient }>('/api/v1/patients', { method: 'POST', body });
}
export function listVisits(patientId: number) { return apiRequest<{ data: Visit[] }>(`/api/v1/patients/${patientId}/visits`); }
export function recordPayment(patientId: number, body: { amount: string; method: string; charge_id?: number; reference_number?: string; notes?: string; idempotency_key: string }) {
  return apiRequest<{ idempotent_replay: boolean; payment: { receipt_number: string }; balance: string }>(`/api/v1/patients/${patientId}/payments`, { method: 'POST', body });
}
export function getFinanceSummary() { return apiRequest<Record<string, unknown>>('/api/v1/finance/summary'); }
export function getDrawer(date?: string) { return apiRequest<Record<string, unknown>>(`/api/v1/finance/drawer${date ? `?from=${date}` : ''}`); }
