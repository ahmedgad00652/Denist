import { getDailyAnalytics, isApiError, listAppointments, listFinanceTransactions, type DailyAnalytics } from './dentalpro-api';
import { addDaysToDateKey, dateKey } from './clinic-format';

/** Older local installations can display their available records until the API is rebuilt. */
export async function loadDailyAnalytics(end: string, days: number): Promise<{ data: DailyAnalytics; limited: boolean }> {
  try {
    const data = await getDailyAnalytics(end, days);
    if (!data || !Array.isArray(data.finance) || !Array.isArray(data.appointments) || !data.patients) throw new Error('Analytics response unavailable');
    return { data, limited: false };
  } catch (error) {
    if (!(isApiError(error) && error.status === 404) && !(error instanceof Error && error.message === 'Analytics response unavailable')) throw error;
  }
  const start = addDaysToDateKey(end, 1 - days);
  const previous = addDaysToDateKey(start, -days);
  const [appointments, finance] = await Promise.all([
    listAppointments({ from: `${addDaysToDateKey(previous, -1)}T00:00:00Z`, to: `${addDaysToDateKey(end, 2)}T00:00:00Z` }),
    listFinanceTransactions({ from: previous, to: end }),
  ]);
  const counts = new Map<string, DailyAnalytics['appointments'][number]>();
  const currentPatients = new Set<number>();
  const previousPatients = new Set<number>();
  for (const row of appointments.data) {
    const date = dateKey(new Date(row.starts_at));
    if (date < previous || date > end) continue;
    const key = `${date}:${row.status}`;
    const existing = counts.get(key);
    if (existing) existing.count += 1;
    else counts.set(key, { date, status: row.status, count: 1 });
    if (!['cancelled', 'rescheduled', 'needs_reschedule', 'no_show'].includes(row.status)) {
      (date >= start ? currentPatients : previousPatients).add(row.patient_id);
    }
  }
  const rows: DailyAnalytics['finance'] = finance.data.map((row) => ({
    date: String(row.date), method: String(row.method), amount: String(row.amount),
    kind: row.category === 'Patient refund' ? 'refund' : row.direction === 'Expense' ? 'expense' : 'income',
  }));
  return { data: { finance: rows, appointments: [...counts.values()], patients: { current: currentPatients.size, previous: previousPatients.size } }, limited: true };
}
