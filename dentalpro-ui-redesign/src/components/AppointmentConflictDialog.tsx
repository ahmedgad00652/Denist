import { useEffect, useState } from 'react';
import { ArrowRightLeft, CalendarClock } from 'lucide-react';
import CareBookingPage from './CareBookingPage';
import { cairoToUtcIso, errorMessage, type Appointment, type DoctorAbsence } from '../lib/clinic-data';
import { dateKey, formatClinicDate } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import './care-workflow.css';

export default function AppointmentConflictDialog({ source, target, absences, onClose, onResolve }: {
  source: Appointment;
  target: Appointment;
  absences: DoctorAbsence[];
  onClose: () => void;
  onResolve: (date: string, time: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const language = useLanguage();
  const t = (en: string, ar: string) => language === 'ar' ? ar : en;
  const sourceDate = source.date || dateKey();
  const targetDate = target.date || dateKey();
  const canSwap = Date.parse(cairoToUtcIso(sourceDate, source.time)) > Date.now();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !busy) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, onClose]);
  async function swap() {
    setBusy(true);
    setError('');
    try { await onResolve(sourceDate, source.time); }
    catch (err) { setError(errorMessage(err)); setBusy(false); }
  }
  const when = (date: string, time: string) => `${formatClinicDate(date, { day: 'numeric', month: 'long' })} · ${time}`;
  return <div className="conflict-backdrop">
    <section className="conflict-dialog" dir={language === 'ar' ? 'rtl' : 'ltr'} role="dialog" aria-modal="true" aria-labelledby="conflict-title">
      <header className="conflict-heading">
        <div className="conflict-icon"><CalendarClock size={22}/></div>
        <div><h2 id="conflict-title">{t('Requested time is booked', 'الموعد المطلوب محجوز')}</h2>
          <p>{t('Choose an alternative for the booked patient, then confirm both moves.', 'اختار موعدًا بديلًا للمريض المحجوز، ثم أكد نقل الموعدين معًا.')}</p></div>
      </header>
      <div className="conflict-summary">
        <div><small>{t('Requesting patient', 'المريض الذي يريد الموعد')}</small><strong>{source.patient}</strong><span>{t('Current time', 'موعده الحالي')} · {when(sourceDate, source.time)}</span></div>
        <ArrowRightLeft size={20} aria-hidden="true"/>
        <div><small>{t('Requested time belongs to', 'الموعد المطلوب محجوز لـ')}</small><strong>{target.patient}</strong><span>{when(targetDate, target.time)}</span></div>
      </div>
      {canSwap && <button type="button" className="care-button conflict-swap" disabled={busy} onClick={() => void swap()}>
        {t(`Swap directly with ${source.patient}'s original time`, `تبديل الموعدين مباشرة مع موعد ${source.patient} الأصلي`)}
      </button>}
      {error && <p className="care-error" role="alert">{error}</p>}
      <CareBookingPage patientName={target.patient} reference={target.id} treatment={target.treatment}
        earliest={dateKey()} initialDay={targetDate} mode="conflict" absences={absences} locked={busy} onCancel={() => { if (!busy) onClose(); }}
        onBook={async (date, time) => { setBusy(true); try { await onResolve(date, time); } finally { setBusy(false); } }} />
    </section>
  </div>;
}
