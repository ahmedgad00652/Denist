import { useState } from 'react';
import { Activity, ArrowUpRight, CalendarCheck, CheckCircle2, Clock3, RotateCcw, Stethoscope, Syringe, UserCheck, Users, WalletCards } from 'lucide-react';
import { type Appointment, type Patient, type ReceptionPlan, type ConsultationCharge, timeToMinutes, errorMessage } from '../lib/clinic-data';
import { formatClinicDateTime, money } from '../lib/clinic-format';
import { clinicQueueStage } from '../lib/clinic-queue';
import { tr, useLanguage } from '../lib/i18n';
import './clinic-live-board.css';

type Props = {
  appointments: Appointment[]; patients: Patient[];
  plans: ReceptionPlan[]; charges: ConsultationCharge[];
  onOpenPatient: (id: string) => void; onCheckInAppointment: (id: string) => Promise<void>;
  onOpenPlan: (id: string) => void; onOpenAccount: (id: string) => void;
  onReturnToDoctor: (id: string) => Promise<void>;
};

export default function ClinicLiveBoard({ appointments, patients, plans, charges, onOpenPatient, onCheckInAppointment, onOpenPlan, onOpenAccount, onReturnToDoctor }: Props) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [expanded, setExpanded] = useState<string[]>([]);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const stages = [
    { id: 'expected', label: t('Expected', 'لم يصلوا'), icon: CalendarCheck, statuses: ['Confirmed', 'Pending'] },
    { id: 'waiting', label: t('Waiting', 'في الانتظار'), icon: Users, statuses: ['Checked in', 'Waiting'] },
    { id: 'care', label: t('With doctor', 'عند الدكتور'), icon: Stethoscope },
    { id: 'return', label: t('Returning to doctor', 'راجع للدكتور'), icon: RotateCcw },
    { id: 'payment', label: t('Awaiting payment', 'مستني الدفع'), icon: WalletCards },
    { id: 'finished', label: t('Finished', 'انتهت الزيارة'), icon: CheckCircle2 },
  ];
  const ordered = [...appointments].sort((a, b) => (a.queueNumber ?? 999999) - (b.queueNumber ?? 999999) || timeToMinutes(a.time) - timeToMinutes(b.time));
  const planFor = (id: string) => plans.find((p) => p.appointmentId === id && p.paid < p.total);
  const chargeFor = (id: string) => charges.find((c) => c.appointmentId === id && c.paid < c.total);
  async function checkIn(id: string) {
    setBusy(id); setError('');
    try { await onCheckInAppointment(id); } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(''); }
  }
  async function returnToDoctor(id: string) {
    setBusy(id); setError('');
    try { await onReturnToDoctor(id); } catch (err) { setError(errorMessage(err)); }
    finally { setBusy(''); }
  }
  return <section className="clinic-live-board" aria-label={t('Live clinic operations', 'تشغيل العيادة المباشر')}>
    <header className="clinic-live-header"><div><span className="clinic-live-kicker"><i/><Activity size={15}/>{t('Live operations', 'تشغيل مباشر')}</span>
      <h2>{t('Clinic floor today', 'حركة العيادة اليوم')}</h2><p>{t('Follow each visit from arrival through care and completion.', 'تابع كل زيارة من الوصول لحد انتهاء الجلسة.')}</p></div>
    </header>
    {error && <p role="alert" className="clinic-live-error">{error}</p>}
    <div className="clinic-live-stages">{stages.map(({ id, label, icon: Icon }) => {
      const rows = ordered.filter((a) => clinicQueueStage(a, plans, charges) === id);
      const open = expanded.includes(id);
      return <section className={'clinic-live-stage stage-' + id} key={id}>
        <header><span className="clinic-stage-icon"><Icon size={17}/></span><strong>{label}</strong><span className="clinic-stage-count">{rows.length}</span></header>
        <div className="clinic-stage-patients">{rows.length ? (open ? rows : rows.slice(0, 4)).map((a) => {
          const patientId = a.patientId ?? patients.find((p) => p.name === a.patient)?.id;
          const visibleStatus = id === 'return' && a.status === 'Payment pending' ? 'Awaiting return' : a.status;
          const plan = planFor(a.id), charge = chargeFor(a.id);
          const due = (plan ? plan.total - plan.paid : 0) + (charge ? charge.total - charge.paid : 0);
          return <article className="clinic-stage-patient" key={a.id}><div className="clinic-stage-meta"><span><Clock3 size={13}/>{a.time}</span>{a.queueNumber && <b>#{a.queueNumber}</b>}</div>
            <strong>{a.patient}</strong><small>{a.treatment} · {tr(visibleStatus)}</small>
            {id === 'return' && <small>{t('Same visit remains open', 'نفس الزيارة ما زالت مفتوحة')}</small>}
            {(id === 'payment' || id === 'return') && due > 0 && <small className="clinic-stage-due">{t('Outstanding', 'المتبقي')} · {money(due)}</small>}
            {a.anesthesiaAt && <div className="clinic-anesthesia-badge">
              <Syringe size={15}/><span>{t('Anesthesia given', 'أُعطي البنج')} · {formatClinicDateTime(a.anesthesiaAt, { hour: '2-digit', minute: '2-digit' })}</span>
            </div>}
            <div className="clinic-stage-actions">{patientId && <button onClick={() => onOpenPatient(patientId)}><ArrowUpRight size={14}/>{t('File', 'الملف')}</button>}
              {(id === 'payment' || id === 'return') && plan && <button onClick={() => onOpenPlan(plan.id)}><WalletCards size={14}/>{t('Treatment payment', 'تحصيل العلاج')}</button>}
              {(id === 'payment' || id === 'return') && charge && patientId && <button onClick={() => onOpenAccount(patientId)}><WalletCards size={14}/>{t('Consultation account', 'حساب الكشف')}</button>}
              {id === 'return' && <button disabled={Boolean(busy)} onClick={() => void returnToDoctor(a.id)}><RotateCcw size={14}/>{t('Return to doctor', 'إرجاع للدكتور')}</button>}
              {id === 'expected' && patientId && <button disabled={Boolean(busy)} onClick={() => void checkIn(a.id)}><UserCheck size={14}/>{t('Check in', 'تسجيل الوصول')}</button>}</div>
          </article>;
        }) : <p className="clinic-stage-empty">{t('No visits', 'لا توجد زيارات')}</p>}</div>
        {rows.length > 4 && <button className="clinic-stage-more" aria-expanded={open} onClick={() => setExpanded(open ? expanded.filter((v) => v !== id) : [...expanded, id])}>{open ? t('Show less', 'عرض أقل') : `${t('Show all', 'عرض الكل')} (${rows.length})`}</button>}
      </section>;
    })}</div>
  </section>;
}
