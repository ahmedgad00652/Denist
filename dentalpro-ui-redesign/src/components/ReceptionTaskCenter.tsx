import { useState, type ComponentProps } from 'react';
import { ArrowUpRight, CalendarClock, ClipboardList, FlaskConical, Phone, WalletCards } from 'lucide-react';
import { type AbsenceRebookingCase, type Appointment, type ClinicalVisit, type ConsultationCharge, type ReceptionPlan, errorMessage } from '../lib/clinic-data';
import { type LabCase, type RecallTask } from '../modules/ClinicOperations';
import { dateKey, formatClinicDate, money } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import { ReceptionFlow } from './ClinicFlow';

type Props = {
  appointments: Appointment[]; visits: ClinicalVisit[]; plans: ReceptionPlan[]; charges: ConsultationCharge[];
  absenceCases: AbsenceRebookingCase[]; recalls: RecallTask[]; labCases: LabCase[];
  onScheduleFollowUp: (visit: ClinicalVisit) => void; onNavigate: (label: string) => void;
  onOpenPlan: (id: string) => void;
  onCollectCharge: ComponentProps<typeof ReceptionFlow>['onCollectCharge'];
};
type Method = 'Cash' | 'Instapay' | 'Card' | 'Bank transfer' | 'Other';
type Task = { id: string; category: 'booking' | 'payment' | 'contact' | 'lab'; name: string; detail: string;
  action: () => void; payment?: { remaining: number; collect: (amount: number, method: Method) => Promise<void> } };

