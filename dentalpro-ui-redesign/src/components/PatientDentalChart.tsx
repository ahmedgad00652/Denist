import { useEffect, useState } from 'react';
import { History, Save, Smile, Sparkles } from 'lucide-react';
import { loadPatientChartHistory, savePatientChart, errorMessage, type Patient } from '../lib/clinic-data';
import { type ChartVersion } from '../lib/dentalpro-api';
import { formatClinicDateTime } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import './patient-dental-chart.css';

const numbers = [18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28,48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38];
const conditions = ['Unrecorded', 'Healthy', 'Caries', 'Filled', 'Crown', 'Missing'] as const;
type Condition = typeof conditions[number];
type Tooth = { number: number; condition: Condition; surface: string; note: string };
function emptyChart(): Tooth[] { return numbers.map((number) => ({ number, condition: 'Unrecorded', surface: '', note: '' })); }
function readChart(version?: ChartVersion): Tooth[] {
  const raw = version?.chart_data.teeth;
  if (!Array.isArray(raw)) return emptyChart();
  return emptyChart().map((tooth) => {
    const item = raw.find((entry: unknown) => typeof entry === 'object' && entry !== null && (entry as Tooth).number === tooth.number) as Partial<Tooth> | undefined;
    return item ? { ...tooth, condition: conditions.includes(item.condition as Condition) ? item.condition! : 'Unrecorded',
      surface: typeof item.surface === 'string' ? item.surface : '', note: typeof item.note === 'string' ? item.note : '' } : tooth;
  });
}

