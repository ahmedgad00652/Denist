import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Download, ReceiptText, RefreshCw } from 'lucide-react';
import { getDailyReport, getDrawerPreview, type DailyReport, type DrawerPreview } from '../lib/dentalpro-api';
import { dateKey, money } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import './daily-activity-report.css';

export default function DailyActivityReport() {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [date, setDate] = useState(dateKey());
  const [report, setReport] = useState<DailyReport | null>(null);
  const [drawer, setDrawer] = useState<DrawerPreview | null>(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [tab, setTab] = useState<'payments' | 'charges' | 'refunds' | 'withdrawals'>('payments');
  useEffect(() => {
    let active = true;
    let pending = false;
    setReport(null); setDrawer(null); setError('');
    async function load() {
      if (pending || !active) return;
      pending = true;
      try {
        const [data, cash] = await Promise.all([getDailyReport(date), getDrawerPreview(date)]);
        if (active) { setReport(data); setDrawer(cash); setError(''); }
      } catch { if (active) setError(t('Could not load the daily report.', 'تعذر تحميل تقرير اليوم.')); }
      finally { pending = false; }
    }
    void load();
    const timer = date === dateKey() ? window.setInterval(() => void load(), 10000) : undefined;
    return () => { active = false; window.clearInterval(timer); };
  }, [date, revision, lang]);
  const totals = useMemo(() => {
    const payments = report?.payments ?? [], refunds = report?.refunds ?? [];
    const sum = (rows: Array<{ amount: string }>) => rows.reduce((n, r) => n + Number(r.amount), 0);
    const methods = ['cash', 'instapay', 'card', 'other'].map((method) => {
      const matches = (m: string) => method === 'other' ? !['cash','instapay','card'].includes(m) : m === method;
      const received = sum(payments.filter((p) => matches(p.method)));
      const returned = sum(refunds.filter((r) => matches(r.method)));
      return { method, received, returned, net: received - returned };
    });
    return { received: sum(payments), refunded: sum(refunds),
      consultation: sum((report?.charges ?? []).filter((c) => c.type === 'consultation' && c.date === date)),
      consultationCollected: sum(payments.filter((p) => p.type === 'consultation')), methods };
  }, [report, date]);
  const methodName = (m: string) => ({ cash: t('Cash','نقدي'), instapay: 'InstaPay', card: t('Card','بطاقة'), other: t('Other','أخرى'), bank_transfer: t('Bank transfer','تحويل بنكي'), wallet: t('Wallet','محفظة') }[m] ?? m);
  const typeName = (type: string) => ({ consultation: t('Consultation','كشف'), treatment: t('Treatment','علاج'), other: t('Other','أخرى') }[type] ?? type);
  function exportReport() {
    if (!report || !drawer) return;
    const rows: Array<Array<string | number>> = [['Date', date], ['Collected', totals.received], ['Refunded', totals.refunded],
      ['Consultation charges', totals.consultation], ['Consultation collections', totals.consultationCollected],
      ['Method', 'Received', 'Refunded', 'Net'], ...totals.methods.map((m) => [m.method, m.received, m.returned, m.net]),
      ['Cash expenses', drawer.authorized_cash_expenses], ['Cash withdrawals', drawer.owner_cash_withdrawals],
      ['Payments', 'Receipt', 'Patient', 'Description', 'Method', 'Amount', 'Time'],
      ...report.payments.map((p) => ['Payment', p.receipt, p.patient, p.description ?? p.plan ?? '', p.method, p.amount, p.recorded_at]),
      ['Charges', 'Code', 'Patient', 'Description', 'Type', 'Amount', 'Paid through date'],
      ...report.charges.map((c) => ['Charge', c.code, c.patient, c.description, c.type, c.amount, c.paid]),
      ['Refunds', 'Receipt', 'Patient', 'Reason', 'Method', 'Amount'], ...report.refunds.map((r) => ['Refund', r.receipt, r.patient, r.reason, r.method, r.amount]),
      ['Withdrawals', 'Method', 'Amount', 'Notes', 'Time'], ...drawer.withdrawals.map((w) => ['Withdrawal', w.method, w.amount, w.notes ?? '', w.recorded_at])];
    const csv = rows.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = `daily-report-${date}.csv`; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const tabs = [
    { id: 'payments', label: t('Payments','الدفعات'), count: report?.payments.length ?? 0 },
    { id: 'charges', label: t('Charges and balances','المستحقات والمتبقي'), count: report?.charges.length ?? 0 },
    { id: 'refunds', label: t('Refunds','المرتجعات'), count: report?.refunds.length ?? 0 },
    { id: 'withdrawals', label: t('Doctor withdrawals','سحوبات الطبيب'), count: drawer?.withdrawals.length ?? 0 },
  ] as const;
  return <section className="daily-report" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header><div className="daily-report-icon"><ReceiptText size={23}/></div><div><h2>{t('Daily financial report','التقرير المالي اليومي')}</h2>
      <p>{t('Consultations, collections, balances and withdrawals for the selected day.','تفاصيل الكشف والتحصيل والأرصدة والسحوبات لليوم المحدد.')}</p></div></header>
    <div className="daily-report-tools"><label><CalendarDays size={16}/>{t('Report date','تاريخ التقرير')}<input type="date" value={date} max={dateKey()} onChange={(e) => e.target.value && setDate(e.target.value)}/></label>
      <button className="secondary-button" onClick={() => setRevision((n) => n + 1)}><RefreshCw size={16}/>{t('Refresh','تحديث')}</button>
      <button className="secondary-button" disabled={!report || !drawer} onClick={exportReport}><Download size={16}/>{t('Export report','تصدير التقرير')}</button>
      {drawer?.already_closed && <strong className="daily-report-closed">{t('Day closed','اليوم مقفل')}</strong>}</div>
    {error && <p role="alert">{error}</p>}{!report || !drawer ? <p role="status">{error ? '' : t('Loading report…','جاري تحميل التقرير…')}</p> : <>
      <div className="daily-report-metrics">{[
        [t('Collected','إجمالي المحصل'), totals.received], [t('Consultation charges issued','رسوم الكشف الصادرة'), totals.consultation],
        [t('Consultations collected','المحصل من الكشف'), totals.consultationCollected],
        [t('Refunds','المرتجعات'), totals.refunded], [t('Net collections','صافي التحصيل'), totals.received - totals.refunded],
      ].map(([label, value]) => <article key={String(label)}><small>{label}</small><strong dir="ltr">{money(Number(value))}</strong></article>)}</div>
      <div className="daily-report-methods">{totals.methods.map((m) => <article key={m.method}><strong>{methodName(m.method)}</strong>
        <span>{t('Received','المستلم')} <b>{money(m.received)}</b></span><span>{t('Refunded','المرتجع')} <b>{money(m.returned)}</b></span><span>{t('Net','الصافي')} <b>{money(m.net)}</b></span></article>)}</div>
      <div className="daily-report-cash"><span>{t('Cash expenses','مصروفات نقدية')} <b>{money(Number(drawer.authorized_cash_expenses))}</b></span>
        <span>{t('Cash withdrawals','سحوبات نقدية')} <b>{money(Number(drawer.owner_cash_withdrawals))}</b></span>
        <span>{t('Cash movement after deductions','حركة النقدية بعد الخصم')} <b>{money(totals.methods[0].net - Number(drawer.authorized_cash_expenses) - Number(drawer.owner_cash_withdrawals))}</b></span></div>
      <div className="daily-report-tabs">{tabs.map((item) => <button key={item.id} aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>{item.label} <b>{item.count}</b></button>)}</div>
      {tab === 'charges' && <p className="daily-report-hint">{t('Balances show payments allocated to each charge through the selected date. Older plan-level payments may be unallocated.', 'الأرصدة تعرض الدفعات المرتبطة بكل بند حتى التاريخ المحدد. قد توجد دفعات قديمة مسجلة على الخطة دون توزيع على البنود.')}</p>}
      <div className="daily-report-rows">
        {tab === 'payments' && report.payments.map((p) => <article key={p.id}><div><strong>{p.patient}</strong><small>{p.receipt} · {p.description ?? p.plan ?? '—'} · {p.recorded_at}</small></div><span>{methodName(p.method)}</span><b>{money(Number(p.amount))}</b></article>)}
        {tab === 'charges' && report.charges.map((c) => <article key={c.id}><div><strong>{c.patient}</strong><small>{c.code} · {typeName(c.type)} · {c.description} · {c.date}</small></div>
          <span>{t('Required','المطلوب')} {money(Number(c.amount))}</span><span>{t('Allocated','المسدد على البند')} {money(Number(c.paid))}</span>
          <b>{t('Remaining','المتبقي')} {money(Math.max(0, Number(c.amount) - Number(c.paid)))}</b></article>)}
        {tab === 'refunds' && report.refunds.map((r) => <article key={r.id}><div><strong>{r.patient}</strong><small>{r.receipt} · {r.original_receipt} · {r.reason}</small></div><span>{methodName(r.method)}</span><b>{money(Number(r.amount))}</b></article>)}
        {tab === 'withdrawals' && drawer.withdrawals.map((w) => <article key={w.id}><div><strong>{methodName(w.method)}</strong><small>{w.notes || '—'} · {w.recorded_at}</small></div><b>{money(Number(w.amount))}</b></article>)}
        {!tabs.find((item) => item.id === tab)?.count && <p>{t('No entries for this day.','لا توجد حركات لهذا اليوم.')}</p>}
      </div>
    </>}
  </section>;
}
