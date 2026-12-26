import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { CalendarClock, CheckCircle2, ChevronLeft, ChevronRight, Clock3, RefreshCw } from 'lucide-react';
import { getAppointmentAvailability, isApiError, listAppointments, type AppointmentRecord } from '../lib/dentalpro-api';
import { cairoToUtcIso, errorMessage, type DoctorAbsence } from '../lib/clinic-data';
import { addDaysToDateKey, dateKey, formatClinicDate } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import { CLINIC_OPEN_MINUTES, CLINIC_SLOT_MINUTES, CLINIC_TIME_SLOTS } from '../lib/clinic-schedule';
import './care-workflow.css';

type Slot = { date: string; time: string };
type SlotState = 'available' | 'booked' | 'absence' | 'past' | 'unavailable';
type Props = {
  patientName: string;
  reference: string;
  treatment: string;
  recommendation?: string;
  earliest: string;
  mode: 'follow-up' | 'absence' | 'conflict';
  absences: DoctorAbsence[];
  locked?: boolean;
  initialDay?: string;
  onCancel: () => void;
  onBook: (date: string, time: string) => Promise<void>;
};

function timeLabel(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return `${String(hour % 12 || 12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

function PatientDragCard({ children, enabled }: { children: ReactNode; enabled: boolean }) {
  const { attributes, listeners, setNodeRef } = useDraggable({ id: 'conflict-patient', disabled: !enabled });
  return <div ref={setNodeRef} className={'care-patient' + (enabled ? ' care-patient-draggable' : '')}
    {...(enabled ? attributes : {})} {...(enabled ? listeners : {})}>{children}</div>;
}

function AvailableTime({ slot, selected, disabled, conflict, onSelect, children }: {
  slot: Slot; selected: boolean; disabled: boolean; conflict: boolean; onSelect: () => void; children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `care:${slot.date}:${slot.time}`, disabled: !conflict || disabled, data: { slot } });
  return <button ref={setNodeRef} className={'care-slot-card available' + (selected ? ' selected' : '') + (isOver ? ' drop-target' : '')}
    aria-pressed={selected} disabled={disabled} onClick={onSelect}>{children}</button>;
}

// Compatibility with an older local server. The server still validates the booking.
function legacySlots(from: string, absences: DoctorAbsence[], data: AppointmentRecord[]): Slot[] {
  const blocked = data.filter((item) => !['cancelled', 'rescheduled', 'needs_reschedule', 'no_show'].includes(item.status));
  const slots: Slot[] = [];
  for (let day = 0; day < 7; day++) {
    const date = addDaysToDateKey(from, day);
    if (absences.some((absence) => date >= absence.startDate && date <= absence.endDate)) continue;
    for (let index = 0; index < CLINIC_TIME_SLOTS.length; index++) {
      const minutes = CLINIC_OPEN_MINUTES + index * CLINIC_SLOT_MINUTES;
      const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
      const start = Date.parse(cairoToUtcIso(date, timeLabel(time)));
      if (start <= Date.now() || blocked.some((item) => Date.parse(item.starts_at) < start + CLINIC_SLOT_MINUTES * 60000 && Date.parse(item.ends_at) > start)) continue;
      slots.push({ date, time });
    }
  }
  return slots;
}

export default function CareBookingPage({ patientName, reference, treatment, recommendation, earliest, mode, absences, locked = false, initialDay, onCancel, onBook }: Props) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const minimum = earliest > dateKey() ? earliest : dateKey();
  const firstDay = initialDay && initialDay > minimum ? initialDay : minimum;
  const compact = mode === 'conflict' || mode === 'follow-up';
  const [week, setWeek] = useState(firstDay);
  const [conflictDay, setConflictDay] = useState(firstDay);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [detailsUnavailable, setDetailsUnavailable] = useState(false);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [liveError, setLiveError] = useState(false);
  const [dragging, setDragging] = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const absencesRef = useRef(absences);
  absencesRef.current = absences;
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    let pending = false;
    const refresh = async (background = false) => {
      if (pending || (background && document.visibilityState !== 'visible')) return;
      pending = true;
      try {
        const [availability, records] = await Promise.allSettled([
          getAppointmentAvailability(week, 7),
          listAppointments({ from: cairoToUtcIso(week, '12:00 AM'), to: cairoToUtcIso(addDaysToDateKey(week, 7), '12:00 AM') }),
        ]);
        let result: Slot[];
        if (availability.status === 'fulfilled') result = availability.value.slots;
        else if (isApiError(availability.reason) && availability.reason.status === 404 && records.status === 'fulfilled') {
          result = legacySlots(week, absencesRef.current, records.value.data);
        } else throw availability.reason;
        if (active) {
          setSlots(result);
          setAppointments(records.status === 'fulfilled' ? records.value.data : []);
          setDetailsUnavailable(records.status !== 'fulfilled');
          setUpdatedAt(new Date());
          setLiveError(false);
          setSelected((current) => current && result.some((slot) => slot.date === current.date && slot.time === current.time) ? current : null);
        }
      } catch (err) {
        if (active) { setLiveError(true); if (!background) { setSlots([]); setAppointments([]); setError(errorMessage(err)); } }
      } finally { pending = false; if (active) setLoading(false); }
    };
    void refresh();
    const refreshLive = () => { void refresh(true); };
    const timer = window.setInterval(refreshLive, 10000);
    window.addEventListener('focus', refreshLive);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus', refreshLive); };
  }, [week, revision]);
  useEffect(() => { setSelected(null); setConflictDay(week); }, [week]);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const date = addDaysToDateKey(week, i);
    const available = new Set(slots.filter((slot) => slot.date === date).map((slot) => slot.time));
    const absent = absences.some((absence) => date >= absence.startDate && date <= absence.endDate);
    const times = CLINIC_TIME_SLOTS.map((label, index) => {
      const minutes = CLINIC_OPEN_MINUTES + index * CLINIC_SLOT_MINUTES;
      const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
      const start = Date.parse(cairoToUtcIso(date, label));
      const end = start + CLINIC_SLOT_MINUTES * 60000;
      const overlapping = appointments.filter((item) => Date.parse(item.starts_at) < end && Date.parse(item.ends_at) > start);
      const booked = overlapping.filter((item) => !['cancelled', 'rescheduled', 'needs_reschedule', 'no_show'].includes(item.status));
      const affected = overlapping.filter((item) => item.status === 'needs_reschedule');
      const state: SlotState = booked.length ? 'booked' : absent ? 'absence' : available.has(time) ? 'available' : start <= Date.now() ? 'past' : 'unavailable';
      const names = [...new Set((booked.length ? booked : affected).map((item) => item.patient_name).filter(Boolean))];
      return { date, time, state, names };
    });
    return { date, times };
  }), [week, slots, appointments, absences]);
  async function confirm() {
    if (!selected || saving || locked) return;
    setSaving(true);
    setError('');
    try { await onBook(selected.date, timeLabel(selected.time)); }
    catch (err) { setError(errorMessage(err)); setSaving(false); }
  }
  const stateLabel: Record<SlotState, string> = {
    available: t('Available', 'متاح'), booked: t('Booked', 'محجوز'),
    absence: t('Doctor absent', 'غياب الطبيب'), past: t('Past', 'وقت سابق'),
    unavailable: t('Unavailable', 'غير متاح'),
  };
  return <DndContext sensors={sensors} collisionDetection={pointerWithin}
    onDragStart={() => setDragging(true)} onDragCancel={() => setDragging(false)}
    onDragEnd={(event) => { setDragging(false); const slot = event.over?.data.current?.slot as Slot | undefined; if (slot && !locked && !saving) setSelected(slot); }}>
    <section className="care-page" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <header className="care-header">
      <div className="care-icon"><CalendarClock size={24}/></div>
      <div><p className="care-kicker">{t('Appointment scheduling', 'جدولة المواعيد')}</p>
        <h2>{mode === 'conflict' ? t('Choose an alternative time', 'اختيار موعد بديل') : mode === 'absence' ? t('Reschedule appointment', 'إعادة جدولة الموعد') : t('Book the next session', 'حجز الجلسة القادمة')}</h2>
        <p>{t('Choose an available day and time for the patient.', 'اختار اليوم والوقت المتاحين للمريض.')}</p></div>
      <button className="care-button" onClick={onCancel} disabled={saving || locked}>{t('Back', 'رجوع')}</button>
    </header>
    <PatientDragCard enabled={mode === 'conflict' && !saving && !locked}>
      <strong>{patientName}</strong><span>{reference} · {treatment}</span>
      {mode === 'conflict' && <span className="care-drag-hint">{t('Drag this patient to an available time, or select a time below.', 'اسحب بطاقة المريض لوقت متاح، أو اختار وقت من الجدول.')}</span>}
    </PatientDragCard>
    {recommendation && <aside className="care-recommendation"><strong>{t('Doctor’s note for reception', 'ملاحظة الدكتور للاستقبال')}</strong><p>{recommendation}</p></aside>}
    <div className="care-calendar">
      <div className="care-calendar-head"><div><h3>{t('Appointment timeline', 'الجدول الزمني للمواعيد')}</h3>
        <p>{formatClinicDate(week, { day: 'numeric', month: 'short' })} – {formatClinicDate(addDaysToDateKey(week, 6), { day: 'numeric', month: 'short', year: 'numeric' })}</p></div>
        <div className="care-controls">
          <button className="care-button" aria-label={t('Previous week', 'الأسبوع السابق')} disabled={week <= minimum || saving || locked} onClick={() => setWeek(addDaysToDateKey(week, -7) < minimum ? minimum : addDaysToDateKey(week, -7))}><ChevronLeft size={17}/></button>
          <button className="care-button" aria-label={t('Next week', 'الأسبوع التالي')} disabled={saving || locked} onClick={() => setWeek(addDaysToDateKey(week, 7))}><ChevronRight size={17}/></button>
          <button className="care-button" aria-label={t('Refresh availability', 'تحديث الأوقات المتاحة')} disabled={loading || saving || locked} onClick={() => setRevision((v) => v + 1)}><RefreshCw size={16}/></button>
        </div>
      </div>
      <p className="care-live-status" role="status"><i className={liveError ? 'offline' : ''}/>{liveError ? t('Live update unavailable. Retrying automatically.', 'التحديث المباشر غير متاح. تجري إعادة المحاولة تلقائيًا.') : updatedAt ? `${t('Live availability · Updated', 'متاح مباشر · آخر تحديث')} ${updatedAt.toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB', { hour: '2-digit', minute: '2-digit' })}` : t('Connecting…', 'جاري الاتصال…')}</p>
      <p className="care-muted">{t('Clinic hours 9 AM–midnight · Last session 11:30 PM', 'ساعات العيادة من ٩ صباحًا إلى ١٢ منتصف الليل · آخر جلسة ١١:٣٠ مساءً')}</p>
      {compact && <div className="care-day-tabs" aria-label={t('Choose day', 'اختيار اليوم')}>
        {Array.from({ length: 7 }, (_, i) => addDaysToDateKey(week, i)).map((date) =>
          <button type="button" key={date} className="care-button" aria-pressed={conflictDay === date} disabled={locked || saving}
            onClick={() => { setConflictDay(date); setSelected(null); }}>{formatClinicDate(date, { weekday: 'short', day: 'numeric', month: 'short' })}</button>)}
      </div>}
      <div className="care-legend" aria-label={t('Timeline legend', 'دليل ألوان المواعيد')}>
        {(Object.keys(stateLabel) as SlotState[]).map((state) => <span key={state} className={'care-key ' + state}><i/>{stateLabel[state]}</span>)}
      </div>
      {detailsUnavailable && <p className="care-notice" role="status">{t('Patient names could not be loaded. Availability is still shown.', 'تعذر تحميل أسماء المرضى. الأوقات المتاحة ما زالت ظاهرة.')}</p>}
      {loading ? <p role="status">{t('Loading available times…', 'جاري تحميل الأوقات المتاحة…')}</p> :
        <div className="care-days">{days.filter(({ date }) => !compact || date === conflictDay).map(({ date, times }) => <article className="care-day" key={date}>
          <div className="care-day-label"><strong>{formatClinicDate(date, { weekday: 'long' })}</strong><span>{formatClinicDate(date, { day: 'numeric', month: 'short' })}</span></div>
          <div>{compact && !times.some((slot) => slot.state === 'available') && <p className="care-muted" role="status">{t('No available times on this day. Choose another day.', 'لا توجد أوقات متاحة في هذا اليوم. اختار يومًا آخر.')}</p>}
          <div className="care-slots">{times.filter((slot) => !compact || !['past', 'unavailable'].includes(slot.state)).map((slot) => {
            const isSelected = selected?.date === date && selected.time === slot.time;
            const content = <><span className="care-slot-time"><Clock3 size={14} aria-hidden="true"/><bdi>{timeLabel(slot.time)}</bdi></span>
              <span className="care-slot-status">{stateLabel[slot.state]}</span>
              {slot.state !== 'available' && slot.names.length > 0 && <strong className="care-slot-name">{slot.names.join('، ')}</strong>}</>;
            return slot.state === 'available' ? <AvailableTime key={slot.time} slot={{ date, time: slot.time }} selected={isSelected}
              disabled={saving || locked} conflict={mode === 'conflict'} onSelect={() => setSelected({ date, time: slot.time })}>{content}</AvailableTime> :
              <div key={slot.time} className={'care-slot-card ' + slot.state}>{content}</div>;
          })}</div></div>
        </article>)}</div>}
    </div>
    {error && <p role="alert" className="care-error">{error}</p>}
    <footer className="care-confirm"><div><strong><CheckCircle2 size={17}/> {t('Appointment preview', 'معاينة الموعد')}</strong><p>{selected ? `${patientName} · ${formatClinicDate(selected.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${timeLabel(selected.time)}` : t('Select a time to preview and confirm.', 'اختار وقت لمعاينته وتأكيده.')}</p>{selected && <small>{treatment}</small>}</div>
      <button className="care-button care-primary" disabled={!selected || loading || saving || locked} onClick={() => void confirm()}>{saving || locked ? t('Saving…', 'جاري الحفظ…') : t('Confirm appointment', 'تأكيد الموعد')}</button></footer>
  </section>
  <DragOverlay>{dragging && mode === 'conflict' ? <div className="care-patient"><strong>{patientName}</strong></div> : null}</DragOverlay>
  </DndContext>;
}

