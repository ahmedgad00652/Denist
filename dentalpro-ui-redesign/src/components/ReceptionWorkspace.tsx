import { useState, type ComponentProps } from 'react';
import { Activity, ArrowUpRight, CalendarClock, CalendarDays, ClipboardList, FlaskConical, PackageCheck, Phone, ShieldCheck, WalletCards, UserPlus } from 'lucide-react';
import { DailyDrawer, ReceptionFlow } from './ClinicFlow';
import ClinicAnalytics from './ClinicAnalytics';
import ReceptionDayTimeline from './ReceptionDayTimeline';
import ClinicLiveBoard from './ClinicLiveBoard';
import ReceptionTaskCenter from './ReceptionTaskCenter';
import ReceptionPlanInbox from './ReceptionPlanInbox';
import { AnesthesiaQueue } from './AnesthesiaQueue';
import { type Appointment, type Patient, type ReceptionPlan, type ConsultationCharge, type DoctorAbsence, type AbsenceRebookingCase, type ClinicalVisit } from '../lib/clinic-data';
import { type LabCase, type InventoryItem, type RecallTask, type SterilizationCycle } from '../modules/ClinicOperations';
import { type DrawerPreview } from '../lib/dentalpro-api';
import { money, dateKey, formatClinicDate } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import './reception-workspace.css';

type Props = {
  patients: Patient[]; appointments: Appointment[]; plans: ReceptionPlan[]; charges: ConsultationCharge[];
  drawer: DrawerPreview | null; absences: DoctorAbsence[]; absenceCases: AbsenceRebookingCase[];
  recalls: RecallTask[]; labCases: LabCase[]; inventory: InventoryItem[]; cycles: SterilizationCycle[];
  clinicalVisits: ClinicalVisit[]; onScheduleFollowUp: (visit: ClinicalVisit) => void;
  onRegister: () => void; onNavigate: (label: string) => void;
  onOpenSchedule: (date: string) => void; onOpenPatient: (id: string) => void;
  onOpenAccount: (id: string) => void;
  onOpenInventory: (tab: 'Inventory' | 'Sterilization') => void;
  onCheckIn: ComponentProps<typeof ReceptionFlow>['onCheckIn'];
  onCheckInAppointment: (id: string) => Promise<void>;
  onReturnToDoctor: (id: string) => Promise<void>;
  onCollect: ComponentProps<typeof ReceptionPlanInbox>['onCollect'];
  onCollectCharge: ComponentProps<typeof ReceptionFlow>['onCollectCharge'];
  onWithdraw: ComponentProps<typeof DailyDrawer>['onWithdraw'];
  focusedPlanId?: string;
};

