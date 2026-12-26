import type { Appointment, ConsultationCharge, ReceptionPlan } from './clinic-data';

export type ClinicQueueStage = 'expected' | 'waiting' | 'care' | 'return' | 'payment' | 'finished';
export function clinicQueueStage(a: Appointment, plans: ReceptionPlan[], charges: ConsultationCharge[]): ClinicQueueStage | '' {
  // An anesthesia timestamp means the patient is in the chairside cycle and
  // should be routed back to the doctor after reception handles any payment.
  if (a.status === 'Awaiting return' || (Boolean(a.anesthesiaAt) && ['Plan sent', 'Payment pending', 'In treatment'].includes(a.status))) return 'return';
  if (['Confirmed', 'Pending'].includes(a.status)) return 'expected';
  if (['Checked in', 'Waiting'].includes(a.status)) return 'waiting';
  const ending = ['Plan sent', 'Payment pending', 'Completed', 'Follow-up needed'].includes(a.status);
  const due = plans.some((p) => p.appointmentId === a.id && p.paid < p.total) || charges.some((c) => c.appointmentId === a.id && c.paid < c.total);
  if (ending && (due || a.status === 'Payment pending')) return 'payment';
  if (['Completed', 'Follow-up needed'].includes(a.status)) return 'finished';
  if (['In consultation', 'Plan sent', 'Payment pending', 'In treatment'].includes(a.status)) return 'care';
  return '';
}
