import { useEffect, useState, type FormEvent } from 'react';
import { ClipboardList, History, Plus, Save } from 'lucide-react';
import { loadPatientHistory, savePatientTreatmentVisit, errorMessage, type Appointment, type ClinicalVisit, type Patient } from '../lib/clinic-data';
import { dateKey, formatClinicDate } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import './care-workflow.css';

type Props = {
  patients: Patient[];
  initialPatientId: string;
  onPatientChange: (id: string) => void;
  onSaved: () => Promise<void>;
  onOpenPatient: (id: string) => void;
};

export default function PatientTreatmentNotes({ patients, initialPatientId, onPatientChange, onSaved, onOpenPatient }: Props) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [patientId, setPatientId] = useState(initialPatientId || patients[0]?.id || '');
  const [visits, setVisits] = useState<ClinicalVisit[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [visitCode, setVisitCode] = useState('');
  const [appointmentCode, setAppointmentCode] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [performed, setPerformed] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  function selectVisit(visit?: ClinicalVisit) {
    setVisitCode(visit?.id ?? '');
    setAppointmentCode(visit?.appointmentId ?? '');
    setDiagnosis(visit?.diagnosis ?? '');
    setPerformed(visit?.treatmentPerformed ?? '');
    setNextStep(visit?.nextStep ?? '');
    setError('');
    setMessage('');
  }
  useEffect(() => {
    if (!patientId) return;
    let active = true;
    setLoading(true); setError(''); setVisits([]); setAppointments([]);
    selectVisit();
    loadPatientHistory(patientId).then((history) => {
      if (!active) return;
      setVisits(history.visits); setAppointments(history.appointments);
      selectVisit(history.visits.find((v) => v.recordStatus === 'open'));
    }).catch((err) => { if (active) setError(errorMessage(err)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [patientId, revision]);

  const selected = visits.find((v) => v.id === visitCode);
  const readOnly = selected?.recordStatus === 'closed';
  const linkedAppointments = new Set(visits.map((v) => v.appointmentId).filter(Boolean));
  const availableAppointments = appointments.filter((a) => a.date && a.date <= dateKey() && !linkedAppointments.has(a.id) && !['Cancelled', 'Rescheduled', 'Needs reschedule'].includes(a.status));

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!patientId || saving || readOnly) return;
    setSaving(true); setError(''); setMessage('');
    try {
      const code = await savePatientTreatmentVisit({ patientId, visitCode: visitCode || undefined, appointmentCode: appointmentCode || undefined, diagnosis, treatmentPerformed: performed, nextStep });
      setVisitCode(code);
      try {
        const history = await loadPatientHistory(patientId);
        setVisits(history.visits); setAppointments(history.appointments);
        selectVisit(history.visits.find((v) => v.id === code));
      } catch {
        setVisitCode(code);
      }
      setMessage(t('Visit saved to the patient file.', 'تم حفظ الزيارة في ملف المريض.'));
      await onSaved().catch(() => undefined);
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  }

  return <section className="care-timeline treatment-notes" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header className="care-timeline-head"><div><span className="care-kicker">{t('Doctor documentation', 'تسجيل الطبيب')}</span>
      <h3><ClipboardList size={19}/> {t('Treatment notes by visit', 'خطة العلاج لكل زيارة')}</h3>
      <p>{t('Record the condition, treatment performed and next step in the patient file.', 'سجّل حالة المريض وما تم عمله والخطوة القادمة في ملف المريض.')}</p></div></header>
    {!patients.length ? <p>{t('Register a patient first.', 'سجّل مريضًا أولًا.')}</p> : <>
      <div className="treatment-notes-selects">
        <label>{t('Patient', 'المريض')}<select aria-label={t('Patient', 'المريض')} value={patientId} disabled={saving} onChange={(e) => { setPatientId(e.target.value); onPatientChange(e.target.value); }}>
          {patients.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.id}</option>)}</select></label>
        <label>{t('Visit record', 'سجل الزيارة')}<select aria-label={t('Visit record', 'سجل الزيارة')} value={visitCode} disabled={loading || saving} onChange={(e) => selectVisit(visits.find((v) => v.id === e.target.value))}>
          <option value="">{t('New visit', 'زيارة جديدة')}</option>
          {visits.map((v) => <option key={v.id} value={v.id}>{formatClinicDate(v.date.slice(0, 10))} · {v.id} · {v.recordStatus === 'closed' ? t('Closed', 'مغلقة') : t('Open', 'مفتوحة')}</option>)}</select></label>
      </div>
      {loading ? <p role="status">{t('Loading patient visits…', 'جاري تحميل زيارات المريض…')}</p> : <form onSubmit={save}>
        {!visitCode && <label className="treatment-notes-field">{t('Link to appointment (optional)', 'ربط بموعد (اختياري)')}
          <select value={appointmentCode} onChange={(e) => setAppointmentCode(e.target.value)} disabled={saving}>
            <option value="">{t('Unlinked visit', 'زيارة بدون موعد مرتبط')}</option>
            {availableAppointments.map((a) => <option key={a.id} value={a.id}>{a.date ? formatClinicDate(a.date) : ''} · {a.time} · {a.id}</option>)}
          </select></label>}
        <div className="treatment-notes-fields">
          <label>{t('Patient condition / diagnosis', 'حالة المريض / التشخيص')}<textarea required rows={3} value={diagnosis} readOnly={readOnly} disabled={saving} onChange={(e) => setDiagnosis(e.target.value)} placeholder={t('Describe the clinical condition', 'اكتب وصف الحالة')}/></label>
          <label>{t('Treatment performed this visit', 'ما تم عمله في الزيارة')}<textarea required rows={3} value={performed} readOnly={readOnly} disabled={saving} onChange={(e) => setPerformed(e.target.value)} placeholder={t('Record the procedures performed', 'اكتب الإجراءات التي تمت')}/></label>
          <label>{t('Next step / planned treatment', 'الخطوة القادمة / العلاج المخطط')}<textarea required rows={3} value={nextStep} readOnly={readOnly} disabled={saving} onChange={(e) => setNextStep(e.target.value)} placeholder={t('Describe the next session or note that none is needed', 'اكتب ما سيُعمل في الجلسة القادمة أو أنه لا توجد جلسة أخرى')}/></label>
        </div>
        <div className="care-controls">
          {!readOnly && <button className="care-button care-primary" type="submit" disabled={saving}><Save size={16}/>{saving ? t('Saving…', 'جاري الحفظ…') : t('Save visit to patient file', 'حفظ الزيارة في ملف المريض')}</button>}
          {visitCode && <button className="care-button" type="button" disabled={saving} onClick={() => selectVisit()}><Plus size={16}/>{t('New visit', 'زيارة جديدة')}</button>}
          <button className="care-button" type="button" onClick={() => onOpenPatient(patientId)}><History size={16}/>{t('Open patient history', 'فتح سجل المريض')}</button>
        </div>
      </form>}
      {error && <p role="alert" className="care-error">{error}</p>}
      {message && <p role="status" className="care-notice">{message}</p>}
    </>}
  </section>;
}

