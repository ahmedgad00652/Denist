import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownRight, ArrowUpRight, CalendarDays, CircleDollarSign, ClipboardCheck, Table2, Users } from 'lucide-react';
import type { DailyAnalytics } from '../lib/dentalpro-api';
import { loadDailyAnalytics } from '../lib/clinic-analytics-data';
import { addDaysToDateKey, dateKey, formatClinicDate, formatClinicNumber, money } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import './clinic-analytics.css';

const copy = {
  title: ['Clinic analytics', 'تحليلات العيادة'], subtitle: ['Activity and collections from clinic records', 'نشاط العيادة والتحصيل من السجلات الفعلية'],
  days: ['days', 'يومًا'], period: ['Reporting period', 'فترة التقرير'], collected: ['Net collections', 'صافي التحصيل'],
  visits: ['Appointments', 'المواعيد'], patients: ['Patients with appointments', 'مرضى لديهم مواعيد'], completed: ['Completed', 'مكتمل'],
  expenses: ['Operating expenses', 'المصروفات التشغيلية'], net: ['After expenses', 'بعد المصروفات'],
  prior: ['vs previous period', 'مقارنة بالفترة السابقة'], noPrior: ['No previous activity', 'لا يوجد نشاط سابق'],
  trend: ['Activity over time', 'النشاط عبر الوقت'], collectionTrend: ['Collections', 'التحصيل'], visitTrend: ['Appointments', 'المواعيد'],
  refunds: ['Refunds', 'المرتجعات'], gross: ['Received', 'المستلم'], table: ['Data table', 'جدول البيانات'], chart: ['Show chart', 'عرض الرسم'],
  date: ['Period', 'الفترة'], choosePoint: ['Inspect period', 'تفاصيل الفترة'], methods: ['Payment methods', 'طرق الدفع'],
  methodNote: ['Share of incoming payments before refunds', 'نسبة المدفوعات الواردة قبل المرتجعات'],
  flow: ['Appointment status', 'حالة المواعيد'], flowNote: ['By current recorded status', 'حسب الحالة المسجلة حاليًا'],
  waiting: ['Arrived / in care', 'وصل / تحت الرعاية'], booked: ['Booked', 'محجوز'], cancelled: ['Cancelled / rescheduled', 'ملغي / أعيدت جدولته'],
  otherStatus: ['Other status', 'حالات أخرى'], empty: ['No records in this period', 'لا توجد سجلات في هذه الفترة'],
  cash: ['Cash', 'كاش'], instapay: ['Instapay', 'إنستاباي'], card: ['Card', 'بطاقة'], transfer: ['Bank transfer', 'تحويل بنكي'], other: ['Other', 'أخرى'],
  value: ['Value', 'القيمة'], completedRate: ['Completion rate', 'نسبة الإكمال'],
  peak: ['Highest activity period', 'الفترة الأعلى نشاطًا'],
} as const;
type Label = keyof typeof copy;
type Bucket = { start: string; end: string; incoming: number; refunds: number; expenses: number; visits: number };
const arrived = ['checked_in', 'waiting', 'in_consultation', 'plan_sent', 'payment_pending', 'in_treatment'];
const excluded = ['cancelled', 'rescheduled', 'needs_reschedule', 'no_show'];
function sum(rows: DailyAnalytics['finance'], predicate: (row: DailyAnalytics['finance'][number]) => boolean) {
  return rows.filter(predicate).reduce((total, row) => total + Number(row.amount), 0);
}
function count(rows: DailyAnalytics['appointments'], predicate: (row: DailyAnalytics['appointments'][number]) => boolean) {
  return rows.filter(predicate).reduce((total, row) => total + row.count, 0);
}