export default function ReceptionWorkspace(props: Props) {
  const { patients, appointments, plans, charges, drawer, absenceCases, recalls, labCases, inventory, cycles, onRegister, onNavigate } = props;
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [openedPlan, setOpenedPlan] = useState('');
  const openPlan = (id: string) => {
    setOpenedPlan(id);
    document.getElementById('reception-plan-inbox')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  const today = appointments.filter((a) => a.date === dateKey() || a.queueDate === dateKey());
  const waiting = today.filter((a) => ['Checked in', 'Waiting'].includes(a.status)).length;
  const duePlans = plans.filter((p) => p.paid < p.total).length;
  const followUps = props.clinicalVisits.filter((visit) => visit.outcome === 'Continue treatment' && !visit.nextAppointmentId && !visit.nextAppointmentDate)
    .sort((a, b) => (a.recommendedStart ?? a.date).localeCompare(b.recommendedStart ?? b.date));
  const collected = drawer ? Number(drawer.cash_collected_net) + Number(drawer.instapay_total) + Number(drawer.card_total) + Number(drawer.other_total) : null;
  const lowStock = inventory.filter((i) => i.quantity <= i.minimumQuantity || (i.expiryDate && i.expiryDate <= dateKey())).length;
  const cycleIssues = cycles.filter((c) => c.result !== 'Passed').length;
  const operations = [
    { icon: FlaskConical, title: t('Lab cases', 'حالات المعمل'), detail: t('Open cases and deliveries', 'الحالات المفتوحة والتسليمات'), count: labCases.filter((c) => !['Delivered', 'Cancelled'].includes(c.status)).length, nav: 'Lab Cases' },
    { icon: PackageCheck, title: t('Inventory', 'المخزون'), detail: t('Low stock or expired items', 'الأصناف الناقصة أو المنتهية'), count: lowStock, nav: 'Inventory' },
    { icon: ShieldCheck, title: t('Sterilization', 'التعقيم'), detail: t('Cycles requiring review', 'الدورات التي تحتاج مراجعة'), count: cycleIssues, nav: 'Sterilization' },
    { icon: Phone, title: t('Patient follow-up', 'متابعة المرضى'), detail: t('Due recall tasks', 'مهام المتابعة المستحقة'), count: recalls.filter((r) => r.status === 'Due' && r.dueDate <= dateKey()).length, nav: 'Patient Recall' },
    { icon: CalendarDays, title: t('Doctor absence', 'غياب الطبيب'), detail: t('Patients needing action', 'مرضى يحتاجون متابعة'), count: absenceCases.filter((c) => c.contactStatus !== 'Contacted' || !c.replacementAppointmentId).length, nav: 'Doctor Availability' },
    { icon: ClipboardList, title: t('Daily closing', 'الإقفال اليومي'), detail: drawer?.already_closed ? t('Day closed', 'اليوم مقفل') : t('Review and close the day', 'مراجعة وإقفال اليوم'), count: null, nav: 'Daily Closing' },
  ];
  return <div className="reception-workspace" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <section className="reception-summary-grid" aria-label={t('Today’s reception summary', 'ملخص الاستقبال اليوم')}>
      {[
        { icon: CalendarDays, label: t('Appointments today', 'مواعيد اليوم'), value: String(today.length) },
        { icon: Activity, label: t('Waiting now', 'في الانتظار الآن'), value: String(waiting) },
        { icon: ClipboardList, label: t('Plans to collect', 'خطط بها مبالغ متبقية'), value: String(duePlans) },
        { icon: WalletCards, label: t('Collected today', 'محصل اليوم'), value: collected === null ? '—' : money(collected) },
      ].map(({ icon: Icon, label, value }) => <article className="reception-stat" key={label}><span className="reception-stat-icon"><Icon size={19}/></span><div><small>{label}</small><strong dir="auto">{value}</strong></div></article>)}
    </section>
    <div className="reception-shortcuts">
      <button className="primary-button" onClick={onRegister}><UserPlus size={16}/>{t('Register patient', 'تسجيل مريض')}</button>
      <button className="secondary-button" onClick={() => onNavigate('Appointments')}><CalendarDays size={16}/>{t('Open appointments', 'فتح المواعيد')}</button>
      <button className="secondary-button" onClick={() => onNavigate('Waiting List')}><Phone size={16}/>{t('Waitlist requests', 'طلبات قائمة الانتظار')}</button>
      <button className="secondary-button" onClick={() => onNavigate('Daily Closing')}><ClipboardList size={16}/>{t('Daily financial report', 'التقرير المالي اليومي')}</button>
    </div>
    <section className="reception-followups" aria-label={t('Sessions to schedule', 'جلسات تحتاج حجز')}>
      <header><span className="reception-operation-icon"><CalendarClock size={20}/></span><div><h2>{t('Sessions to schedule', 'جلسات تحتاج حجز')}</h2>
        <p>{t('Requests from the doctor appear here when a visit needs another session.', 'تظهر هنا طلبات الدكتور عند احتياج المريض لجلسة تكميلية.')}</p></div><span className="reception-count has-items">{followUps.length}</span></header>
      {followUps.length ? <div className="reception-followup-list">{followUps.map((visit) => <article key={visit.id}>
        <div><strong>{visit.patientName}</strong><p>{visit.nextStep || t('Follow-up session', 'جلسة تكميلية')}</p>
          {visit.recommendedStart && <small>{t('From', 'ابتداءً من')} {formatClinicDate(visit.recommendedStart)}</small>}</div>
        <button className="secondary-button" onClick={() => props.onScheduleFollowUp(visit)}><CalendarClock size={16}/>{t('Choose a time', 'اختيار موعد')}</button>
      </article>)}</div> : <p className="reception-followup-empty">{t('No sessions awaiting scheduling.', 'لا توجد جلسات تنتظر الحجز حاليًا.')}</p>}
    </section>
    <ReceptionPlanInbox plans={plans} focusedId={openedPlan || props.focusedPlanId} onOpenPatient={props.onOpenPatient} onCollect={props.onCollect}/>
    <ClinicLiveBoard appointments={today} patients={patients} plans={plans} charges={charges} onOpenPlan={openPlan} onOpenAccount={props.onOpenAccount} onOpenPatient={props.onOpenPatient} onCheckInAppointment={props.onCheckInAppointment} onReturnToDoctor={props.onReturnToDoctor}/>
    <AnesthesiaQueue appointments={today} plans={plans} charges={charges}/>
    <ReceptionTaskCenter appointments={today} visits={props.clinicalVisits} plans={plans} charges={charges} absenceCases={absenceCases} recalls={recalls} labCases={labCases}
      onScheduleFollowUp={props.onScheduleFollowUp} onNavigate={onNavigate} onOpenPlan={openPlan} onCollectCharge={props.onCollectCharge}/>
    <ReceptionDayTimeline appointments={today} patients={patients} onRegister={onRegister} onCheckIn={props.onCheckIn} onCheckInAppointment={props.onCheckInAppointment} onOpenSchedule={props.onOpenSchedule} onOpenPatient={props.onOpenPatient}/>
    <div className="reception-work-grid">
      <ReceptionFlow patients={patients} appointments={today} plans={plans} charges={charges} onRegister={onRegister} onCheckIn={props.onCheckIn} onOpenPlan={openPlan} onCollectCharge={props.onCollectCharge}/>
      {drawer && <DailyDrawer drawer={drawer} onWithdraw={props.onWithdraw}/>}
    </div>
    <section className="reception-operations">
      <header><div><span className="reception-kicker">{t('Clinic operations', 'عمليات العيادة')}</span><h2>{t('Operations workspace', 'متابعة العمليات')}</h2>
        <p>{t('Open a worklist to review the items that need attention.', 'افتح كل سجل لمراجعة المهام التي تحتاج متابعة.')}</p></div></header>
      <div className="reception-operations-grid">{operations.map(({ icon: Icon, title, detail, count, nav }) =>
        <button className="reception-operation" key={title} onClick={() => nav === 'Inventory' || nav === 'Sterilization' ? props.onOpenInventory(nav) : onNavigate(nav)}>
          <span className="reception-operation-icon"><Icon size={19}/></span><span className="reception-operation-copy"><strong>{title}</strong><small>{detail}</small></span>
          {count !== null && <span className={'reception-count' + (count > 0 ? ' has-items' : '')}>{count}</span>}<ArrowUpRight size={16} className="reception-operation-arrow"/>
        </button>)}</div>
    </section>
    <section className="reception-analytics-section">
      <button className="secondary-button" aria-expanded={showAnalytics} onClick={() => setShowAnalytics((v) => !v)}>{showAnalytics ? t('Hide analytics', 'إخفاء التحليل') : t('View clinic analytics', 'عرض تحليل العيادة')}</button>
      {showAnalytics && <ClinicAnalytics role="reception"/>}
    </section>
  </div>;
}

