import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { ar } from 'date-fns/locale';
import { DayPicker, type Matcher } from '@daypicker/react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { dateKey } from '../lib/clinic-format';
import { tr, useLanguage } from '../lib/i18n';

type ClinicDatePickerProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  minDate?: string;
  maxDate?: string;
  compact?: boolean;
  disabled?: boolean;
};

export default function ClinicDatePicker({ value, onChange, label = 'اختر التاريخ', minDate, maxDate, compact = false, disabled = false }: ClinicDatePickerProps) {
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : undefined;
  const before = minDate ? parseISO(minDate) : undefined;
  const after = maxDate ? parseISO(maxDate) : undefined;
  const disabledDays: Matcher[] = [];
  if (before) disabledDays.push({ before });
  if (after) disabledDays.push({ after });

  return (
    <div className={`clinic-date-picker-root ${open ? 'is-open' : ''}`}>
      <button type="button" className={`clinic-date-trigger ${compact ? 'compact' : ''}`} disabled={disabled} aria-expanded={open} aria-label={`${label}: ${value || 'غير محدد'}`} onClick={() => setOpen((current) => !current)}>
        <CalendarDays size={15} />
        <span>{tr(value ? format(selected ?? new Date(), 'EEE, dd MMM yyyy', { locale: language === 'ar' ? ar : undefined }) : label)}</span>
        <ChevronDown size={14} />
      </button>
      {open && <>
        <button type="button" className="clinic-calendar-dismiss" aria-label={tr('إغلاق التقويم')} onClick={() => setOpen(false)} />
        <div className="clinic-calendar-popover">
          <DayPicker
            mode="single"
            locale={language === 'ar' ? ar : undefined}
            selected={selected}
            onSelect={(date) => {
              if (!date) return;
              onChange(format(date, 'yyyy-MM-dd'));
              setOpen(false);
            }}
            disabled={disabledDays.length ? disabledDays : undefined}
            weekStartsOn={6}
            showOutsideDays
            fixedWeeks
          />
          <div className="clinic-calendar-footer"><button type="button" onClick={() => { onChange(dateKey()); setOpen(false); }}>{tr('اليوم')}</button><button type="button" onClick={() => setOpen(false)}>{tr('إغلاق')}</button></div>
        </div>
      </>}
    </div>
  );
}
