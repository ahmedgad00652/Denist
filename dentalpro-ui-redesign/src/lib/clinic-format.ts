import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import { getLanguage } from './i18n';

/**
 * Shared formatting and date utilities for the single Egyptian clinic.
 * Uses the browser's built-in Intl APIs; no extra date/number dependency is required.
 */
export const CLINIC_TIME_ZONE = 'Africa/Cairo';
export function clinicLocale() { return getLanguage() === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB'; }
export const CLINIC_CURRENCY = 'EGP';

export function formatClinicNumber(value: number, fractionDigits = 0) {
  return new Intl.NumberFormat('en-EG', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(Number.isFinite(value) ? value : 0);
}

export function money(value: number) {
  return `${CLINIC_CURRENCY} ${formatClinicNumber(value, 2)}`;
}

export function roundMoney(value: number) {
  return Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
}

/** Returns the current calendar date in the clinic timezone as YYYY-MM-DD. */
export function dateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: CLINIC_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

/** Date-only arithmetic is done in UTC to avoid daylight-saving/local-device shifts. */
export function addDaysToDateKey(value: string, days: number) {
  // Date-only values are parsed at local noon to avoid midnight timezone rollbacks.
  return format(addDays(parseISO(`${value}T12:00:00`), days), 'yyyy-MM-dd');
}

export function formatClinicDateTime(
  value: string | Date,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium', timeStyle: 'short' },
) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(clinicLocale(), { ...options, timeZone: CLINIC_TIME_ZONE }).format(date);
}

/** Formats ISO date-only strings without allowing the viewer's timezone to shift the day. */
export function formatClinicDate(
  value: string,
  options: Intl.DateTimeFormatOptions = { weekday: 'short', day: '2-digit', month: 'short' },
) {
  return new Intl.DateTimeFormat(clinicLocale(), { ...options, timeZone: CLINIC_TIME_ZONE })
    .format(new Date(`${value}T00:00:00Z`));
}

export function isWithinNextDays(value: string, days: number) {
  const today = parseISO(`${dateKey()}T12:00:00`);
  const target = parseISO(`${value}T12:00:00`);
  const difference = differenceInCalendarDays(target, today);
  return difference >= 0 && difference <= days;
}

export function clinicYear(date = new Date()) {
  return Number(new Intl.DateTimeFormat('en', {
    timeZone: CLINIC_TIME_ZONE,
    year: 'numeric',
  }).format(date));
}