export default function ReceptionTaskCenter(props: Props) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(false);
  const [paymentId, setPaymentId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<Method>('Cash');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const categories = [
    { id: 'all', label: t('All', 'الكل'), icon: ClipboardList },
    { id: 'booking', label: t('Booking', 'الحجز'), icon: CalendarClock },
    { id: 'payment', label: t('Payments', 'التحصيل'), icon: WalletCards },
    { id: 'contact', label: t('Contact', 'التواصل'), icon: Phone },
    { id: 'lab', label: t('Lab', 'المعمل'), icon: FlaskConical },
  ] as const;
  const tasks: Task[] = [];
  for (const visit of props.visits.filter((v) => v.outcome === 'Continue treatment' && !v.nextAppointmentId && !v.nextAppointmentDate)) {
    tasks.push({ id: `visit:${visit.id}`, category: 'booking', name: visit.patientName,
      detail: `${t('Next session', 'جلسة تكميلية')} · ${visit.nextStep || (visit.recommendedStart ? formatClinicDate(visit.recommendedStart) : '')}`,
      action: () => props.onScheduleFollowUp(visit) });
  }
  for (const charge of props.charges.filter((c) => c.total > c.paid)) {
    const appointment = props.appointments.find((a) => a.id === charge.appointmentId);
    if (!appointment) continue;
    tasks.push({ id: `charge:${charge.id}`, category: 'payment', name: appointment.patient,
      detail: `${t('Consultation fee', 'رسوم الكشف')} · ${money(charge.total - charge.paid)}`,
      action: () => undefined, payment: { remaining: charge.total - charge.paid, collect: (value, m) => props.onCollectCharge(charge, value, m) } });
  }
  for (const plan of props.plans.filter((p) => p.total > p.paid)) {
    tasks.push({ id: `plan:${plan.id}`, category: 'payment', name: plan.patient,
      detail: `${t('Treatment balance', 'متبقي العلاج')} · ${money(plan.total - plan.paid)}`,
      action: () => props.onOpenPlan(plan.id) });
  }
  for (const item of props.absenceCases.filter((c) => !c.replacementAppointmentId || c.contactStatus !== 'Contacted')) {
    tasks.push({ id: `absence:${item.id}`, category: 'contact', name: item.patientName,
      detail: t('Doctor absence · arrange or confirm replacement', 'غياب الدكتور · ترتيب أو تأكيد موعد بديل'), action: () => props.onNavigate('Doctor Availability') });
  }
  for (const task of props.recalls.filter((r) => r.status === 'Due' && r.dueDate <= dateKey())) {
    tasks.push({ id: `recall:${task.id}`, category: 'contact', name: task.patientName,
      detail: `${t('Follow-up contact', 'التواصل للمتابعة')} · ${task.reason}`, action: () => props.onNavigate('Patient Recall') });
  }
  for (const lab of props.labCases.filter((c) => ['Trial ready', 'Adjustment'].includes(c.status))) {
    tasks.push({ id: `lab:${lab.id}`, category: 'lab', name: lab.patientName,
      detail: `${t('Lab case', 'حالة معمل')} · ${lab.restoration}`, action: () => props.onNavigate('Lab Cases') });
  }
  const visible = tasks.filter((task) => filter === 'all' || task.category === filter);
  async function pay(task: Task) {
    const value = Number(amount);
    if (!task.payment || !Number.isFinite(value) || value <= 0 || value > task.payment.remaining) {
      setError(t('Enter an amount within the remaining balance.', 'أدخل مبلغًا لا يتجاوز المتبقي.')); return;
    }
    setBusy(true); setError('');
    try { await task.payment.collect(value, method); setPaymentId(''); setAmount(''); }
    catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <section className="clinic-task-center" aria-label={t('Reception task center', 'مركز مهام السكرتارية')}>
    <header className="clinic-live-header"><div><span className="clinic-live-kicker"><ClipboardList size={15}/>{t('Reception worklist', 'مهام الاستقبال')}</span>
      <h2>{t('Task center', 'مركز المهام')}</h2><p>{t('Review items that need a booking, payment or follow-up.', 'راجع الحالات التي تحتاج حجزًا أو تحصيلًا أو متابعة.')}</p></div><span className="clinic-task-total">{tasks.length} {t('open', 'مفتوحة')}</span></header>
    <div className="clinic-task-filters" aria-label={t('Filter tasks', 'تصفية المهام')}>{categories.map(({ id, label, icon: Icon }) =>
      <button key={id} aria-pressed={filter === id} onClick={() => { setFilter(id); setExpanded(false); setPaymentId(''); setError(''); }}><Icon size={15}/>{label} <span>{id === 'all' ? tasks.length : tasks.filter((task) => task.category === id).length}</span></button>)}</div>
    <div className="clinic-task-list">{(expanded ? visible : visible.slice(0, 6)).map((task) => <article className="clinic-task" key={task.id}>
      <div className="clinic-task-row"><span className={'clinic-task-tag tag-' + task.category}>{categories.find((c) => c.id === task.category)?.label}</span>
        <div><strong>{task.name}</strong><p>{task.detail}</p></div>
        <button className="secondary-button" onClick={() => { setError(''); if (task.payment) { setPaymentId(paymentId === task.id ? '' : task.id); setAmount(String(task.payment.remaining)); setMethod('Cash'); } else task.action(); }}>
          {task.payment ? t('Collect', 'تحصيل') : task.category === 'booking' ? t('Choose time', 'اختيار موعد') : t('Review', 'مراجعة')} <ArrowUpRight size={15}/></button></div>
      {paymentId === task.id && task.payment && <form className="clinic-task-payment" onSubmit={(e) => { e.preventDefault(); void pay(task); }}>
        <label>{t('Amount', 'المبلغ')}<input type="number" min="0.01" max={task.payment.remaining} step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)}/></label>
        <label>{t('Payment method', 'طريقة الدفع')}<select value={method} onChange={(e) => setMethod(e.target.value as Method)}>{(['Cash', 'Instapay', 'Card', 'Bank transfer', 'Other'] as Method[]).map((m) => <option key={m} value={m}>{m === 'Cash' ? t('Cash', 'نقدي') : m === 'Card' ? t('Card', 'بطاقة') : m === 'Bank transfer' ? t('Bank transfer', 'تحويل بنكي') : m === 'Other' ? t('Other', 'أخرى') : m}</option>)}</select></label>
        <button className="primary-button" disabled={busy} type="submit">{t('Record payment', 'تسجيل دفعة')}</button>
        <button className="secondary-button" type="button" onClick={() => setPaymentId('')}>{t('Cancel', 'إلغاء')}</button>
      </form>}
    </article>)}</div>
    {!visible.length && <p className="clinic-stage-empty">{t('No tasks in this view.', 'لا توجد مهام في هذا العرض.')}</p>}
    {visible.length > 6 && <button className="clinic-stage-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? t('Show less', 'عرض أقل') : `${t('Show all', 'عرض الكل')} (${visible.length})`}</button>}
    <button className="secondary-button" style={{ marginBlockStart: 12 }} onClick={() => props.onNavigate('Stalled Cases')}>{t('Review stalled cases', 'مراجعة الحالات المتوقفة')} <ArrowUpRight size={15}/></button>
    {error && <p role="alert" className="clinic-live-error">{error}</p>}
  </section>;
}
