import { useEffect, useMemo, useState } from 'react';
import { Clock3, Search, Syringe } from 'lucide-react';
import { cairoToUtcIso, errorMessage, type Appointment, type ConsultationCharge, type ReceptionPlan } from '../lib/clinic-data';
import { clinicQueueStage } from '../lib/clinic-queue';
import { CLINIC_TIME_ZONE, dateKey, formatClinicDateTime } from '../lib/clinic-format';
import { tr, useLanguage } from '../lib/i18n';
import './anesthesia-queue.css';

function cairoInputNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: CLINIC_TIME_ZONE, year: 'numeric', month: '2-digit',
    day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const get = (name: string) => parts.find((p) => p.type === name)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}

function inputToIso(value: string) {
  const [date, clock] = value.split('T');
  const [hour, minute] = (clock || '').split(':').map(Number);
  if (!date || !Number.isFinite(hour) || !Number.isFinite(minute)) throw new Error('Invalid time.');
  return cairoToUtcIso(date, `${String(hour % 12 || 12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`);
}

export function AnesthesiaQueue({ appointments, plans = [], charges = [], onSelect, selectedId }: {
  appointments: Appointment[]; plans?: ReceptionPlan[]; charges?: ConsultationCharge[];
  onSelect?: (id: string) => void; selectedId?: string;
}) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [now, setNow] = useState(Date.now);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('all');
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 60000); return () => window.clearInterval(timer); }, []);
  const rows = useMemo(() => appointments.filter((a) => a.anesthesiaAt && dateKey(new Date(a.anesthesiaAt)) === dateKey()
    && !['Cancelled', 'Rescheduled', 'Needs reschedule'].includes(a.status))
    .filter((a) => {
      const needle = search.trim().toLocaleLowerCase(lang === 'ar' ? 'ar-EG' : 'en');
      const matchesSearch = !needle || `${a.patient} ${a.treatment} ${a.id}`.toLocaleLowerCase(lang === 'ar' ? 'ar-EG' : 'en').includes(needle);
      const stage = clinicQueueStage(a, plans, charges);
      const matchesStage = stageFilter === 'all' || stage === stageFilter;
      const elapsed = Math.max(0, now - Date.parse(a.anesthesiaAt!));
      const matchesTime = timeFilter === 'all' || (timeFilter === 'under30' ? elapsed < 30 * 60000 : elapsed >= 30 * 60000);
      return matchesSearch && matchesStage && matchesTime;
    }).sort((a, b) => Date.parse(b.anesthesiaAt!) - Date.parse(a.anesthesiaAt!)), [appointments, plans, charges, search, stageFilter, timeFilter, now, lang]);
  const count = appointments.filter((a) => a.anesthesiaAt && dateKey(new Date(a.anesthesiaAt)) === dateKey()
    && !['Cancelled', 'Rescheduled', 'Needs reschedule'].includes(a.status)).length;
  const elapsedLabel = (timestamp: string) => {
    const total = Math.max(0, Math.floor((now - Date.parse(timestamp)) / 60000));
    if (total < 60) return lang === 'ar' ? `${total} د` : `${total} min`;
    const hours = Math.floor(total / 60), minutes = total % 60;
    return lang === 'ar' ? `${hours} س ${minutes} د` : `${hours}h ${minutes}m`;
  };
  const stageLabel = (appointment: Appointment) => {
    const stage = clinicQueueStage(appointment, plans, charges);
    const labels: Record<string, [string, string]> = {
      expected: ['Expected', 'لم يصل'], waiting: ['Waiting', 'في الانتظار'], care: ['With doctor', 'عند الطبيب'],
      return: ['Returning to doctor', 'راجع للطبيب'], payment: ['Awaiting payment', 'في انتظار الدفع'], finished: ['Finished', 'انتهى'],
    };
    const pair = labels[stage];
    return pair ? t(pair[0], pair[1]) : tr(appointment.status);
  };
  const stageOptions = [
    ['all', t('All stages', 'كل الحالات')], ['waiting', t('Waiting', 'في الانتظار')], ['care', t('With doctor', 'عند الطبيب')],
    ['return', t('Returning to doctor', 'راجع للطبيب')], ['payment', t('Awaiting payment', 'في انتظار الدفع')], ['finished', t('Finished', 'انتهى')],
  ];
  return <section className="anesthesia-queue" dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-label={t('Patients with anesthesia today', 'مرضى البنج اليوم')}>
    <header><span className="anesthesia-icon"><Syringe size={19}/></span><div><h2>{t('Patients with anesthesia today', 'مرضى البنج اليوم')}</h2>
      <p>{t('Recorded administration times for today’s visits.', 'أوقات إعطاء البنج المسجلة لزيارات اليوم.')}</p></div><b aria-label={`${count} ${t('patients', 'مرضى')}`}>{count}</b></header>
    <div className="anesthesia-filters">
      <label className="anesthesia-search"><span>{t('Search patients', 'ابحث عن مريض')}</span><div><Search size={16} aria-hidden="true"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('Name, treatment or visit number', 'الاسم أو الإجراء أو رقم الزيارة')}/></div></label>
      <label><span>{t('Queue status', 'حالة الطابور')}</span><select value={stageFilter} onChange={(event) => setStageFilter(event.target.value)}>{stageOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
      <label><span>{t('Time since anesthesia', 'الوقت منذ البنج')}</span><select value={timeFilter} onChange={(event) => setTimeFilter(event.target.value)}>
        <option value="all">{t('Any time today', 'كل أوقات اليوم')}</option><option value="under30">{t('Under 30 minutes', 'أقل من ٣٠ دقيقة')}</option><option value="over30">{t('30 minutes or more', '٣٠ دقيقة فأكثر')}</option>
      </select></label>
    </div>
    <p className="anesthesia-results-count" role="status">{t('Showing', 'المعروض')} {rows.length} {t('of', 'من')} {count} {t('patients', 'مرضى')}</p>
    {rows.length ? <div className="anesthesia-table-wrap"><table className="anesthesia-table"><thead><tr>
      <th scope="col">{t('Patient', 'المريض')}</th><th scope="col">{t('Visit', 'الإجراء')}</th><th scope="col">{t('Current status', 'الحالة الحالية')}</th>
      <th scope="col">{t('Anesthesia time', 'وقت البنج')}</th><th scope="col">{t('Elapsed', 'منذ')}</th>
    </tr></thead><tbody>{rows.map((a) => <tr className={selectedId === a.id ? 'selected' : ''} key={a.id}>
      <td data-label={t('Patient', 'المريض')}>{onSelect ? <button className="anesthesia-patient-link" aria-pressed={selectedId === a.id} onClick={() => onSelect(a.id)}>{a.patient}</button> : <strong>{a.patient}</strong>}</td>
      <td data-label={t('Visit', 'الإجراء')}>{tr(a.treatment)} <small>{a.id}</small></td>
      <td data-label={t('Current status', 'الحالة الحالية')}><span className="anesthesia-stage-chip">{stageLabel(a)}</span></td>
      <td data-label={t('Anesthesia time', 'وقت البنج')}><span className="anesthesia-time"><Clock3 size={14}/><bdi>{formatClinicDateTime(a.anesthesiaAt!, { hour: '2-digit', minute: '2-digit' })}</bdi></span></td>
      <td data-label={t('Elapsed', 'منذ')}><strong>{elapsedLabel(a.anesthesiaAt!)}</strong></td>
    </tr>)}</tbody></table></div> : <p className="anesthesia-empty">{count ? t('No records match these filters. Adjust your search or filters.', 'لا توجد نتائج بهذه الفلاتر. غيّر البحث أو الفلاتر.') : t('No anesthesia times recorded today.', 'لم يُسجل وقت بنج اليوم.')}</p>}
  </section>;
}

