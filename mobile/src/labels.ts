/** Arabic labels for clinic enums that come from the API in English. */

const APPOINTMENT_STATUS: Record<string, string> = {
  pending: 'في الانتظار',
  scheduled: 'مجدول',
  confirmed: 'مؤكد',
  checked_in: 'تم الوصول',
  waiting: 'في الانتظار',
  in_consultation: 'في الاستشارة',
  plan_sent: 'أُرسلت الخطة',
  payment_pending: 'بانتظار الدفع',
  in_treatment: 'قيد العلاج',
  follow_up_needed: 'يحتاج متابعة',
  completed: 'مكتمل',
  cancelled: 'ملغي',
  no_show: 'لم يحضر',
  rescheduled: 'أُعيدت جدولته',
  needs_reschedule: 'يحتاج إعادة جدولة',
};

const VISIT_TYPE: Record<string, string> = {
  consultation: 'استشارة',
  treatment: 'علاج',
  'follow-up': 'متابعة',
  follow_up: 'متابعة',
  followup: 'متابعة',
  emergency: 'طوارئ',
  hygiene: 'تنظيف',
};

const VISIT_STATUS: Record<string, string> = {
  open: 'مفتوحة',
  in_progress: 'قيد التنفيذ',
  completed: 'مكتملة',
  closed: 'مغلقة',
  cancelled: 'ملغاة',
};

const VISIT_OUTCOME: Record<string, string> = {
  in_progress: 'قيد التنفيذ',
  completed: 'مكتمل',
  resolved: 'تم الحل',
  improved: 'تحسّن',
  stable: 'مستقر',
  referred: 'محوّل',
  no_show: 'لم يحضر',
  cancelled: 'ملغي',
};

function lookup(map: Record<string, string>, value: string): string {
  const key = value.trim().toLowerCase();
  return map[key] ?? map[key.replace(/\s+/g, '_')] ?? map[key.replace(/_/g, '-')] ?? value.replace(/_/g, ' ');
}

export function statusLabel(value: string): string {
  return lookup(APPOINTMENT_STATUS, value);
}

export function visitTypeLabel(value: string): string {
  return lookup(VISIT_TYPE, value);
}

export function visitStatusLabel(value: string): string {
  return lookup(VISIT_STATUS, value);
}

export function outcomeLabel(value: string): string {
  return lookup(VISIT_OUTCOME, value);
}

export const PAYMENT_METHODS = ['cash', 'card', 'instapay'] as const;

export function methodLabel(value: string): string {
  if (value === 'cash') return 'نقدي';
  if (value === 'card') return 'بطاقة';
  if (value === 'instapay') return 'إنستاباي';
  return value;
}
