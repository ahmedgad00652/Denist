import { useState } from 'react';
import { CalendarDays, Clock3, ListOrdered, Search, UserPlus, UserCheck, Users } from 'lucide-react';
import { type Appointment, type Patient, errorMessage, timeToMinutes } from '../lib/clinic-data';
import { dateKey, formatClinicDate } from '../lib/clinic-format';
import { tr, useLanguage } from '../lib/i18n';

type Props = {
  appointments: Appointment[];
  patients: Patient[];
  onRegister: () => void;
  onCheckIn: (id: string) => Promise<void>;
  onCheckInAppointment: (id: string) => Promise<void>;
  onOpenSchedule: (date: string) => void;
  onOpenPatient: (id: string) => void;
};

const arrived = ['Checked in', 'Waiting', 'In consultation', 'Plan sent', 'Payment pending', 'In treatment'];
export default function ReceptionDayTimeline({ appointments, patients, onRegister, onCheckIn, onCheckInAppointment, onOpenSchedule, onOpenPatient }: Props) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [filter, setFilter] = useState<'all' | 'expected' | 'arrived' | 'finished'>('all');
  const [checkingIn, setCheckingIn] = useState(false);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [failure, setFailure] = useState('');
  const matches = query.trim() ? patients.filter((p) => `${p.name} ${p.phone} ${p.id}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8) : [];
  async function checkIn(id: string, name: string, appointmentId?: string) {
    setBusy(true); setFailure(''); setFeedback('');
    try {
      if (appointmentId) await onCheckInAppointment(appointmentId);
      else await onCheckIn(id);
      setQuery(''); setCheckingIn(false);
      setFeedback(t('Arrival recorded', 'تم تسجيل الوصول') + ' · ' + name);
    } catch (err) { setFailure(errorMessage(err)); }
    finally { setBusy(false); }
  }
  const today = dateKey();
  const rows = appointments.filter((a) => (a.date ?? a.queueDate) === today)
    .sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time) || (a.queueNumber ?? 999999) - (b.queueNumber ?? 999999));
  const group = (a: Appointment) => arrived.includes(a.status) ? 'arrived' :
    ['Completed', 'Follow-up needed', 'Cancelled', 'Rescheduled', 'Needs reschedule'].includes(a.status) ? 'finished' : 'expected';
  const filters = [
    ['all', t('All', 'الكل')], ['expected', t('Expected', 'لم يصلوا')], ['arrived', t('Arrived / in care', 'وصلوا / تحت الرعاية')], ['finished', t('Finished / changed', 'انتهى / تغير')],
  ] as const;
  const visible = rows.filter((a) => filter === 'all' || group(a) === filter);
  return <section className="reception-day-timeline" dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-label={t('Today’s appointment timeline', 'الجدول الزمني لمواعيد اليوم')}>
    <header className="reception-timeline-header">
      <span className="reception-stat-icon"><CalendarDays size={20}/></span>
      <div><span className="reception-kicker">{formatClinicDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}</span>
        <h2>{t('Today’s appointment timeline', 'الجدول الزمني لمواعيد اليوم')}</h2>
        <p>{t('Scheduled times for all patients. Queue numbers appear after check-in.', 'مواعيد كل المرضى حسب الوقت. يظهر رقم الدور بعد تسجيل الوصول.')}</p>
        <p>{t('The reception queue tracks arrivals. The waitlist tracks requests for earlier appointments.', 'طابور الاستقبال للمرضى اللي وصلوا. قائمة الانتظار لطلبات الحصول على موعد أقرب.')}</p></div>
      <div className="reception-timeline-actions">
        <button className="primary-button" onClick={onRegister}><UserPlus size={16}/>{t('Register new patient', 'إضافة مريض جديد')}</button>
        <button className="secondary-button" aria-expanded={checkingIn} onClick={() => { setCheckingIn(!checkingIn); setFailure(''); setFeedback(''); }}><UserCheck size={16}/>{t('Check in existing patient', 'تسجيل وصول مريض مسجل')}</button>
        <button className="secondary-button" onClick={() => onOpenSchedule(today)}>{t('Open schedule', 'فتح جدول المواعيد')}</button>
      </div>
    </header>
    {checkingIn && <div className="reception-checkin-panel">
      <label><span>{t('Search by name, phone or file number', 'ابحث بالاسم أو الهاتف أو رقم الملف')}</span>
        <div><Search size={16}/><input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('Search patients', 'بحث عن مريض')}/></div></label>
      {query.trim() && (matches.length ? <div className="reception-checkin-results">{matches.map((p) =>
        <button key={p.id} disabled={busy} onClick={() => void checkIn(p.id, p.name)}><span><strong>{p.name}</strong><small>{p.id} · {p.phone}</small></span><UserCheck size={17}/>{t('Check in', 'تسجيل الوصول')}</button>)}</div> :
        <p>{t('No matching patients. You can register a new patient above.', 'لا يوجد مريض مطابق. يمكنك إضافة مريض جديد من الزر بالأعلى.')}</p>)}
    </div>}
    {failure && <p className="flow-error" role="alert">{failure}</p>}
    {feedback && <p className="reception-checkin-feedback" role="status">{feedback}</p>}
    <div className="reception-timeline-filters" aria-label={t('Filter appointments', 'تصفية المواعيد')}>
      {filters.map(([key, label]) => <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label} <span>{key === 'all' ? rows.length : rows.filter((a) => group(a) === key).length}</span></button>)}
    </div>
    {visible.length ? <div className="reception-timeline-list">{visible.map((a) => <article className="reception-timeline-row" key={a.id}>
      <div className="reception-timeline-time" dir="ltr"><Clock3 size={15}/>{a.time}</div>
      <div className="reception-timeline-detail"><strong>{a.patient}</strong><small>{a.treatment} · {a.id}</small></div>
      <span className={'reception-timeline-status ' + group(a)}>{tr(a.status)}</span>
      {a.queueNumber && <span className="reception-timeline-number"><ListOrdered size={14}/> #{a.queueNumber}</span>}
      {group(a) === 'expected' && a.patientId && <button className="reception-timeline-link" disabled={busy} onClick={() => void checkIn(a.patientId!, a.patient, a.id)}>
        <UserCheck size={15}/> {t('Check in', 'تسجيل الوصول')}</button>}
      {a.patientId && <button className="reception-timeline-link" onClick={() => onOpenPatient(a.patientId!)}>{t('Patient file', 'ملف المريض')}</button>}
    </article>)}</div> : <div className="reception-timeline-empty"><Users size={22}/><strong>{t('No matching appointments', 'لا توجد مواعيد مطابقة')}</strong><span>{t('New bookings will appear here automatically.', 'تظهر الحجوزات الجديدة هنا تلقائيًا.')}</span></div>}
  </section>;
}