export default function ClinicAnalytics({ role }: { role: 'doctor' | 'reception' }) {
  const language = useLanguage();
  const t = (key: Label) => copy[key][language === 'ar' ? 1 : 0];
  const [days, setDays] = useState<7 | 30 | 90>(30);
  const [metric, setMetric] = useState<'money' | 'visits'>('money');
  const [table, setTable] = useState(false);
  const [point, setPoint] = useState<number | null>(null);
  const [result, setResult] = useState<{ days: number; end: string; data: DailyAnalytics; limited: boolean } | null>(null);
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const today = dateKey();
  const start = addDaysToDateKey(today, 1 - days);
  useEffect(() => {
    let disposed = false;
    let pending = false;
    const refresh = () => {
      if (disposed || pending || document.visibilityState !== 'visible') return;
      pending = true;
      void loadDailyAnalytics(today, days).then(({ data, limited }) => {
        if (!disposed) { setResult({ days, end: today, data, limited }); setFailed(false); }
      }).catch(() => { if (!disposed) setFailed(true); }).finally(() => { pending = false; });
    };
    refresh();
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    return () => { disposed = true; window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [days, today, retry]);
  const data = useMemo(() => {
    const raw = result?.days === days && result.end === today ? result.data : { finance: [], appointments: [], patients: { current: 0, previous: 0 } };
    const inRange = (day: string, from: string, to: string) => day >= from && day <= to;
    const rowsFor = (from: string, to: string) => ({
      entries: raw.finance.filter((r) => inRange(r.date, from, to)),
      appointments: raw.appointments.filter((r) => inRange(r.date, from, to)),
    });
    const current = rowsFor(start, today);
    const previous = rowsFor(addDaysToDateKey(start, -days), addDaysToDateKey(start, -1));
    const totals = (rows: typeof current, patients: number) => {
      const incoming = sum(rows.entries, (r) => r.kind === 'income');
      const refunds = sum(rows.entries, (r) => r.kind === 'refund');
      const expenses = sum(rows.entries, (r) => r.kind === 'expense');
      return { incoming, refunds, expenses, collected: incoming - refunds,
        visits: count(rows.appointments, (r) => !excluded.includes(r.status)), patients,
        completed: count(rows.appointments, (r) => r.status === 'completed') };
    };
    const bucketSize = days === 90 ? 7 : 1;
    const buckets: Bucket[] = [];
    for (let offset = 0; offset < days; offset += bucketSize) {
      const first = addDaysToDateKey(start, offset);
      const last = addDaysToDateKey(start, Math.min(days - 1, offset + bucketSize - 1));
      const value = totals(rowsFor(first, last), 0);
      buckets.push({ start: first, end: last, incoming: value.incoming, refunds: value.refunds, expenses: value.expenses, visits: value.visits });
    }
    return { current, totals: totals(current, raw.patients.current), previous: totals(previous, raw.patients.previous), buckets };
  }, [result, start, today, days]);
  const { totals, previous, buckets } = data;
  const selected = Math.min(point ?? buckets.length - 1, buckets.length - 1);
  const currentPoint = buckets[selected];
  const values = buckets.map((b) => metric === 'money' ? b.incoming - b.refunds : b.visits);
  const expenseValues = buckets.map((b) => b.expenses);
  const peakIndex = values.reduce((best, value, index) => value > values[best] ? index : best, 0);
  const min = Math.min(0, ...values);
  const max = Math.max(1, ...values, ...(role === 'doctor' && metric === 'money' ? expenseValues : []));
  const x = (i: number) => buckets.length === 1 ? 300 : i * 600 / (buckets.length - 1);
  const y = (v: number) => 160 - (v - min) / (max - min) * 152;
  const line = (series: number[]) => series.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(' ');
  const periodLabel = (b: Bucket) => b.start === b.end ? formatClinicDate(b.start, { day: 'numeric', month: 'short' }) : `${formatClinicDate(b.start, { day: 'numeric', month: 'short' })} – ${formatClinicDate(b.end, { day: 'numeric', month: 'short' })}`;
  const methods = [
    { key: 'cash', label: 'cash', color: '#087e78' }, { key: 'instapay', label: 'instapay', color: '#536ac4' },
    { key: 'card', label: 'card', color: '#a15aa8' }, { key: 'bank_transfer', label: 'transfer', color: '#bd7630' },
    { key: 'other', label: 'other', color: '#657889' },
  ] as const;
  const statusRows = [
    { label: 'completed', count: totals.completed },
    { label: 'waiting', count: count(data.current.appointments, (a) => arrived.includes(a.status)) },
    { label: 'booked', count: count(data.current.appointments, (a) => ['confirmed', 'pending'].includes(a.status)) },
    { label: 'cancelled', count: count(data.current.appointments, (a) => excluded.includes(a.status)) },
  ] as const;
  const otherCount = count(data.current.appointments, () => true) - statusRows.reduce((n, r) => n + r.count, 0);
  const metrics = [
    { label: 'collected', value: money(totals.collected), now: totals.collected, before: previous.collected, icon: CircleDollarSign, tone: 'teal' },
    { label: 'visits', value: formatClinicNumber(totals.visits), now: totals.visits, before: previous.visits, icon: CalendarDays, tone: 'blue' },
    { label: 'patients', value: formatClinicNumber(totals.patients), now: totals.patients, before: previous.patients, icon: Users, tone: 'violet' },
    { label: 'completed', value: formatClinicNumber(totals.completed), now: totals.completed, before: previous.completed, icon: ClipboardCheck, tone: 'amber' },
  ] as const;
  return <section className="clinic-analytics" dir={language === 'ar' ? 'rtl' : 'ltr'} aria-label={t('title')}>
    <header className="analytics-header"><div><div className="analytics-heading"><Activity size={20}/><h2>{t('title')}</h2></div><p>{t('subtitle')}</p></div>
      <div className="analytics-period" role="group" aria-label={t('period')}>{([7, 30, 90] as const).map((n) => <button key={n} type="button" aria-pressed={days === n} onClick={() => { setDays(n); setPoint(null); }}>{n} {t('days')}</button>)}</div>
    </header>
    {failed && <div className="analytics-empty" role="alert">{language === 'ar' ? 'تعذر تحديث التحليلات.' : 'Analytics could not be updated.'} <button type="button" onClick={() => setRetry(retry + 1)}>{language === 'ar' ? 'إعادة المحاولة' : 'Retry'}</button></div>}
    {result?.limited && <p className="analytics-compatibility" role="status">{language === 'ar' ? 'تُعرض السجلات المتاحة بحدود النظام السابق. أعد تشغيل DentalPro من ملف التشغيل لتفعيل التحليلات الكاملة.' : 'Showing records available from the previous API. Restart DentalPro using the launcher to enable complete analytics.'}</p>}
    {(!result || result.days !== days || result.end !== today) ? <p>{failed ? '' : language === 'ar' ? 'جارٍ تحميل التحليلات…' : 'Loading analytics…'}</p> : <>
    <div className="analytics-metrics">{metrics.map((m) => {
      const change = m.before !== 0 ? (m.now - m.before) / Math.abs(m.before) * 100 : null;
      const Icon = m.icon;
      return <article className={`analytics-metric ${m.tone}`} key={m.label}><div className="analytics-metric-label"><span>{t(m.label)}</span><Icon size={19}/></div>
        <strong dir="auto">{m.value}</strong><small>{change === null ? t('noPrior') : <><span className="analytics-change">{change < 0 ? <ArrowDownRight size={14}/> : <ArrowUpRight size={14}/>} {Math.abs(change).toFixed(1)}%</span> {t('prior')}</>}</small>
      </article>;
    })}</div>
    <div className="analytics-charts"><section className="analytics-trend">
      <div className="analytics-chart-header"><div><h3>{t('trend')}</h3><p>{formatClinicDate(start, { day: 'numeric', month: 'short' })} – {formatClinicDate(today, { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>
        <button type="button" className="analytics-table-toggle" onClick={() => setTable(!table)} aria-pressed={table}><Table2 size={16}/>{t(table ? 'chart' : 'table')}</button></div>
      <div className="analytics-series" role="group" aria-label={t('trend')}><button type="button" aria-pressed={metric === 'money'} onClick={() => { setMetric('money'); setPoint(null); }}>{t('collectionTrend')}</button><button type="button" aria-pressed={metric === 'visits'} onClick={() => { setMetric('visits'); setPoint(null); }}>{t('visitTrend')}</button></div>
      {table ? <div className="analytics-table-wrap"><table><thead><tr><th>{t('date')}</th><th>{t(metric === 'money' ? 'collected' : 'visits')}</th>{role === 'doctor' && metric === 'money' && <th>{t('expenses')}</th>}</tr></thead><tbody>{buckets.map((b, i) => <tr key={b.start}><td>{periodLabel(b)}</td><td>{metric === 'money' ? money(values[i]) : values[i]}</td>{role === 'doctor' && metric === 'money' && <td>{money(b.expenses)}</td>}</tr>)}</tbody></table></div> : <>
        <div className="analytics-plot" dir="ltr" onPointerMove={(e) => { const r = e.currentTarget.querySelector('svg')?.getBoundingClientRect(); if (r) setPoint(Math.max(0, Math.min(buckets.length - 1, Math.round((e.clientX - r.left) / r.width * (buckets.length - 1))))); }}>
          <div className="analytics-y-labels">{[max, (max + min) / 2, min].map((v, i) => <span key={i}>{formatClinicNumber(Math.round(v))}</span>)}</div>
          <svg viewBox="0 0 600 168" preserveAspectRatio="none" aria-hidden="true">
            {[0, 0.5, 1].map((v) => <line key={v} x1="0" x2="600" y1={8 + v * 152} y2={8 + v * 152} className="analytics-gridline"/>)}
            <path d={`${line(values)} L600,${y(0)} L0,${y(0)} Z`} className="analytics-area"/>
            <path d={line(values)} className="analytics-line"/>
            {role === 'doctor' && metric === 'money' && <path d={line(expenseValues)} className="analytics-expense-line"/>}
            <line x1={x(selected)} x2={x(selected)} y1="8" y2="160" className="analytics-cursor"/>
            <circle cx={x(selected)} cy={y(values[selected])} r="4" className="analytics-dot"/>
          </svg>
        </div>
        <div className="analytics-x-labels" dir="ltr"><span>{formatClinicDate(start, { day: 'numeric', month: 'short' })}</span><span>{formatClinicDate(today, { day: 'numeric', month: 'short' })}</span></div>
        <div className="analytics-inspect"><label>{t('choosePoint')} <input type="range" min="0" max={buckets.length - 1} value={selected} onChange={(e) => setPoint(Number(e.target.value))}/></label>
          <span>{periodLabel(currentPoint)} <b>{metric === 'money' ? money(values[selected]) : values[selected]}</b></span></div>
        {values[peakIndex] > 0 && <p className="analytics-peak">{t('peak')} <b>{periodLabel(buckets[peakIndex])}</b> · {metric === 'money' ? money(values[peakIndex]) : values[peakIndex]}</p>}
        {role === 'doctor' && metric === 'money' && <div className="analytics-legend"><span><i className="collections-key"/>{t('collected')}</span><span><i className="expenses-key"/>{t('expenses')} · {money(totals.expenses)}</span></div>}
      </>}
    </section>
    <aside className="analytics-breakdown"><h3>{t('methods')}</h3><p>{t('methodNote')}</p>
      {totals.incoming === 0 ? <div className="analytics-empty">{t('empty')}</div> : <div className="analytics-methods">{methods.map((m) => {
        const amount = sum(data.current.entries, (r) => r.kind === 'income' && (m.key === 'other' ? !['cash', 'instapay', 'card', 'bank_transfer'].includes(r.method) : r.method === m.key));
        const percent = totals.incoming ? amount / totals.incoming * 100 : 0;
        return <div className="analytics-method" key={m.key}><div><span>{t(m.label)}</span><b>{percent.toFixed(0)}%</b></div><div className="analytics-track"><i style={{ width: `${percent}%`, background: m.color }}/></div><small>{money(amount)}</small></div>;
      })}</div>}
    </aside></div>
    <section className="analytics-status"><div><h3>{t('flow')}</h3><p>{t('flowNote')}</p><p>{t('completedRate')} <b>{totals.visits ? `${Math.round(totals.completed / totals.visits * 100)}%` : '—'}</b></p></div><div className="analytics-status-list">{[...statusRows, ...(otherCount > 0 ? [{ label: 'otherStatus' as const, count: otherCount }] : [])].map((r) => <div key={r.label}><span>{t(r.label)}</span><strong>{formatClinicNumber(r.count)}</strong></div>)}</div></section>
    {role === 'doctor' && <div className="analytics-finance-note"><span>{t('gross')} <b>{money(totals.incoming)}</b></span><span>{t('refunds')} <b>{money(totals.refunds)}</b></span><span>{t('net')} <b>{money(totals.collected - totals.expenses)}</b></span></div>}
    </>}
  </section>;
}