export default function PatientDentalChart({ patients, patientId, onPatientChange, draftGuard }: {
  patients: Patient[]; patientId: string; onPatientChange: (id: string) => void; draftGuard: { current: (() => boolean) | null };
}) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const labels: Record<Condition, string> = { Unrecorded: t('Unrecorded', 'غير مسجل'), Healthy: t('Healthy', 'سليم'),
    Caries: t('Caries', 'تسوس'), Filled: t('Filled', 'محشو'), Crown: t('Crown', 'تاج'), Missing: t('Missing', 'مفقود') };
  const [teeth, setTeeth] = useState<Tooth[]>(emptyChart);
  const [versions, setVersions] = useState<ChartVersion[]>([]);
  const [version, setVersion] = useState(0);
  const [selected, setSelected] = useState(11);
  const [dirty, setDirty] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [atlas, setAtlas] = useState(false);
  const confirmDiscard = () => !dirty || window.confirm(t('Discard unsaved chart changes?', 'تجاهل تعديلات رسم الأسنان غير المحفوظة؟'));
  useEffect(() => {
    draftGuard.current = dirty ? confirmDiscard : null;
    return () => { draftGuard.current = null; };
  }, [dirty, draftGuard, lang]);
  useEffect(() => {
    let active = true;
    setLoading(true); setError(''); setMessage(''); setDirty(false); setVersion(0); setVersions([]); setTeeth(emptyChart());
    if (!patientId) { setLoading(false); return; }
    loadPatientChartHistory(patientId).then((rows) => {
      if (!active) return;
      setVersions(rows); setVersion(rows[0]?.chart_version ?? 0); setTeeth(readChart(rows[0]));
    }).catch((err) => { if (active) setError(errorMessage(err)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [patientId]);
  const current = versions[0]?.chart_version ?? 0;
  const historical = version !== current;
  const tooth = teeth.find((item) => item.number === selected)!;
  function update(patch: Partial<Tooth>) {
    if (historical) return;
    setTeeth((rows) => rows.map((item) => item.number === selected ? { ...item, ...patch } : item));
    setDirty(true); setMessage('');
  }
  async function save() {
    if (!patientId || !dirty || historical || saving) return;
    setSaving(true); setError('');
    try {
      await savePatientChart(patientId, { teeth });
      setDirty(false); setMessage(t('Chart saved.', 'تم حفظ رسم الأسنان.'));
      const rows = await loadPatientChartHistory(patientId);
      setVersions(rows); setVersion(rows[0]?.chart_version ?? 0); setTeeth(readChart(rows[0]));
    } catch (err) { setError(errorMessage(err)); }
    finally { setSaving(false); }
  }
  function changeVersion(next: number) {
    if (!confirmDiscard()) return;
    setDirty(false); setVersion(next); setTeeth(readChart(versions.find((v) => v.chart_version === next))); setMessage('');
  }
  return <section className="patient-dental-chart" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header><div><span className="journey-kicker"><Smile size={16}/>{t('Patient chart', 'رسم أسنان المريض')}</span>
      <h2>{t('Dental chart', 'رسم الأسنان')}</h2><p>{t('Record each tooth for the selected patient.', 'سجل حالة كل سن للمريض المحدد.')}</p></div>
      <button className="secondary-button" onClick={() => setAtlas(!atlas)} aria-expanded={atlas}><Sparkles size={16}/>{t('Reference atlas', 'الأطلس المرجعي')}</button></header>
    <div className="chart-patient-controls"><label>{t('Patient', 'المريض')}<select value={patientId} disabled={saving} onChange={(e) => { if (confirmDiscard()) onPatientChange(e.target.value); }}>
      {patients.map((p) => <option value={p.id} key={p.id}>{p.name} · {p.id}</option>)}</select></label>
      <label><History size={15}/>{t('Chart version', 'نسخة الرسم')}<select value={version} disabled={loading || saving} onChange={(e) => changeVersion(Number(e.target.value))}>
        {versions.length ? versions.map((v) => <option key={v.chart_version} value={v.chart_version}>#{v.chart_version} · {formatClinicDateTime(v.created_at)}</option>) : <option value={0}>{t('No saved version', 'لا توجد نسخة محفوظة')}</option>}</select></label></div>
    {atlas && <iframe className="chart-reference-atlas" src="/atlas/index.html?embed=1" title={t('Reference dental atlas', 'أطلس الأسنان المرجعي')}/>}
    {loading ? <p role="status">{t('Loading chart…', 'جاري تحميل الرسم…')}</p> : patientId && <>
      {historical && <p className="chart-version-note">{t('Viewing a previous version.', 'أنت تعرض نسخة سابقة.')}</p>}
      <div className="chart-tooth-grid" dir="ltr">{[teeth.slice(0,16), teeth.slice(16)].map((row, i) => <div className="chart-tooth-row" key={i}>
        {row.map((item) => <button key={item.number} className={`chart-tooth tooth-${item.condition.toLowerCase()} ${selected === item.number ? 'active' : ''}`}
          aria-label={`${item.number} · ${labels[item.condition]}`} aria-pressed={selected === item.number} onClick={() => setSelected(item.number)}>{item.number}</button>)}
      </div>)}</div>
      <div className="chart-edit-fields"><strong>{t('Selected tooth', 'السن المحدد')} #{selected}</strong>
        <label>{t('Condition', 'الحالة')}<select aria-label={t('Condition', 'الحالة')} value={tooth.condition} disabled={historical || saving} onChange={(e) => update({ condition: e.target.value as Condition })}>
          {conditions.map((c) => <option key={c} value={c}>{labels[c]}</option>)}</select></label>
        <label>{t('Surface', 'السطح')}<select value={tooth.surface} disabled={historical || saving} onChange={(e) => update({ surface: e.target.value })}>
          {['', 'Occlusal', 'Mesial', 'Distal', 'Buccal', 'Lingual'].map((s) => <option key={s} value={s}>{s ? String(s) : t('Not specified', 'غير محدد')}</option>)}</select></label>
        <label>{t('Clinical note', 'ملاحظة إكلينيكية')}<textarea value={tooth.note} disabled={historical || saving} onChange={(e) => update({ note: e.target.value })}/></label>
      </div>
      <button className="primary-button" disabled={!dirty || historical || saving} onClick={() => void save()}><Save size={16}/>{saving ? t('Saving…', 'جاري الحفظ…') : t('Save chart', 'حفظ الرسم')}</button>
    </>}
    {error && <p role="alert">{error}</p>}{message && <p role="status">{message}</p>}
  </section>;
}
