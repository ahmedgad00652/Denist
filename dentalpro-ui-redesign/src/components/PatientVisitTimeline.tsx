import { useEffect, useRef, useState } from 'react';
import { CalendarDays, ClipboardList, Download, Eye, FileImage, History, Pill, WalletCards } from 'lucide-react';
import { loadPatientHistory, loadPatientJourneyPlans, errorMessage, type AbsenceRebookingCase, type Appointment, type ClinicalVisit, type PatientJourneyPlan } from '../lib/clinic-data';
import { dateKey, formatClinicDate, money } from '../lib/clinic-format';
import { tr, useLanguage } from '../lib/i18n';
import { getClinicFile, type ClinicStoredFile } from '../modules/clinic-file-store';
import { type PatientAccountEntry, type PrescriptionRecord } from '../modules/ClinicOperations';
import './care-workflow.css';
import './patient-journey.css';

type Kind = 'visits' | 'appointments' | 'files' | 'prescriptions' | 'plans' | 'payments';
type Event = { key: string; kind: Kind; date: string; title: string; details: string[];
  visit?: ClinicalVisit; appointment?: Appointment; file?: ClinicStoredFile };
type Props = {
  patientId: string; visits: ClinicalVisit[]; appointments: Appointment[]; absenceCases: AbsenceRebookingCase[];
  documents?: ClinicStoredFile[]; prescriptions?: PrescriptionRecord[]; accountEntries?: PatientAccountEntry[];
  query: string; onScheduleFollowUp: (visit: ClinicalVisit) => void;
};