export function AnesthesiaRecorder({ appointment, onRecord }: {
  appointment: Appointment; onRecord: (id: string, at: string) => Promise<void>;
}) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = ['Checked in', 'Waiting', 'In consultation', 'Plan sent', 'Payment pending', 'In treatment', 'Awaiting return'].includes(appointment.status);
  async function save() {
    setBusy(true); setError('');
    try { await onRecord(appointment.id, inputToIso(value)); setOpen(false); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  return <section className="anesthesia-recorder" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <div><strong><Syringe size={16}/> {t('Confirm anesthesia given', 'تأكيد إعطاء البنج')}</strong>
      <p>{appointment.anesthesiaAt ? formatClinicDateTime(appointment.anesthesiaAt, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) :
        t('Record when anesthesia is actually given.', 'سجّل الوقت الفعلي بعد إعطاء البنج للمريض.')}</p></div>
    {active && !open && <button className="care-button" onClick={() => { setValue(cairoInputNow()); setError(''); setOpen(true); }}>
      {appointment.anesthesiaAt ? t('Record additional anesthesia', 'تسجيل بنج إضافي') : t('Confirm anesthesia given', 'تسجيل إعطاء البنج')}</button>}
    {open && <div className="anesthesia-entry"><label>{t('Actual time · Cairo', 'الوقت الفعلي · القاهرة')}
      <input type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)}/></label>
      <button className="care-button care-primary" disabled={!value || busy} onClick={() => void save()}>{t('Save time', 'حفظ الوقت')}</button>
      <button className="care-button" disabled={busy} onClick={() => setOpen(false)}>{t('Cancel', 'إلغاء')}</button></div>}
    {error && <p role="alert" className="care-error">{error}</p>}
  </section>;
}
