import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, ClipboardList, Phone, RefreshCw, UserRound } from 'lucide-react';
import { listStalledCases, type StalledCase } from '../lib/dentalpro-api';
import { errorMessage } from '../lib/clinic-data';
import { formatClinicDate, formatClinicDateTime } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import './patient-journey.css';

type Props = {
  onOpenPatient: (id: string) => void;
  onBook: (item: StalledCase) => void;
  onContact: (patientId: string, reached: boolean, channel: 'Phone' | 'WhatsApp') => Promise<void>;
};

export default function StalledCasesPanel({ onOpenPatient, onBook, onContact }: Props) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [rows, setRows] = useState<StalledCase[]>([]);
  const [filter, setFilter] = useState<'all' | StalledCase['kind']>('all');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [channel, setChannel] = useState<'Phone' | 'WhatsApp'>('Phone');
  const refresh = useCallback(async () => {
    try { setRows((await listStalledCases()).data); setError(''); }
    catch (err) { setError(errorMessage(err)); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, 15000);
    window.addEventListener('focus', refresh);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [refresh]);
  const labels = { followup: t('Follow-up due', 'جلسة تكميلية مستحقة'), missed: t('Missed appointment', 'موعد فائت'), plan: t('Inactive treatment plan', 'خطة علاج متوقفة') };
  async function contact(item: StalledCase, reached: boolean) {
    setBusy(item.patient_code); setError('');
    try { await onContact(item.patient_code, reached, channel); await refresh(); }
    catch (err) { setError(errorMessage(err)); }
    finally { setBusy(''); }
  }
  const visible = rows.filter((row) => filter === 'all' || row.kind === filter);
  return <section className="stalled-panel" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header><div><span className="journey-kicker"><ClipboardList size={16}/>{t('Continuity of care', 'استمرارية العلاج')}</span>
      <h2>{t('Cases needing follow-up', 'متابعة الحالات المتوقفة')}</h2>
      <p>{t('Review due follow-ups, missed visits and plans without activity for 7 days. Patients with a future booking are excluded.', 'راجع الجلسات المستحقة والمواعيد الفائتة والخطط التي لم تتحدث منذ 7 أيام. تُستبعد الحالات التي لديها موعد قادم.')}</p></div>
      <button className="secondary-button" onClick={() => void refresh()}><RefreshCw size={16}/>{t('Refresh', 'تحديث')}</button></header>
    <div className="journey-filters">{(['all', 'followup', 'missed', 'plan'] as const).map((key) =>
      <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{key === 'all' ? t('All', 'الكل') : labels[key]} · {key === 'all' ? rows.length : rows.filter((r) => r.kind === key).length}</button>)}</div>
    {error && <p className="care-error" role="alert">{error}</p>}
    {loading ? <p role="status">{t('Loading…', 'جاري التحميل…')}</p> : visible.length ? <div className="stalled-list">{visible.map((item) => <article key={item.patient_code}>
      <div className="stalled-heading"><span className="journey-kicker">{labels[item.kind]}</span><strong>{item.patient_name}</strong>
        <small>{item.patient_code} · {formatClinicDate(item.due_date)} · {item.reason}</small></div>
      {item.attempts > 0 && <p className="stalled-contact-note">{t('Contact attempts', 'محاولات التواصل')} · {item.attempts} · {item.contact_outcome === 'reached' ? t('Reached', 'تم التواصل') : t('No answer', 'لا يوجد رد')} · {formatClinicDateTime(item.last_attempt)}</p>}
      <div className="stalled-actions">
        {item.phone && <a className="secondary-button" href={`tel:${item.phone}`}><Phone size={15}/>{t('Call', 'اتصال')} · {item.phone}</a>}
        <button className="secondary-button" onClick={() => onOpenPatient(item.patient_code)}><UserRound size={15}/>{t('Patient file', 'ملف المريض')}</button>
        <button className="primary-button" onClick={() => onBook(item)}><CalendarDays size={15}/>{t('Book appointment', 'حجز موعد')}</button>
      </div>
      <div className="stalled-actions stalled-record"><label>{t('Contact channel', 'وسيلة التواصل')} <select value={channel} onChange={(e) => setChannel(e.target.value as 'Phone' | 'WhatsApp')}>
        <option value="Phone">{t('Phone', 'هاتف')}</option><option value="WhatsApp">WhatsApp</option></select></label>
        <button className="secondary-button" disabled={Boolean(busy)} onClick={() => void contact(item, true)}>{t('Record reached', 'تسجيل تم التواصل')}</button>
        <button className="secondary-button" disabled={Boolean(busy)} onClick={() => void contact(item, false)}>{t('Record no answer', 'تسجيل لا يوجد رد')}</button></div>
    </article>)}</div> : <p className="journey-empty">{t('No cases need follow-up in this view.', 'لا توجد حالات تحتاج متابعة في هذا العرض.')}</p>}
  </section>;
}