export default function PatientVisitTimeline({ patientId, visits, appointments, absenceCases, documents = [], prescriptions = [], accountEntries = [], query, onScheduleFollowUp }: Props) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [filter, setFilter] = useState<'all' | Kind>('all');
  const [history, setHistory] = useState<{ patientId: string; visits: ClinicalVisit[]; appointments: Appointment[] } | null>(null);
  const [plans, setPlans] = useState<{ patientId: string; items: PatientJourneyPlan[] } | null>(null);
  const [failure, setFailure] = useState('');
  const [preview, setPreview] = useState<{ url: string; file: ClinicStoredFile } | null>(null);
  const previewDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!preview) return;
    previewDialog.current?.showModal();
    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);
  const historyRevision = [
    ...visits.filter((v) => v.patientId === patientId).map((v) => [v.id, v.outcome, v.nextAppointmentId, v.nextStep].join(':')),
    ...appointments.filter((a) => a.patientId === patientId).map((a) => [a.id, a.date, a.time, a.status].join(':')),
  ].join('|');
  useEffect(() => {
    let active = true;
    setFailure('');
    loadPatientHistory(patientId).then((result) => { if (active) setHistory({ patientId, ...result }); })
      .catch((error) => { if (active) setFailure(errorMessage(error)); });
    loadPatientJourneyPlans(patientId).then((items) => { if (active) setPlans({ patientId, items }); })
      .catch((error) => { if (active) setFailure(errorMessage(error)); });
    return () => { active = false; };
  }, [patientId, historyRevision]);
  const patientVisits = (history?.patientId === patientId ? history.visits : visits).filter((v) => v.patientId === patientId);
  const patientAppointments = (history?.patientId === patientId ? history.appointments : appointments).filter((a) => a.patientId === patientId);
  const linked = new Set(patientVisits.map((v) => v.appointmentId).filter(Boolean));
  const labels: Record<Kind, string> = {
    visits: t('Clinical visit', 'زيارة طبية'), appointments: t('Appointment', 'موعد'),
    files: t('Images and files', 'الأشعة والملفات'), prescriptions: t('Prescription', 'روشتة'),
    plans: t('Treatment plan', 'خطة علاج'), payments: t('Account activity', 'حركة الحساب'),
  };
  const icons = { visits: ClipboardList, appointments: CalendarDays, files: FileImage, prescriptions: Pill, plans: ClipboardList, payments: WalletCards };
  const events: Event[] = [
    ...patientVisits.map((v): Event => ({ key: 'v-' + v.id, kind: 'visits', date: v.date.slice(0, 10), title: v.diagnosis || v.chiefComplaint || labels.visits,
      details: [v.chiefComplaint, v.examination, v.treatmentPerformed, v.nextStep, tr(v.outcome)].filter(Boolean) as string[], visit: v,
      appointment: patientAppointments.find((a) => a.id === v.appointmentId) })),
    ...patientAppointments.filter((a) => !linked.has(a.id)).map((a): Event => ({ key: 'a-' + a.id, kind: 'appointments', date: a.date ?? a.queueDate ?? '',
      title: a.treatment, details: [a.time, String(tr(a.status))], appointment: a })),
    ...documents.filter((d) => d.patientId === patientId).map((d): Event => ({ key: d.id, kind: 'files', date: d.uploadedAt.slice(0, 10), title: d.title,
      details: [String(tr(d.category)), d.fileName, d.notes].filter(Boolean), file: d })),
    ...prescriptions.filter((r) => r.patientId === patientId).map((r): Event => ({ key: r.id, kind: 'prescriptions', date: r.issueDate,
      title: r.diagnosis || labels.prescriptions, details: [String(tr(r.status)), ...r.medications.map((m) => [m.name, m.dose, m.frequency, m.duration].filter(Boolean).join(' · ')), r.generalInstructions].filter(Boolean) })),
    ...(plans?.patientId === patientId ? plans.items : []).map((p): Event => ({ key: p.id, kind: 'plans', date: p.date.slice(0, 10), title: p.id,
      details: [String(tr(p.status)), ...p.items.map((i) => [i.name, i.tooth].filter(Boolean).join(' · ')), `${money(p.paid)} / ${money(p.total)}`] })),
    ...accountEntries.filter((e) => e.patientId === patientId).map((e): Event => ({ key: e.id, kind: 'payments', date: e.date.slice(0, 10),
      title: e.description || String(tr(e.type)), details: [String(tr(e.type)), money(e.amount), e.method ? String(tr(e.method)) : '', e.receiptId ?? ''].filter(Boolean) })),
  ].filter((e) => e.date).sort((a, b) => b.date.localeCompare(a.date));
  const visible = events.filter((e) => (filter === 'all' || e.kind === filter) &&
    [e.title, ...e.details, e.date, labels[e.kind]].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const upcoming = patientAppointments.filter((a) => (a.date ?? '') >= dateKey() && ['Confirmed', 'Pending'].includes(a.status))
    .sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
  async function download(file: ClinicStoredFile) {
    try {
      const blob = await getClinicFile(file.id);
      if (!blob) throw new Error(t('File unavailable', 'الملف غير متاح'));
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url; link.download = file.fileName; link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (err) { setFailure(errorMessage(err)); }
  }
  async function openPreview(file: ClinicStoredFile) {
    try {
      const blob = await getClinicFile(file.id);
      if (!blob) throw new Error(t('File unavailable', 'الملف غير متاح'));
      setPreview({ url: URL.createObjectURL(blob), file });
    } catch (err) { setFailure(errorMessage(err)); }
  }
  return <section className="care-timeline patient-journey" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header className="care-timeline-head"><div><span className="care-kicker">{t('Patient record', 'ملف المريض')}</span>
      <h3><History size={19}/>{t('Patient journey', 'رحلة المريض')}</h3>
      <p>{t('Visits, files, prescriptions, plans, payments and appointments in one timeline.', 'الزيارات والأشعة والروشتات والخطط والمدفوعات والمواعيد في سجل واحد.')}</p></div></header>
    {upcoming.length > 0 && <div className="journey-upcoming"><CalendarDays size={18}/><div><strong>{t('Next appointment', 'الموعد القادم')}</strong>
      <p>{formatClinicDate(upcoming[0].date!)} · {upcoming[0].time} · {upcoming[0].treatment}</p></div></div>}
    <div className="care-filters journey-filters" aria-label={t('Filter history', 'تصفية السجل')}>
      <button aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>{t('All', 'الكل')}</button>
      {(Object.keys(labels) as Kind[]).map((kind) => <button key={kind} aria-pressed={filter === kind} onClick={() => setFilter(kind)}>{labels[kind]}</button>)}
    </div>
    {failure && <p role="alert" className="care-error">{failure}</p>}
    {visible.length ? <div className="care-history-list">{visible.map((event) => {
      const Icon = icons[event.kind];
      const absence = event.appointment && absenceCases.find((a) => a.appointmentId === event.appointment?.id);
      return <article className="care-history-item" key={event.key}><div className="care-history-mark"><Icon size={17}/></div>
        <div className="care-history-body"><div className="care-history-meta"><strong>{formatClinicDate(event.date, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</strong>
          <span>{labels[event.kind]}</span>{event.appointment && <span>{tr(event.appointment.status)} · {event.appointment.time}</span>}</div>
          <h4>{event.title}</h4>
          {event.visit ? <dl className="care-notes">
            {[[t('Complaint', 'الشكوى'), event.visit.chiefComplaint], [t('Examination', 'الفحص'), event.visit.examination],
              [t('Treatment', 'العلاج'), event.visit.treatmentPerformed], [t('Next step', 'الخطوة القادمة'), event.visit.nextStep]].filter(([, value]) => value)
              .map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl> : <div className="journey-details">{event.details.map((detail, i) => <span key={i}>{detail}</span>)}</div>}
          {event.visit && <><p className="care-muted">{tr(event.visit.outcome)}</p>
            {event.visit.nextAppointmentDate ? <p className="care-notice"><CalendarDays size={15}/> {t('Next session', 'الجلسة القادمة')} · {formatClinicDate(event.visit.nextAppointmentDate)} · {event.visit.nextAppointmentTime}</p> :
              event.visit.outcome === 'Continue treatment' && <button className="care-button" onClick={() => onScheduleFollowUp(event.visit!)}><CalendarDays size={15}/>{t('Book next session', 'حجز الجلسة القادمة')}</button>}</>}
          {event.file && <div className="journey-file-actions">
            {(event.file.mimeType.startsWith('image/') || event.file.mimeType === 'application/pdf') && <button className="care-button" onClick={() => void openPreview(event.file!)}><Eye size={15}/>{t('Preview', 'معاينة')}</button>}
            <button className="care-button" onClick={() => void download(event.file!)}><Download size={15}/>{t('Download file', 'تنزيل الملف')}</button></div>}
          {absence && <p className="care-notice">{t('Doctor absence', 'غياب الطبيب')} · {tr(absence.contactStatus)}</p>}
        </div></article>;
    })}</div> : <p className="care-muted">{t('No matching history yet.', 'لا توجد سجلات مطابقة حتى الآن.')}</p>}
    {preview && <dialog ref={previewDialog} className="journey-preview" onClose={() => setPreview(null)}>
      <header><strong>{preview.file.title}</strong><button className="care-button" onClick={() => previewDialog.current?.close()}>{t('Close', 'إغلاق')}</button></header>
      {preview.file.mimeType.startsWith('image/') ? <img src={preview.url} alt={preview.file.title}/> : <iframe src={preview.url} title={preview.file.title}/>}
    </dialog>}
  </section>;
}
