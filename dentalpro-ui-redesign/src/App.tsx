import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DndContext, DragOverlay, PointerSensor, TouchSensor, KeyboardSensor, useSensor, useSensors, closestCenter, useDraggable, useDroppable, type DragEndEvent } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import ClinicDatePicker from './components/ClinicDatePicker';
import CareBookingPage from './components/CareBookingPage';
import AppointmentConflictDialog from './components/AppointmentConflictDialog';
import { AnesthesiaQueue, AnesthesiaRecorder } from './components/AnesthesiaQueue';
import PatientVisitTimeline from './components/PatientVisitTimeline';
import StalledCasesPanel from './components/StalledCasesPanel';
import ClinicNotifications, { type ClinicNotice } from './components/ClinicNotifications';
import PatientDentalChart from './components/PatientDentalChart';
import PatientTreatmentNotes from './components/PatientTreatmentNotes';
import { PatientAccountPanel, PatientFilesPanel, PatientRecallPanel, PrescriptionsPanel, LabManagementPanel, InventorySterilizationPanel, ClinicInsightsPanel, type PatientAccountEntry, type PrescriptionRecord, type RecallTask, type LabCase, type InventoryItem, type InventoryMovement, type SterilizationCycle } from './modules/ClinicOperations';
import type { ClinicStoredFile } from './modules/clinic-file-store';
import './clinic-extensions.css';
import LoginPage, { type LoginResult } from './LoginPage';
import { getMe as getMeApi, getSettings as getSettingsApi, logout as logoutApi, updateSettings as updateSettingsApi } from './lib/dentalpro-api';
import { disconnectDentalProRealtime, OWNER_CHANNELS, STAFF_CHANNELS, subscribeToClinicChannels } from './lib/dentalpro-realtime';
import {
  EMPTY_SNAPSHOT, errorMessage, loadAll as loadClinicSnapshot, setClinicRole,
  checkInPatient, collectReceptionPlan, collectConsultation, sendPatientTreatmentOptions, loadLiveFlow, loadCareCoordination, recordWithdrawal,
  addAccountCharge, addAccountPayment, addAccountRefund, addFinanceEntry as addFinanceEntryApi, addWaitlistEntry,
  approvePrescriptionFor, bookFollowUpFor, bookFollowUpRequest, bookWaitlistEntry, cancelAppointmentByCode, closeBusinessDay as closeBusinessDayApi,
  createAbsenceFor, createAppointmentFor, createInventoryItemFor, createLabCaseFor, createPatient as createPatientApi,
  createPrescriptionFor, createRecallTask as createRecallTaskApi, createSterilizationCycleFor, editAppointment,
  finishVisit as finishVisitApi, logContact, markAbsenceCaseContact, moveAppointmentTo, resolveAppointmentConflict, recordInventoryMovement,
  recordPlanPayment, removePatientDocument as removePatientDocumentApi, removeWaitlistEntry, rescheduleAbsenceCaseTo,
  saveVisitNotes, recordAnesthesia, setAppointmentStatus as setAppointmentStatusApi, updateLabCaseStatus, updatePlanFields,
  updateRecallTaskStatus as updateRecallTaskStatusApi, updateSterilizationCycleFor, uploadPatientDocument as uploadPatientDocumentApi,
  type AbsenceRebookingCase, type Appointment, type AppointmentStatus, type ClinicSnapshot, type ClinicalVisit, type ContactLog,
  type DailyClosing, type DoctorAbsence, type FinanceEntry, type Patient, type PlanPayment, type TreatmentPlan, type WaitlistRequest, type ReceptionPlan, type ConsultationCharge, type TreatmentOption,
} from './lib/clinic-data';
import ServerConnectionBadge from './components/ServerConnectionBadge';
import { ToastContainer } from './components/DpToast';
import { DailyDrawer, TreatmentOptionsEditor } from './components/ClinicFlow';
import ReceptionWorkspace from './components/ReceptionWorkspace';
import DailyActivityReport from './components/DailyActivityReport';
import ReceptionAccounts from './components/ReceptionAccounts';
import BackupAndDrivePanel from './components/BackupAndDrivePanel';
import ClinicAnalytics from './components/ClinicAnalytics';
import type { DrawerPreview, StalledCase } from './lib/dentalpro-api';
import { addDaysToDateKey, clinicYear, CLINIC_TIME_ZONE, dateKey, formatClinicDate, formatClinicDateTime, formatClinicNumber, isWithinNextDays, money, roundMoney } from './lib/clinic-format';
import { canAccessNav, canCollectPayments, canManageAppointments, canRecordExpenses, canRegisterPatients, canViewFinancialLedger, type WorkspaceRole } from './lib/clinic-permissions';
import { toggleLanguage, tr, useLanguage } from './lib/i18n';
import { clinicQueueStage, type ClinicQueueStage } from './lib/clinic-queue';
import { CLINIC_TIME_SLOTS } from './lib/clinic-schedule';
import { clearDoctorDraft, readDoctorDraft, workspaceRoute, writeDoctorDraft, type TreatmentOptionsDraft } from './lib/workspace-state';
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  CalendarPlus,
  CalendarClock,
  Pencil,
  Stethoscope as StethoscopeIcon,
  HeartPulse,
  ClipboardList,
  Save,
  Phone,
  UserRound,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  UserPlus,
  CreditCard,
  Eye,
  FileText,
  LayoutDashboard,
  Menu,
  MoreHorizontal,
  Package,
  Plus,
  Receipt,
  Search,
  Settings2,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Smile,
  Users,
  WalletCards,
  Syringe,
  X,
  MessageCircle,
  CalendarCheck,
  UserCheck,
  History,
  ReceiptText,
  Banknote,
  TrendingUp,
  TrendingDown,
  ListChecks,
  Lock,
  LogOut,
  BellRing,
  Pill,
  FlaskConical,
  PackageCheck,
  FileImage,
  ShieldCheck,
} from 'lucide-react';

type NavItem = {
  label: string;
  icon: React.ElementType;
};

type ClinicSettings = { clinicName: string; doctorName: string; phone: string; address: string; consultationFee: number };
const DEFAULT_DOCTOR_NAME = 'Dr. Ahmed Mansour';
// The signed-in session now lives on the clinic server (encrypted cookie). The
// browser keeps only the display role for the current tab.
type ClinicAuthSession = { role: WorkspaceRole; identifier: string; signedInAt: string };

const DEFAULT_CLINIC_SETTINGS: ClinicSettings = { clinicName: 'Dental Clinic', doctorName: 'Dr. Ahmed Mansour', phone: '', address: '', consultationFee: 0 };
let activeDoctorName = DEFAULT_DOCTOR_NAME;
function getDoctorName() { return activeDoctorName || DEFAULT_DOCTOR_NAME; }

const CLINIC_REALTIME_EVENTS = [
  'appointment.created', 'appointment.updated', 'appointment.cancelled', 'patient.created', 'patient.updated',
  'charge.recorded', 'payment.recorded', 'refund.recorded', 'visit.created', 'visit.closed',
  'treatment-plan.created', 'treatment-plan.updated', 'treatment-plan.invoiced',
  'prescription.created', 'prescription.approved', 'recall.created', 'recall.updated', 'contact.recorded',
  'lab-case.created', 'lab-case.updated', 'inventory.movement', 'inventory.low-stock',
  'sterilization-cycle.created', 'sterilization-cycle.updated', 'doctor.absence.created', 'absence.case.updated',
  'waitlist.updated', 'waitlist-followup.updated', 'follow-up.requested', 'follow-up.booked',
  'daily-closing.created', 'daily-closing.reviewed', 'expense.recorded', 'document.registered', 'document.removed', 'patient.created', 'patient.updated',
];

type FollowUpContext = {
  followUpRequestId?: number;
  returnToStalled?: boolean;
  kind?: 'absence';
  caseId?: string;
  patientId: string;
  patientName: string;
  previousAppointmentId: string;
  treatment: string;
  visitId: string;
  recommendedStart: string;
  recommendation?: string;
};


function planTotal(plan: TreatmentPlan) {
  const gross = plan.items.reduce((total, item) => total + item.price, 0);
  return Math.max(0, gross - plan.discount);
}

function planPaid(plan: TreatmentPlan) {
  return plan.payments.reduce((total, payment) => total + Math.max(0, payment.amount - (payment.refundedAmount ?? 0)), 0);
}

function timeToMinutes(value: string) {
  const [clock, period] = value.split(' ');
  const [rawHours, rawMinutes] = clock.split(':').map(Number);
  const hours = (rawHours % 12) + (period === 'PM' ? 12 : 0);
  return hours * 60 + rawMinutes;
}

function appointmentDate(appointment: Appointment) {
  return appointment.date || dateKey();
}

function dateInRange(value: string, start: string, end: string) {
  return value >= start && value <= end;
}

function formatDateLabel(value: string) {
  return formatClinicDate(value, { weekday: 'short', day: '2-digit', month: 'short' });
}

function isAppointmentSlotInFuture(appointment: Appointment) {
  const date = appointmentDate(appointment);
  if (date > dateKey()) return true;
  if (date < dateKey()) return false;
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: CLINIC_TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? 0);
  return timeToMinutes(appointment.time) > hour * 60 + minute;
}

type ToothRecord = {
  number: number;
  condition: 'Healthy' | 'Caries' | 'Filled' | 'Crown' | 'Missing';
  surface?: string;
  note?: string;
};

type PatientFormState = {
  fullName: string;
  phone: string;
  gender: string;
  birthDate: string;
  email: string;
  emergencyContact: string;
  medicalHistory: string;
  allergies: string;
};

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Clinic Insights', icon: Sparkles },
  { label: 'Doctor Workspace', icon: StethoscopeIcon },
  { label: 'Patients', icon: Users },
  { label: 'Appointments', icon: CalendarDays },
  { label: 'Waiting List', icon: Clock3 },
  { label: 'Clinical Records', icon: FileText },
  { label: 'Patient Communication', icon: MessageCircle },
  { label: 'Dental Chart', icon: Smile },
  { label: 'Treatment Plans', icon: ClipboardListIcon },
  { label: 'Finance', icon: WalletCards },
  { label: 'Daily Closing', icon: ReceiptText },
  { label: 'Doctor Availability', icon: CalendarClock },
  { label: 'Patient Recall', icon: BellRing },
  { label: 'Stalled Cases', icon: ClipboardListIcon },
  { label: 'Prescriptions', icon: Pill },
  { label: 'Lab Cases', icon: FlaskConical },
  { label: 'Inventory & Sterilization', icon: PackageCheck },
  { label: 'Settings', icon: Settings2 },
];

const toothRecords: ToothRecord[] = [
  { number: 18, condition: 'Healthy' },
  { number: 17, condition: 'Healthy' },
  { number: 16, condition: 'Crown', surface: 'Occlusal', note: 'Existing ceramic crown' },
  { number: 15, condition: 'Healthy' },
  { number: 14, condition: 'Healthy' },
  { number: 13, condition: 'Healthy' },
  { number: 12, condition: 'Caries', surface: 'Mesial', note: 'Moderate caries' },
  { number: 11, condition: 'Healthy' },
  { number: 21, condition: 'Healthy' },
  { number: 22, condition: 'Healthy' },
  { number: 23, condition: 'Healthy' },
  { number: 24, condition: 'Healthy' },
  { number: 25, condition: 'Healthy' },
  { number: 26, condition: 'Caries', surface: 'Occlusal', note: 'Moderate caries' },
  { number: 27, condition: 'Healthy' },
  { number: 28, condition: 'Healthy' },
  { number: 48, condition: 'Healthy' },
  { number: 47, condition: 'Filled', surface: 'Occlusal', note: 'Composite filling' },
  { number: 46, condition: 'Filled', surface: 'Distal', note: 'Composite filling' },
  { number: 45, condition: 'Healthy' },
  { number: 44, condition: 'Healthy' },
  { number: 43, condition: 'Healthy' },
  { number: 42, condition: 'Healthy' },
  { number: 41, condition: 'Healthy' },
  { number: 31, condition: 'Healthy' },
  { number: 32, condition: 'Healthy' },
  { number: 33, condition: 'Healthy' },
  { number: 34, condition: 'Healthy' },
  { number: 35, condition: 'Healthy' },
  { number: 36, condition: 'Missing', note: 'Extracted 2023' },
  { number: 37, condition: 'Healthy' },
  { number: 38, condition: 'Healthy' },
];

const chartDays = [
  { day: 'Mon', date: '21' },
  { day: 'Tue', date: '22', active: true },
  { day: 'Wed', date: '23' },
  { day: 'Thu', date: '24' },
  { day: 'Fri', date: '25' },
  { day: 'Sat', date: '26' },
  { day: 'Sun', date: '27' },
];

const emptyPatientForm: PatientFormState = {
  fullName: '',
  phone: '',
  gender: '',
  birthDate: '',
  email: '',
  emergencyContact: '',
  medicalHistory: '',
  allergies: '',
};

const patientRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the patient full name.'),
  phone: z.string().trim().min(7, 'Enter a valid phone number.'),
  gender: z.string().optional(),
  birthDate: z.string().refine((value) => !value || value <= dateKey(), 'Date of birth cannot be in the future.'),
  email: z.union([z.literal(''), z.string().email('Enter a valid email address.')]).optional(),
  emergencyContact: z.string().optional(),
  medicalHistory: z.string().optional(),
  allergies: z.string().optional(),
});
type PatientRegistrationValues = z.infer<typeof patientRegistrationSchema>;
const appointmentRegistrationSchema = z.object({
  patientId: z.string().min(1, 'Select a patient.'),
  date: z.string().min(1, 'Choose an appointment date.').refine((value) => value >= dateKey(), 'Choose today or a future date.'),
  time: z.string().min(1, 'Choose an appointment time.'),
  treatment: z.string().min(1, 'Choose the visit type.'),
});
type AppointmentRegistrationValues = z.infer<typeof appointmentRegistrationSchema>;
const appointmentEditSchema = appointmentRegistrationSchema.omit({ patientId: true }).extend({ status: z.string().min(1) });
type AppointmentEditValues = z.infer<typeof appointmentEditSchema>;

function ClipboardListIcon(props: React.ComponentProps<typeof FileText>) {
  return <FileText {...props} />;
}

function App() {
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [treatmentPlanView, setTreatmentPlanView] = useState<'notes' | 'procedures'>('notes');
  const [inventoryTab, setInventoryTab] = useState<'Inventory' | 'Sterilization'>('Inventory');
  const [selectedTooth, setSelectedTooth] = useState(26);
  const [teeth, setTeeth] = useState<ToothRecord[]>(toothRecords);
  const [activePatientTab, setActivePatientTab] = useState('Overview');
  const [selectedClinicalPatientId, setSelectedClinicalPatientId] = useState('');
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const language = useLanguage();
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedScheduleDate, setSelectedScheduleDate] = useState(dateKey());
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [appointmentConflict, setAppointmentConflict] = useState<{ source: Appointment; target: Appointment } | null>(null);
  const [appointmentEditForm, setAppointmentEditForm] = useState({ date: dateKey(), time: '09:00 AM', treatment: 'Consultation', status: 'Confirmed' as AppointmentStatus });
  const [toast, setToast] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [authSession, setAuthSession] = useState<ClinicAuthSession | null>(null);
  const [workspaceRole, setWorkspaceRole] = useState<WorkspaceRole>('doctor');
  const [focusedDoctorAppointment, setFocusedDoctorAppointment] = useState('');
  const [patientProfileTab, setPatientProfileTab] = useState<'Timeline' | 'Financial Account' | 'Documents'>('Timeline');
  const doctorDraftGuard = useRef<(() => boolean) | null>(null);
  const chartDraftGuard = useRef<(() => boolean) | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [driveOauthNotice, setDriveOauthNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [clinicSettings, setClinicSettings] = useState<ClinicSettings>(DEFAULT_CLINIC_SETTINGS);
  const [appointmentRows, setAppointmentRows] = useState<Appointment[]>([]);
  const [treatmentPlan, setTreatmentPlan] = useState<TreatmentPlan>({ ...EMPTY_SNAPSHOT.treatmentPlan });
  const [receptionPlans, setReceptionPlans] = useState<ReceptionPlan[]>([]);
  const [focusedReceptionPlan, setFocusedReceptionPlan] = useState('');
  const [consultationCharges, setConsultationCharges] = useState<ConsultationCharge[]>([]);
  const [drawer, setDrawer] = useState<DrawerPreview | null>(null);
  const [clinicalVisits, setClinicalVisits] = useState<ClinicalVisit[]>([]);
  const [doctorAbsences, setDoctorAbsences] = useState<DoctorAbsence[]>([]);
  const [absenceCases, setAbsenceCases] = useState<AbsenceRebookingCase[]>([]);
  const [waitlistRows, setWaitlistRows] = useState<WaitlistRequest[]>([]);
  const [contactLogs, setContactLogs] = useState<ContactLog[]>([]);
  const [financeEntries, setFinanceEntries] = useState<FinanceEntry[]>([]);
  const [dailyClosings, setDailyClosings] = useState<DailyClosing[]>([]);
  const [patientLedgerEntries, setPatientLedgerEntries] = useState<PatientAccountEntry[]>([]);
  const [patientDocuments, setPatientDocuments] = useState<ClinicStoredFile[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [recallTasks, setRecallTasks] = useState<RecallTask[]>([]);
  const [labCases, setLabCases] = useState<LabCase[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [inventoryMovements, setInventoryMovements] = useState<InventoryMovement[]>([]);
  const [sterilizationCycles, setSterilizationCycles] = useState<SterilizationCycle[]>([]);
  const [followUpContext, setFollowUpContext] = useState<FollowUpContext | null>(null);
  const [focusedAbsenceId, setFocusedAbsenceId] = useState('');
  const refreshSequenceRef = useRef(0);
  const routeInitialized = useRef(false);

  const applyClinicSnapshot = (snap: ClinicSnapshot) => {
    setPatients(snap.patients); setAppointmentRows(snap.appointments); setTreatmentPlan(snap.treatmentPlan);
    setReceptionPlans(snap.receptionPlans);
    setConsultationCharges(snap.consultationCharges);
    setDrawer(snap.drawer);
    setClinicalVisits(snap.clinicalVisits); setDoctorAbsences(snap.doctorAbsences); setAbsenceCases(snap.absenceCases);
    setWaitlistRows(snap.waitlist); setContactLogs(snap.contactLogs); setFinanceEntries(snap.financeEntries);
    setDailyClosings(snap.dailyClosings); setPatientLedgerEntries(snap.patientAccount); setPatientDocuments(snap.patientDocuments);
    setPrescriptions(snap.prescriptions); setRecallTasks(snap.recallTasks); setLabCases(snap.labCases);
    setInventoryItems(snap.inventoryItems); setInventoryMovements(snap.inventoryMovements); setSterilizationCycles(snap.sterilizationCycles);
    setSelectedClinicalPatientId((current) => current || snap.patients[0]?.id || '');
  };

  // Re-reads every clinic slice from the server. Out-of-order responses are ignored.
  const refreshClinic = async () => {
    const sequence = ++refreshSequenceRef.current;
    const snap = await loadClinicSnapshot();
    if (sequence !== refreshSequenceRef.current) return;
    applyClinicSnapshot(snap);
  };

  const handleWithdrawal = async (amount: number, method: 'cash' | 'instapay', notes: string) => {
    await recordWithdrawal(amount, method, notes);
    await refreshClinic();
    showToast('Doctor withdrawal recorded.');
  };

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2800);
  }

  // Persist the action, then reconcile the screens with the server's state.
  const runAction = (action: () => Promise<unknown>, successMessage?: string) => {
    void (async () => {
      try {
        await action();
        await refreshClinic();
        if (successMessage) showToast(successMessage);
      } catch (error) {
        showToast(errorMessage(error));
        await refreshClinic().catch(() => undefined);
      }
    })();
  };

  // Restore the server session, read clinic settings, and load all clinic records from the API.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await getMeApi();
        if (cancelled) return;
        const role: WorkspaceRole = me.user.role === 'doctor_owner' ? 'doctor' : 'reception';
        setClinicRole(role);
        setAuthSession({ role, identifier: me.user.email, signedInAt: new Date().toISOString() });
        setWorkspaceRole(role);
        try {
          const response = await getSettingsApi();
          if (!cancelled) {
            const serverSettings = response.settings;
            activeDoctorName = serverSettings.doctor_name || DEFAULT_DOCTOR_NAME;
            setClinicSettings({
              clinicName: serverSettings.clinic_name || DEFAULT_CLINIC_SETTINGS.clinicName,
              doctorName: serverSettings.doctor_name || DEFAULT_CLINIC_SETTINGS.doctorName,
              phone: serverSettings.phone ?? '',
              address: serverSettings.address ?? '',
              consultationFee: Math.max(0, Number(serverSettings.consultation_fee) || 0),
            });
          }
        } catch { /* keep the default clinic header */ }
        if (!cancelled) await refreshClinic().catch(() => undefined);
        if (!cancelled && role === 'doctor') {
          const params = new URLSearchParams(window.location.search);
          const driveParam = params.get('drive');
          if (driveParam === 'connected') {
            setDriveOauthNotice({
              tone: 'ok',
              text: 'تم ربط حساب Google Drive بنجاح! يمكنك الآن رفع النسخ الاحتياطية المشفّرة إليه.',
            });
            setActiveNav('Settings');
            window.history.replaceState({}, '', window.location.pathname);
          } else if (driveParam === 'error') {
            const reason = params.get('reason') ?? 'oauth_error';
            setDriveOauthNotice({
              tone: 'error',
              text: `تعذر إكمال ربط Google Drive (${reason}). حاول مرة أخرى أو راجع بيانات Google OAuth.`,
            });
            setActiveNav('Settings');
            window.history.replaceState({}, '', window.location.pathname);
          }
        }
      } catch { /* not signed in: the login page handles it */ }
      finally { if (!cancelled) setAuthChecked(true); }
    })();
    return () => { cancelled = true; };
  }, []);

  // Realtime events are hints: whenever the server reports a change, reconcile through the API.
  useEffect(() => {
    if (!authSession) return;
    let disposed = false;
    let unsubscribe: (() => void) | null = null;
    let timer: number | undefined;
    const channels = workspaceRole === 'doctor' ? [...STAFF_CHANNELS, ...OWNER_CHANNELS] : STAFF_CHANNELS;
    const scheduleRefresh = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => { void refreshClinic().catch(() => undefined); }, 500);
    };
    const handlers = Object.fromEntries(Array.from(new Set(CLINIC_REALTIME_EVENTS)).map((eventName) => [eventName, scheduleRefresh]));
    void subscribeToClinicChannels(channels, handlers)
      .then((off) => { if (disposed) off(); else unsubscribe = off; })
      .catch(() => undefined);
    return () => { disposed = true; if (timer) window.clearTimeout(timer); unsubscribe?.(); };
  }, [authSession, workspaceRole]);

  useEffect(() => {
    if (!authSession) return;
    let pending = false;
    let disposed = false;
    const refreshLive = () => {
      if (pending || document.visibilityState !== 'visible') return;
      pending = true;
      void loadLiveFlow().then(async (flow) => {
        if (disposed) return;
        if (!flow) { await refreshClinic(); return; }
        setAppointmentRows((current) => [
          ...current.filter((a) => appointmentDate(a) !== dateKey()),
          ...flow.appointments,
        ]);
        setReceptionPlans(flow.plans);
        setConsultationCharges(flow.consultationCharges);
        setDrawer(flow.drawer);
      }).catch(() => undefined).finally(() => { pending = false; });
    };
    const timer = window.setInterval(refreshLive, 3000);
    window.addEventListener('focus', refreshLive);
    return () => { disposed = true; window.clearInterval(timer); window.removeEventListener('focus', refreshLive); };
  }, [authSession]);

  // Reconcile care coordination views when realtime delivery is unavailable.
  useEffect(() => {
    if (!authSession || !['Doctor Availability', 'Clinical Records', 'Dashboard', 'Doctor Workspace'].includes(activeNav)) return;
    let pending = false;
    const reconcile = () => {
      if (pending || document.visibilityState !== 'visible') return;
      pending = true;
      const refresh = ['Dashboard', 'Doctor Workspace'].includes(activeNav) ? loadCareCoordination().then(setClinicalVisits) : refreshClinic();
      void refresh.catch(() => undefined).finally(() => { pending = false; });
    };
    const timer = window.setInterval(reconcile, ['Dashboard', 'Doctor Workspace'].includes(activeNav) ? 5000 : 12000);
    window.addEventListener('focus', reconcile);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', reconcile); };
  }, [authSession, activeNav, workspaceRole]);
  const paymentSubmissionLockRef = useRef(false);
  const planSaveTimerRef = useRef<number | null>(null);
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [appointmentForm, setAppointmentForm] = useState({ patientId: '', date: dateKey(), time: '03:00 PM', treatment: 'Consultation' });
  const [appointmentFormError, setAppointmentFormError] = useState('');
  const [patientForm, setPatientForm] = useState<PatientFormState>(emptyPatientForm);

  const selectedRecord = useMemo(
    () => teeth.find((tooth) => tooth.number === selectedTooth) ?? teeth[0],
    [selectedTooth, teeth],
  );

  const filteredAppointments = useMemo(
    () => appointmentRows.filter((appointment) => `${appointment.patient} ${appointment.id} ${appointment.time} ${appointment.treatment} ${appointment.status} ${appointment.date ?? ''}`.toLowerCase().includes(searchTerm.trim().toLowerCase())),
    [appointmentRows, searchTerm],
  );

  const globalSearchResults = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return { patients: [], appointments: [], hasPlan: false };
    return {
      patients: patients.filter((patient) => `${patient.name} ${patient.id} ${patient.phone} ${patient.email} ${patient.medicalHistory} ${patient.allergies}`.toLowerCase().includes(query)).slice(0, 5),
      appointments: appointmentRows.filter((appointment) => `${appointment.patient} ${appointment.id} ${appointment.treatment} ${appointment.time} ${appointment.status} ${appointment.date ?? ''}`.toLowerCase().includes(query)).slice(0, 5),
      hasPlan: `${treatmentPlan.patient} ${treatmentPlan.id} ${treatmentPlan.items.map((item) => item.name).join(' ')}`.toLowerCase().includes(query),
    };
  }, [searchTerm, patients, appointmentRows, treatmentPlan]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const updateTreatmentPlan = (next: TreatmentPlan) => {
    setTreatmentPlan(next);
    if (planSaveTimerRef.current) window.clearTimeout(planSaveTimerRef.current);
    planSaveTimerRef.current = window.setTimeout(() => {
      void (async () => {
        try {
          await updatePlanFields({ discount: next.discount, minimumDepositPercent: next.minimumDepositPercent, status: next.status });
          await refreshClinic();
        } catch (error) {
          showToast(errorMessage(error));
          await refreshClinic().catch(() => undefined);
        }
      })();
    }, 400);
  };

  const updateRecallTasks = (next: RecallTask[]) => {
    setRecallTasks(next);
    const previous = recallTasks;
    void (async () => {
      try {
        for (const task of next) {
          const old = previous.find((item) => item.id === task.id);
          if (!old) await createRecallTaskApi(task);
          else if (old.status !== task.status) await updateRecallTaskStatusApi(task.id, task.status);
        }
        await refreshClinic();
      } catch (error) { showToast(errorMessage(error)); await refreshClinic().catch(() => undefined); }
    })();
  };

  const updatePrescriptions = (next: PrescriptionRecord[]) => {
    setPrescriptions(next);
    const previous = prescriptions;
    void (async () => {
      try {
        for (const record of next) {
          const old = previous.find((item) => item.id === record.id);
          if (!old) await createPrescriptionFor(record);
          else if (old.status === 'Draft' && record.status === 'Issued') await approvePrescriptionFor(record.id);
        }
        await refreshClinic();
      } catch (error) { showToast(errorMessage(error)); await refreshClinic().catch(() => undefined); }
    })();
  };

  const updateLabCases = (next: LabCase[]) => {
    setLabCases(next);
    const previous = labCases;
    void (async () => {
      try {
        for (const item of next) {
          const old = previous.find((entry) => entry.id === item.id);
          if (!old) await createLabCaseFor(item);
          else if (old.status !== item.status) await updateLabCaseStatus(item.id, item.status);
        }
        await refreshClinic();
      } catch (error) { showToast(errorMessage(error)); await refreshClinic().catch(() => undefined); }
    })();
  };

  const updateInventoryItems = (next: InventoryItem[]) => {
    setInventoryItems(next);
    const previous = inventoryItems;
    void (async () => {
      try {
        for (const item of next) {
          if (!previous.some((old) => old.id === item.id)) await createInventoryItemFor(item);
        }
        await refreshClinic();
      } catch (error) { showToast(errorMessage(error)); await refreshClinic().catch(() => undefined); }
    })();
  };

  const updateInventoryMovements = (next: InventoryMovement[]) => {
    setInventoryMovements(next);
    const added = next.find((item) => !inventoryMovements.some((old) => old.id === item.id));
    if (!added) return;
    runAction(() => recordInventoryMovement(added.itemId, added.type, added.quantity, added.reason), 'Stock movement recorded.');
  };

  const updateSterilizationCycles = (next: SterilizationCycle[]) => {
    setSterilizationCycles(next);
    const previous = sterilizationCycles;
    void (async () => {
      try {
        for (const cycle of next) {
          const old = previous.find((item) => item.id === cycle.id);
          if (!old) await createSterilizationCycleFor(cycle);
          else if (old.result !== cycle.result || old.chemicalIndicator !== cycle.chemicalIndicator || old.biologicalIndicator !== cycle.biologicalIndicator) {
            await updateSterilizationCycleFor(cycle.id, cycle);
          }
        }
        await refreshClinic();
      } catch (error) { showToast(errorMessage(error)); await refreshClinic().catch(() => undefined); }
    })();
  };

  const isDoctorUnavailable = (date: string) => doctorAbsences.some((absence) => dateInRange(date, absence.startDate, absence.endDate));

  const saveClinicalVisit = async (visit: ClinicalVisit) => {
    try {
      await saveVisitNotes(visit);
    } catch (error) {
      showToast(errorMessage(error));
      throw error;
    }
    await refreshClinic().catch(() => undefined);
    showToast('Visit notes saved to the patient file.');
  };

  const pauseDoctorVisit = async (visit: ClinicalVisit) => {
    try {
      await saveVisitNotes(visit);
      await setAppointmentStatusApi(visit.appointmentId, 'Awaiting return');
      await refreshClinic().catch(() => undefined);
      showToast('Visit saved. The patient is returning to the doctor within this visit.');
    } catch (error) { showToast(errorMessage(error)); throw error; }
  };

  const finishDoctorVisit = async (visit: ClinicalVisit, outcome: 'Continue treatment' | 'Treatment completed') => {
    const recommendedStart = outcome === 'Continue treatment' ? (visit.recommendedStart ?? dateKey()) : undefined;
    const finalized = { ...visit, outcome, recommendedStart };
    try {
      await finishVisitApi(finalized, outcome);
    } catch (error) {
      showToast(errorMessage(error));
      throw error;
    }
    const closedStatus: AppointmentStatus = outcome === 'Continue treatment' ? 'Follow-up needed' : 'Completed';
    setAppointmentRows((rows) => rows.map((item) => item.id === visit.appointmentId ? { ...item, status: closedStatus } : item));
    try {
      // Refresh visits and follow-up requests together so reception sees the new request immediately.
      setClinicalVisits(await loadCareCoordination());
    } catch {
      await refreshClinic().catch(() => undefined);
    }
    showToast(outcome === 'Continue treatment' ? 'Visit saved. Reception has been asked to arrange the next session.' : `${visit.patientName}'s treatment has been marked as completed.`);
  };

  const reopenFollowUpBooking = (visit: ClinicalVisit) => {
    setActiveNav('Appointments');
    const previousAppointment = appointmentRows.find((item) => item.id === visit.appointmentId);
    setFollowUpContext({
      patientId: visit.patientId,
      patientName: visit.patientName,
      previousAppointmentId: visit.appointmentId,
      treatment: previousAppointment?.treatment ?? 'Follow-up session',
      visitId: visit.id,
      recommendedStart: visit.recommendedStart ?? dateKey(),
      recommendation: visit.nextStep,
    });
  };

  const openAbsenceBooking = (item: AbsenceRebookingCase) => {
    setFocusedAbsenceId(item.absenceId);
    const original = appointmentRows.find((appointment) => appointment.id === item.appointmentId);
    const absence = doctorAbsences.find((entry) => entry.id === item.absenceId);
    setFollowUpContext({
      kind: 'absence', caseId: item.id, patientId: original?.patientId ?? '',
      patientName: item.patientName, previousAppointmentId: item.appointmentId,
      treatment: original?.treatment ?? 'Follow-up session', visitId: '',
      recommendedStart: addDaysToDateKey(absence?.endDate ?? item.originalDate, 1),
    });
    setActiveNav('Appointments');
  };

  const openStalledBooking = (item: StalledCase) => {
    if (item.follow_up_id) {
      setFollowUpContext({
        followUpRequestId: item.follow_up_id, returnToStalled: true, patientId: item.patient_code,
        patientName: item.patient_name, previousAppointmentId: item.patient_code, treatment: item.reason,
        visitId: `request-${item.follow_up_id}`, recommendedStart: item.due_date, recommendation: item.reason,
      });
      setActiveNav('Appointments');
    } else {
      bookRecallAppointment(item.patient_code, item.due_date, item.reason);
    }
  };

  const bookFollowUpAppointment = async (date: string, time: string) => {
    if (!followUpContext) throw new Error('Booking context is missing.');
    const context = followUpContext;
    if (context.followUpRequestId) {
      await bookFollowUpRequest(context.followUpRequestId, date, time, context.treatment);
    } else if (context.kind === 'absence' && context.caseId) {
      await rescheduleAbsenceCaseTo(context.caseId, date, time);
    } else {
      await bookFollowUpFor(context.visitId, date, time, context.treatment);
    }
    let refreshFailed = false;
    try { await refreshClinic(); } catch { refreshFailed = true; }
    setSelectedScheduleDate(date);
    setFollowUpContext(null);
    if (context.kind === 'absence') setActiveNav('Doctor Availability');
    if (context.returnToStalled) setActiveNav('Stalled Cases');
    showToast(refreshFailed ? 'Appointment saved. Refresh the clinic view to see the latest changes.' : context.kind === 'absence' ? 'Replacement booked. Contact the patient to confirm.' : 'Next session booked.');
  };

  const moveAppointment = (appointmentId: string, nextDate: string, nextTime: string): boolean => {
    const appointment = appointmentRows.find((item) => item.id === appointmentId);
    if (!appointment || (appointmentDate(appointment) === nextDate && appointment.time === nextTime)) return false;
    if (isDoctorUnavailable(nextDate)) { showToast('The doctor is marked unavailable on this date.'); return false; }
    const collision = appointmentRows.find((item) => item.id !== appointmentId && !['Cancelled', 'Rescheduled', 'Needs reschedule'].includes(item.status) && appointmentDate(item) === nextDate && timeToMinutes(item.time) === timeToMinutes(nextTime));
    if (collision) {
      if (![appointment, collision].every((item) => ['Pending', 'Confirmed', 'Follow-up needed'].includes(item.status))) {
        showToast('Only pending, confirmed or follow-up appointments can be moved together.');
        return false;
      }
      setAppointmentConflict({ source: appointment, target: collision });
      return false;
    }
      setAppointmentRows((current) => current.map((item) => item.id === appointmentId ? { ...item, date: nextDate, time: nextTime } : item));
    runAction(() => moveAppointmentTo(appointmentId, nextDate, nextTime), `${appointment.patient} rescheduled to ${formatDateLabel(nextDate)} at ${nextTime}.`);
    return true;
  };

  const openAppointmentEditor = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setAppointmentEditForm({ date: appointmentDate(appointment), time: appointment.time, treatment: appointment.treatment, status: appointment.status });
  };

  const closeAppointmentEditor = () => setEditingAppointment(null);

  const handleAppointmentEditSubmit = (values: AppointmentEditValues) => {
    if (!editingAppointment) return;
    const target = editingAppointment;
    const nextStatus = values.status as AppointmentStatus;
    if (!['Cancelled', 'Rescheduled'].includes(nextStatus) && isDoctorUnavailable(values.date)) { showToast('The doctor is marked unavailable on this date.'); return; }
    const collision = !['Cancelled', 'Rescheduled'].includes(nextStatus) && appointmentRows.some((item) => item.id !== target.id && !['Cancelled', 'Rescheduled'].includes(item.status) && appointmentDate(item) === values.date && item.time === values.time);
    if (collision) {
      showToast('This date and time are already booked. Please choose another slot.');
      return;
    }
    setAppointmentRows((current) => current.map((item) => item.id === target.id ? { ...item, date: values.date, time: values.time, treatment: values.treatment, status: nextStatus } : item));
    setSelectedScheduleDate(values.date);
    closeAppointmentEditor();
    runAction(() => editAppointment(target.id, { ...values, status: nextStatus }), `${target.patient}'s appointment has been updated.`);
  };

  const cancelAppointment = () => {
    if (!editingAppointment || !window.confirm(`Cancel the appointment for ${editingAppointment.patient}?`)) return;
    const target = editingAppointment;
    setAppointmentRows((current) => current.map((item) => item.id === target.id ? { ...item, status: 'Cancelled', cancelledAt: new Date().toISOString() } : item));
    closeAppointmentEditor();
    runAction(() => cancelAppointmentByCode(target.id), `${target.patient}'s appointment was cancelled. The newly available slot is now visible in Waiting List & Recovery.`);
  };

  const updateAppointmentStatus = (appointmentId: string, status: AppointmentStatus) => {
    const target = appointmentRows.find((item) => item.id === appointmentId);
    if (target && !['Cancelled', 'Rescheduled', 'Needs reschedule'].includes(status) && isDoctorUnavailable(appointmentDate(target))) {
      showToast('This doctor is marked absent on the appointment date. Reschedule the patient before checking them in.');
      return;
    }
    setAppointmentRows((current) => current.map((item) => item.id === appointmentId ? { ...item, status } : item));
    runAction(() => setAppointmentStatusApi(appointmentId, status), `Appointment status changed to ${status}.`);
  };

  const createDoctorAbsence = async (input: { startDate: string; endDate: string; reason: string }): Promise<string> => {
    if (!input.startDate || !input.endDate || input.startDate > input.endDate || !input.reason.trim()) {
      showToast('Choose a valid absence period and add a reason.');
      return '';
    }
    const overlap = doctorAbsences.some((absence) => input.startDate <= absence.endDate && input.endDate >= absence.startDate);
    if (overlap) { showToast('This doctor already has an absence recorded during that period.'); return ''; }
    try {
      const absenceId = await createAbsenceFor(input);
      await refreshClinic();
      setFocusedAbsenceId(absenceId);
      showToast('Doctor absence saved. Affected appointments are flagged and need rescheduling.');
      return absenceId;
    } catch (error) {
      showToast(errorMessage(error));
      await refreshClinic().catch(() => undefined);
      return '';
    }
  };


  const markAbsencePatientContact = (caseId: string, contacted: boolean) => {
    const currentCase = absenceCases.find((item) => item.id === caseId);
    if (contacted && !currentCase?.patientPhone) { showToast('Add the patient phone number before recording a successful notification.'); return; }
    if (!currentCase?.replacementAppointmentId) { showToast('Book a new appointment before marking the patient as contacted.'); return; }
    runAction(() => markAbsenceCaseContact(caseId, contacted), contacted ? `${currentCase.patientName} marked as contacted.` : `No answer recorded for ${currentCase.patientName}. Please call again.`);
  };

  const recordTreatmentPayment = (amount: number, method: PlanPayment['method'], visitId?: string) => {
    if (paymentSubmissionLockRef.current) return;
    paymentSubmissionLockRef.current = true;
    window.setTimeout(() => { paymentSubmissionLockRef.current = false; }, 900);
    if (dailyClosings.some((closing) => closing.date === dateKey())) { showToast('Today has been closed. A manager must review the closing before adding more transactions.'); return; }
    void visitId;
    void (async () => {
      try {
        const response = await recordPlanPayment(amount, method) as { payment?: { receipt_number?: string } } | undefined;
        await refreshClinic();
        showToast(`Payment recorded. Receipt ${response?.payment?.receipt_number ?? ''} created.`);
      } catch (error) {
        showToast(errorMessage(error));
        await refreshClinic().catch(() => undefined);
      }
    })();
  };

  const addWaitlistRequest = (input: { patientId: string; treatment: string; preferredFrom: string; priority: WaitlistRequest['priority'] }) => {
    const patient = patients.find((item) => item.id === input.patientId);
    if (!patient) { showToast('Select a registered patient first.'); return; }
    runAction(() => addWaitlistEntry(input.patientId, input.treatment, input.preferredFrom, input.priority), `${patient.name} added to the waiting list.`);
  };

  const bookWaitlistRequest = (requestId: string, slotAppointmentId: string) => {
    const request = waitlistRows.find((item) => item.id === requestId && item.status === 'Waiting');
    const slot = appointmentRows.find((item) => item.id === slotAppointmentId && item.status === 'Cancelled');
    if (!request || !slot) { showToast('This waiting-list request or cancelled slot is no longer available.'); return; }
    if (appointmentDate(slot) < request.preferredFrom) { showToast('This patient requested a date from a later day.'); return; }
    if (isDoctorUnavailable(appointmentDate(slot))) { showToast('The doctor is unavailable at this time.'); return; }
    const occupied = appointmentRows.some((item) => item.id !== slot.id && !['Cancelled', 'Rescheduled'].includes(item.status) && appointmentDate(item) === appointmentDate(slot) && item.time === slot.time);
    if (occupied) { showToast('This slot has already been booked. Refresh the list and choose another.'); return; }
    runAction(() => bookWaitlistEntry(requestId, slotAppointmentId), `Booked ${request.patientName} into ${formatDateLabel(appointmentDate(slot))} at ${slot.time}. Add a confirmation call in Patient Communication.`);
  };

  const addFinanceEntry = (input: { direction: FinanceEntry['direction']; category: FinanceEntry['category']; description: string; amount: number; method: FinanceEntry['method']; patientName?: string }) => {
    if (input.direction === 'Expense' && !canRecordExpenses(workspaceRole)) { showToast('Only the doctor/clinic owner can record operating expenses.'); return; }
    if (dailyClosings.some((closing) => closing.date === dateKey())) { showToast('The day is closed. New entries cannot be added.'); return; }
    runAction(() => addFinanceEntryApi(input), `${input.direction} entry saved to today's ledger.`);
  };

  const addPatientAccountCharge = (input: { patientId: string; category: PatientAccountEntry['category']; description: string; amount: number; visitId?: string }) => {
    if (workspaceRole !== 'doctor') { showToast('Only the doctor/owner can add a patient charge.'); return; }
    if (dailyClosings.some((closing) => closing.date === dateKey())) { showToast('Today is closed. Ask the doctor/owner to review the closing.'); return; }
    runAction(() => addAccountCharge(input.patientId, input.category, input.description, input.amount, input.visitId), 'Patient charge added to the account statement.');
  };

  const addPatientAccountPayment = (input: { patientId: string; category: PatientAccountEntry['category']; description: string; amount: number; method: NonNullable<PatientAccountEntry['method']>; visitId?: string }) => {
    if (!canCollectPayments(workspaceRole)) { showToast('Your role cannot collect patient payments.'); return; }
    if (dailyClosings.some((closing) => closing.date === dateKey())) { showToast('Today is closed. Ask the doctor/owner to review the closing.'); return; }
    void (async () => {
      try {
        const response = await addAccountPayment(input.patientId, input.category, input.description, input.amount, input.method, input.visitId) as { payment?: { receipt_number?: string } } | undefined;
        await refreshClinic();
        showToast(`Payment recorded. Receipt ${response?.payment?.receipt_number ?? ''} created.`);
      } catch (error) {
        showToast(errorMessage(error));
        await refreshClinic().catch(() => undefined);
      }
    })();
  };

  const addPatientAccountRefund = (input: { patientId: string; category: PatientAccountEntry['category']; description: string; amount: number; method: NonNullable<PatientAccountEntry['method']>; visitId?: string; referenceReceiptId: string }) => {
    if (workspaceRole !== 'doctor') { showToast('Only the doctor/owner can approve and record patient refunds.'); return; }
    if (dailyClosings.some((closing) => closing.date === dateKey())) { showToast('Today is closed. Refunds require owner review after closing.'); return; }
    void (async () => {
      try {
        await addAccountRefund(input.patientId, input.description, input.amount, input.method, input.referenceReceiptId);
        await refreshClinic();
        showToast(`Refund recorded against ${input.referenceReceiptId}.`);
      } catch (error) {
        showToast(errorMessage(error));
        await refreshClinic().catch(() => undefined);
      }
    })();
  };

  const uploadPatientDocument = async (input: Omit<ClinicStoredFile, 'id' | 'uploadedAt'>, file: File) => {
    await uploadPatientDocumentApi(input.patientId, input, file);
    await refreshClinic();
    showToast('Patient document saved on the clinic server.');
  };

  const removePatientDocument = async (document: ClinicStoredFile) => {
    if (workspaceRole !== 'doctor') { showToast('Only the doctor/owner can remove a patient document.'); return; }
    if (!window.confirm(`Remove ${document.title} from this patient record?`)) return;
    try {
      await removePatientDocumentApi(document.id);
      await refreshClinic();
      showToast('Patient document removed.');
    } catch (error) {
      showToast(errorMessage(error));
    }
  };

  const bookRecallAppointment = (patientId: string, preferredDate: string, reason: string) => {
    const patient = patients.find((item) => item.id === patientId);
    if (!patient) return;
    const targetDate = preferredDate >= dateKey() ? preferredDate : addDaysToDateKey(dateKey(), 1);
    const availableTime = CLINIC_TIME_SLOTS.find((time) => !appointmentRows.some((item) => !['Cancelled', 'Rescheduled'].includes(item.status) && appointmentDate(item) === targetDate && item.time === time) && !isDoctorUnavailable(targetDate));
    setAppointmentForm({ patientId, date: targetDate, time: availableTime || '09:00 AM', treatment: reason || 'Recall / follow-up' });
    setAppointmentFormError(availableTime ? '' : 'Please choose another date; no slot is currently free.');
    setIsAppointmentModalOpen(true);
  };

  const closeBusinessDay = (note: string, countedCash: number, openingCash: number) => {
    if (dailyClosings.some((closing) => closing.date === dateKey())) { showToast('Today has already been closed.'); return; }
    runAction(() => closeBusinessDayApi(note, countedCash, openingCash), 'Daily closing saved. The ledger is now locked for today.');
  };

  const logContactAttempt = (taskId: string, contacted: boolean, channel: ContactLog['channel'] = 'Phone') => {
    runAction(() => logContact(taskId, contacted, channel), contacted ? 'Patient notification marked as completed.' : 'No answer recorded. This patient remains in the follow-up queue.');
  };

  const handleNavChange = (label: string) => {
    if (!canAccessNav(workspaceRole, label)) { showToast('Your current role does not have permission to open this section.'); return false; }
    if (activeNav === 'Doctor Workspace' && label !== activeNav && doctorDraftGuard.current && !doctorDraftGuard.current()) return false;
    if (activeNav === 'Dental Chart' && label !== activeNav && chartDraftGuard.current && !chartDraftGuard.current()) return false;
    if (label === 'Treatment Plans') setTreatmentPlanView('notes');
    if (label === 'Inventory & Sterilization') setInventoryTab('Inventory');
    if (label !== 'Doctor Workspace') setFocusedDoctorAppointment('');
    if (label !== 'Dashboard') setFocusedReceptionPlan('');
    if (label !== 'Clinical Records') setPatientProfileTab('Timeline');
    setFollowUpContext(null);
    setActiveNav(label);
    setIsMobileNavOpen(false);
    return true;
  };

  useEffect(() => {
    if (!authChecked || !authSession) { routeInitialized.current = false; return; }
    const match = navItems.find((item) => workspaceRoute(item.label) === window.location.hash);
    if (!routeInitialized.current) {
      routeInitialized.current = true;
      if (match && canAccessNav(authSession.role, match.label) && match.label !== activeNav) {
        setActiveNav(match.label);
        return;
      }
      window.history.replaceState({}, '', window.location.pathname + window.location.search + workspaceRoute(activeNav));
      return;
    }
    const route = workspaceRoute(activeNav);
    if (window.location.hash !== route) window.history.pushState({}, '', window.location.pathname + window.location.search + route);
  }, [activeNav, authChecked, authSession]);

  useEffect(() => {
    if (!authSession) return;
    const onRouteChange = () => {
      const item = navItems.find((entry) => workspaceRoute(entry.label) === window.location.hash);
      if (item?.label === activeNav) return;
      if (!item || !handleNavChange(item.label)) {
        window.history.replaceState({}, '', window.location.pathname + window.location.search + workspaceRoute(activeNav));
      }
    };
    window.addEventListener('hashchange', onRouteChange);
    return () => window.removeEventListener('hashchange', onRouteChange);
  }, [activeNav, authSession, workspaceRole]);

  const openAppointmentRegistration = (date = selectedScheduleDate, time = '03:00 PM') => {
    setAppointmentFormError('');
    setAppointmentForm({ patientId: patients[0]?.id ?? '', date, time, treatment: 'Consultation' });
    setIsAppointmentModalOpen(true);
  };

  const closeAppointmentRegistration = () => {
    setAppointmentFormError('');
    setIsAppointmentModalOpen(false);
  };

  const handleAppointmentSubmit = (values: AppointmentRegistrationValues) => {
    const patient = patients.find((item) => item.id === values.patientId);
    if (!patient) {
      setAppointmentFormError('Please register or select a patient before booking.');
      return;
    }
    if (isDoctorUnavailable(values.date)) { setAppointmentFormError('The doctor is marked unavailable on this date. Choose another day.'); return; }
    if (appointmentRows.some((item) => !['Cancelled', 'Rescheduled'].includes(item.status) && appointmentDate(item) === values.date && item.time === values.time)) {
      setAppointmentFormError('This date and time is already booked. Choose another slot.');
      return;
    }
    setSelectedScheduleDate(values.date);
    closeAppointmentRegistration();
    runAction(() => createAppointmentFor(values), `Appointment booked for ${patient.name} on ${formatDateLabel(values.date)} at ${values.time}.`);
  };

  const openPatientRegistration = () => { setIsPatientModalOpen(true); };

  const closePatientRegistration = () => { setPatientForm(emptyPatientForm); setIsPatientModalOpen(false); };

  const handlePatientSubmit = (values: PatientRegistrationValues, checkIn = false, payment?: { amount: number; method: 'Cash' | 'Instapay' | 'Card' }) => {
    return (async () => {
      try {
        const created = await createPatientApi(values);
        await refreshClinic();
        closePatientRegistration();
        if (checkIn) {
          const arrival = await checkInPatient(created.patient_code);
          await refreshClinic();
          setActiveNav('Dashboard');
          if (payment && payment.amount > 0) {
            try {
              const flow = await loadLiveFlow();
              const charge = flow?.consultationCharges.find((item) => item.appointmentId === arrival.appointment_code);
              if (!charge) throw new Error('Consultation charge is not available yet. Record it from the payment list.');
              await collectConsultation(charge, payment.amount, payment.method);
              await refreshClinic();
              showToast('Patient registered, checked in and payment recorded.');
            } catch (error) { showToast(errorMessage(error)); }
            return;
          }
          showToast('Patient registered and checked in.');
          return;
        }
        setActiveNav('Patients');
        setSelectedClinicalPatientId(created.patient_code);
        showToast(`${created.full_name} was registered successfully`);
      } catch (error) {
        showToast(errorMessage(error));
      }
    })();
  };

  const completeLogin = (result: LoginResult) => {
    setClinicRole(result.role);
    setAuthSession({ role: result.role, identifier: result.identifier, signedInAt: new Date().toISOString() });
    setWorkspaceRole(result.role);
    setAuthChecked(true);
    setActiveNav('Dashboard');
    void (async () => {
      try {
        const response = await getSettingsApi();
        const serverSettings = response.settings;
        activeDoctorName = serverSettings.doctor_name || DEFAULT_DOCTOR_NAME;
        setClinicSettings({
          clinicName: serverSettings.clinic_name || DEFAULT_CLINIC_SETTINGS.clinicName,
          doctorName: serverSettings.doctor_name || DEFAULT_CLINIC_SETTINGS.doctorName,
          phone: serverSettings.phone ?? '',
          address: serverSettings.address ?? '',
          consultationFee: Math.max(0, Number(serverSettings.consultation_fee) || 0),
        });
      } catch { /* keep the default clinic header */ }
      await refreshClinic().catch((error) => showToast(errorMessage(error)));
    })();
  };
  const logout = () => {
    if (activeNav === 'Doctor Workspace' && doctorDraftGuard.current && !doctorDraftGuard.current()) return;
    if (activeNav === 'Dental Chart' && chartDraftGuard.current && !chartDraftGuard.current()) return;
    void logoutApi().catch(() => undefined).finally(() => {
      if (authSession) clearDoctorDraft(authSession.identifier);
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
      disconnectDentalProRealtime();
      setAuthSession(null);
      setWorkspaceRole('doctor');
      setActiveNav('Dashboard');
      applyClinicSnapshot(EMPTY_SNAPSHOT);
    });
  };

  const noticeText = (en: string, ar: string) => language === 'ar' ? ar : en;
  const notices: ClinicNotice[] = [];
  if (workspaceRole === 'doctor') {
    for (const a of appointmentRows.filter((item) => appointmentDate(item) === dateKey() && ['Checked in', 'Waiting'].includes(item.status))) {
      notices.push({ id: `arrival:${a.id}:${a.status}`, kind: 'arrival', title: a.patient,
        detail: noticeText('Patient waiting for the doctor', 'مريض ينتظر الدكتور'),
        onOpen: () => { handleNavChange('Doctor Workspace'); setFocusedDoctorAppointment(a.id); } });
    }
  } else {
    for (const v of clinicalVisits.filter((item) => item.outcome === 'Continue treatment' && !item.nextAppointmentId && !item.nextAppointmentDate)) {
      notices.push({ id: `followup:${v.id}`, kind: 'booking', title: v.patientName,
        detail: noticeText('Next session needs booking', 'جلسة تكميلية تحتاج حجزًا'), onOpen: () => reopenFollowUpBooking(v) });
    }
    for (const p of receptionPlans.filter((item) => item.paid < item.total)) {
      notices.push({ id: `plan:${p.id}:${p.paid}`, kind: 'payment', title: p.patient,
        detail: noticeText('Doctor’s selected treatment · review payment', 'اختيار الطبيب · مراجعة التحصيل'),
        onOpen: () => { if (!handleNavChange('Dashboard')) return; setFocusedReceptionPlan(p.id); } });
    }
    for (const c of consultationCharges.filter((item) => item.paid < item.total)) {
      const p = patients.find((item) => item.id === c.patientId);
      if (p) notices.push({ id: `charge:${c.id}:${c.paid}`, kind: 'payment', title: p.name,
        detail: noticeText('Consultation fee to collect', 'رسوم كشف تحتاج تحصيلًا'),
        onOpen: () => { if (!handleNavChange('Clinical Records')) return; setSelectedClinicalPatientId(p.id); setPatientProfileTab('Financial Account'); } });
    }
    for (const c of absenceCases.filter((item) => !item.replacementAppointmentId || item.contactStatus !== 'Contacted')) {
      notices.push({ id: `absence:${c.id}:${c.contactStatus}`, kind: 'contact', title: c.patientName,
        detail: noticeText('Doctor absence · review replacement', 'غياب الطبيب · مراجعة الموعد البديل'),
        onOpen: () => handleNavChange('Doctor Availability') });
    }
    for (const r of recallTasks.filter((item) => item.status === 'Due' && item.dueDate <= dateKey())) {
      notices.push({ id: `recall:${r.id}`, kind: 'contact', title: r.patientName,
        detail: noticeText('Follow-up contact due', 'متابعة اتصال مستحقة'), onOpen: () => handleNavChange('Patient Recall') });
    }
  }

  if (!authChecked) return <main className="login-shell"><div className="login-form-panel"><div className="login-form-heading"><span className="login-overline light">{tr('CONNECTING')}</span><h2>{tr('Connecting to the clinic server')}</h2><p>{tr('Wait a moment while the local server answers.')}</p></div></div></main>;
  if (!authSession) return <LoginPage onLogin={completeLogin} clinicName={clinicSettings.clinicName} doctorName={clinicSettings.doctorName} />;

  return (
    <div className="app-frame">
      <a href="#main-content" className="dp-skip-link">{tr('Skip to main content')}</a>
      <aside className={`sidebar ${isMobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Smile size={21} strokeWidth={2.5} /></div>
          <div>
            <p className="brand-name">{tr('Dental')}<span>{tr('Pro')}</span></p>
            <p className="brand-subtitle">{tr('مساحة عمل العيادة')}</p>
          </div>
          <button className="mobile-close" aria-label={tr('Close navigation')} onClick={() => setIsMobileNavOpen(false)}><X size={18} /></button>
        </div>

        <div className="clinic-switcher">
          <div className="clinic-avatar">{tr('DA')}</div>
          <div className="clinic-meta"><strong>{tr(clinicSettings.clinicName || 'Dental Clinic')}</strong><span>{tr('عيادة واحدة · طبيب واحد')}</span></div>
          <ChevronDown size={15} className="muted-icon" />
        </div>

        <nav className="side-nav" aria-label={tr('Main navigation')}>
          <p className="nav-label">{tr('Workspace')}</p>
          {navItems.slice(0, 10).filter(({ label }) => canAccessNav(workspaceRole, label)).map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => handleNavChange(label)}>
              <Icon size={17} strokeWidth={activeNav === label ? 2.4 : 2} />
              <span>{tr(label)}</span>
              {label === 'Treatment Plans' && treatmentPlan.items.some((item) => item.status !== 'Completed') && <span className="nav-count">{tr(treatmentPlan.items.filter((item) => item.status !== 'Completed').length)}</span>}
              {label === 'Waiting List' && waitlistRows.some((item) => item.status === 'Waiting') && <span className="nav-count">{tr(waitlistRows.filter((item) => item.status === 'Waiting').length)}</span>}
            </button>
          ))}
          <p className="nav-label nav-label-lower">{tr('Management')}</p>
          {navItems.slice(10).filter(({ label }) => canAccessNav(workspaceRole, label)).map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${activeNav === label ? 'active' : ''}`} onClick={() => handleNavChange(label)}>
              <Icon size={17} strokeWidth={activeNav === label ? 2.4 : 2} />
              <span>{tr(label)}</span>
              {label === 'Doctor Availability' && absenceCases.some((item) => item.contactStatus !== 'Contacted') && <span className="nav-count absence-nav-count">{tr(absenceCases.filter((item) => item.contactStatus !== 'Contacted').length)}</span>}
              {label === 'Waiting List' && waitlistRows.some((item) => item.status === 'Waiting') && <span className="nav-count">{tr(waitlistRows.filter((item) => item.status === 'Waiting').length)}</span>}
              {label === 'Patient Communication' && <span className="nav-count">{tr(contactLogs.filter((item) => item.status === 'Contacted').length)}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-insight-card">
            <span className="sidebar-insight-kicker"><span className="pulse-dot" />  {tr('TODAY AT A GLANCE')}</span>
            <strong>{tr('One clinic. One clear view.')}</strong>
            <p>{tr('Keep appointments, patient follow-ups, and daily care in sync.')}</p>
            <button onClick={() => handleNavChange('Patient Communication')}>{tr('Review follow-ups')} <ArrowUpRight size={13} /></button>
          </div>
          <div className="profile-row">
            <div className="avatar avatar-doctor">{tr('DA')}</div>
            <div className="profile-meta"><strong>{tr(clinicSettings.doctorName)}</strong><span><span className="online-dot" />    {tr('ملف الطبيب الوحيد')}</span></div>
            <MoreHorizontal size={18} className="muted-icon" />
          </div>
        </div>
      </aside>

      {isMobileNavOpen && <button className="sidebar-overlay" aria-label={tr('Close navigation')} onClick={() => setIsMobileNavOpen(false)} />}

      <main className="main-content" id="main-content">
        <header className="topbar">
          <button className="mobile-menu" aria-label={tr('Open navigation')} onClick={() => setIsMobileNavOpen(true)}><Menu size={21} /></button>
          <div className={`search-wrap global-search-wrap ${searchOpen && searchTerm.trim() ? 'searching' : ''}`}>
            <Search size={17} />
            <input ref={searchInputRef} value={searchTerm} onFocus={() => setSearchOpen(true)} onChange={(event) => { setSearchTerm(event.target.value); setSearchOpen(true); }} placeholder={tr('Search patients, phone, appointments, plans...')} aria-label={tr('Search all clinic records')} aria-expanded={searchOpen && Boolean(searchTerm.trim())} />
            {searchTerm ? <button className="search-clear" aria-label={tr('Clear search')} onClick={() => { setSearchTerm(''); setSearchOpen(true); searchInputRef.current?.focus(); }}><X size={14} /></button> : <span className="shortcut">⌘ K</span>}
            {searchOpen && searchTerm.trim() && <div className="global-search-results">
              {globalSearchResults.patients.length > 0 && <div className="search-result-group"><span className="search-result-label">{tr('PATIENTS')}</span>{globalSearchResults.patients.map((patient) => <button key={patient.id} onMouseDown={(event) => event.preventDefault()} onClick={() => { if (!canAccessNav(workspaceRole, 'Patients')) { showToast('Your role cannot open patient records.'); return; } if (!handleNavChange('Clinical Records')) return; setSelectedClinicalPatientId(patient.id); setSearchTerm(''); setSearchOpen(false); }}><span className="search-result-icon patient"><UserRound size={15} /></span><span className="search-result-copy"><strong>{tr(patient.name)}</strong><small>{tr(patient.id)} · {tr(patient.phone)}</small></span><ArrowUpRight size={14} /></button>)}</div>}
              {globalSearchResults.appointments.length > 0 && <div className="search-result-group"><span className="search-result-label">{tr('APPOINTMENTS')}</span>{globalSearchResults.appointments.map((appointment) => <button key={appointment.id} onMouseDown={(event) => event.preventDefault()} onClick={() => { if (!canAccessNav(workspaceRole, 'Appointments')) { showToast('Your role cannot open appointments.'); return; } if (!handleNavChange('Appointments')) return; setSelectedScheduleDate(appointmentDate(appointment)); setSearchTerm(appointment.patient); setSearchOpen(false); }}><span className="search-result-icon appointment"><CalendarDays size={15} /></span><span className="search-result-copy"><strong>{tr(appointment.patient)}</strong><small>{tr(appointment.id)} · {tr(formatDateLabel(appointmentDate(appointment)))} · {tr(appointment.time)}</small></span><ArrowUpRight size={14} /></button>)}</div>}
              {globalSearchResults.hasPlan && <div className="search-result-group"><span className="search-result-label">{tr('TREATMENT PLAN')}</span><button onMouseDown={(event) => event.preventDefault()} onClick={() => { if (!handleNavChange('Treatment Plans')) return; setSearchTerm(''); setSearchOpen(false); }}><span className="search-result-icon plan"><ClipboardList size={15} /></span><span className="search-result-copy"><strong>{tr(treatmentPlan.patient)}</strong><small>{tr(treatmentPlan.id)} · {tr(treatmentPlan.status)}</small></span><ArrowUpRight size={14} /></button></div>}
              {!globalSearchResults.patients.length && !globalSearchResults.appointments.length && !globalSearchResults.hasPlan && <div className="search-no-results"><Search size={18} /><strong>{tr('No matching records')}</strong><span>{tr('Try a patient name, phone number, appointment ID, or treatment.')}</span></div>}
            </div>}
          </div>
          <div className="topbar-actions">
            <ServerConnectionBadge />
            <button type="button" className="lang-switch" onClick={toggleLanguage} aria-label={language === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'}>{language === 'ar' ? 'English' : 'العربية'}</button>
            {canManageAppointments(workspaceRole) && <button className="topbar-booking-button" onClick={() => openAppointmentRegistration()}><Plus size={16} /> <span>{tr('New appointment')}</span></button>}
            <ClinicNotifications key={`${authSession.identifier}:${workspaceRole}`} accountKey={`${authSession.identifier}:${workspaceRole}`} items={notices}/>
            <div className="header-divider" />
            <details className="account-dropdown"><summary className="user-menu" aria-label={tr('Account menu')}><div className="avatar avatar-doctor small">{tr(workspaceRole === 'doctor' ? 'DR' : 'RE')}</div><span>{tr(workspaceRole === 'doctor' ? clinicSettings.doctorName : 'الاستقبال')}</span></summary>
              <div className="account-dropdown-content"><strong>{tr(workspaceRole === 'doctor' ? clinicSettings.doctorName : 'الاستقبال')}</strong><small>{authSession.identifier}</small>
                {canAccessNav(workspaceRole, 'Settings') && <button onClick={(e) => { e.currentTarget.closest('details')?.removeAttribute('open'); handleNavChange('Settings'); }}>{tr('Settings')}</button>}
                <button onClick={() => logout()}>{tr('Sign out')}</button></div></details>
            <button className="icon-button" aria-label={tr('Sign out')} title={tr('Sign out')} onClick={logout}><LogOut size={16} /></button>
          </div>
        </header>

        <AnimatePresence mode="wait" initial={false}><motion.div key={activeNav} className="page-content" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: 'easeOut' }}>
          <section className="page-heading">
            <div>
              <div className="breadcrumb"><span>{tr('Clinic')}</span><span>/</span><strong>{tr(activeNav)}</strong></div>
              <h1>{tr(activeNav === 'Dashboard' ? ((workspaceRole === 'reception' ? tr('Good morning, front desk') : (language === 'ar' ? 'صباح الخير، ' : 'Good morning, ') + clinicSettings.doctorName)) : activeNav === 'Doctor Workspace' ? 'Clinical workspace' : activeNav)}</h1>
              <p>{tr(activeNav === 'Dashboard' ? (workspaceRole === 'reception' ? 'Your front desk overview — arrivals, appointments, and patient coordination.' : 'Here is what is happening across your clinic today.') : activeNav === 'Doctor Workspace' ? 'Patient queue, chairside notes, clinical alerts, and treatment decisions in one place.' : `Keep your ${activeNav.toLowerCase()} workflow moving with a clear view of today’s priorities.`)}</p>
            </div>
            <div className="heading-actions">
              <div className="session-role-chip"><span>{tr('Signed in')}</span><strong>{tr(workspaceRole === 'doctor' ? 'الطبيب / صاحب العيادة' : 'الاستقبال')}</strong></div>
              <button className="date-picker"><CalendarDays size={16} /><span>{tr(formatClinicDate(dateKey(), { day: '2-digit', month: 'short', year: 'numeric' }))}</span><ChevronDown size={15} /></button>
            </div>
          </section>

          {activeNav === 'Daily Closing' && <DailyActivityReport/>}
          {drawer && activeNav === 'Daily Closing' && <DailyDrawer drawer={drawer} onWithdraw={handleWithdrawal}/>}
          {workspaceRole === 'reception' && activeNav === 'Dashboard' && <ReceptionWorkspace
            focusedPlanId={focusedReceptionPlan}
            clinicalVisits={clinicalVisits} onScheduleFollowUp={reopenFollowUpBooking}
            patients={patients} appointments={appointmentRows.filter((a) => appointmentDate(a) === dateKey())}
            plans={receptionPlans} charges={consultationCharges} drawer={drawer} absences={doctorAbsences} absenceCases={absenceCases}
            recalls={recallTasks} labCases={labCases} inventory={inventoryItems} cycles={sterilizationCycles}
            onRegister={openPatientRegistration} onNavigate={handleNavChange} onWithdraw={handleWithdrawal}
            onOpenInventory={(tab) => { handleNavChange('Inventory & Sterilization'); setInventoryTab(tab); }}
            onOpenSchedule={(date) => { setSelectedScheduleDate(date); handleNavChange('Appointments'); }}
            onOpenPatient={(id) => { setSelectedClinicalPatientId(id); handleNavChange('Clinical Records'); }}
            onOpenAccount={(id) => { if (!handleNavChange('Clinical Records')) return; setSelectedClinicalPatientId(id); setPatientProfileTab('Financial Account'); }}
            onCheckIn={async (id) => { await checkInPatient(id); await refreshClinic(); }}
            onCheckInAppointment={async (id) => { await setAppointmentStatusApi(id, 'Checked in'); await refreshClinic(); }}
            onReturnToDoctor={async (id) => { await setAppointmentStatusApi(id, 'In consultation'); await refreshClinic(); }}
            onCollectCharge={async (charge, amount, method) => { await collectConsultation(charge, amount, method); await refreshClinic(); }}
            onCollect={async (id, amount, method, itemId) => { await collectReceptionPlan(id, amount, method, itemId); await refreshClinic(); }} />}
          {activeNav === 'Dental Chart' ? (
            <PatientDentalChart patients={patients} patientId={selectedClinicalPatientId} onPatientChange={setSelectedClinicalPatientId} draftGuard={chartDraftGuard}/>
          ) : activeNav === 'Clinic Insights' ? (
            <ClinicInsightsPanel appointments={appointmentRows} recallTasks={recallTasks} labCases={labCases} inventoryItems={inventoryItems} cycles={sterilizationCycles} onNavigate={handleNavChange} />
          ) : activeNav === 'Patients' ? (
            <PatientDirectory patients={patients} accountEntries={patientLedgerEntries} canRegister={canRegisterPatients(workspaceRole)} showBalances={canCollectPayments(workspaceRole) || canViewFinancialLedger(workspaceRole)} searchTerm={searchTerm} onOpenPatient={(patient) => { setSelectedClinicalPatientId(patient.id); setActiveNav('Clinical Records'); }} onAddPatient={openPatientRegistration} />
          ) : activeNav === 'Appointments' ? (
            followUpContext ? <CareBookingPage key={followUpContext.caseId ?? followUpContext.visitId} patientName={followUpContext.patientName} reference={followUpContext.previousAppointmentId} treatment={followUpContext.treatment} recommendation={followUpContext.recommendation} earliest={followUpContext.recommendedStart} mode={followUpContext.kind === 'absence' ? 'absence' : 'follow-up'} absences={doctorAbsences} onCancel={() => { if (followUpContext.kind === 'absence') setActiveNav('Doctor Availability'); if (followUpContext.returnToStalled) setActiveNav('Stalled Cases'); setFollowUpContext(null); }} onBook={bookFollowUpAppointment} /> : <AppointmentsPanel canManageAppointments={canManageAppointments(workspaceRole)} appointments={filteredAppointments} selectedDate={selectedScheduleDate} onSelectDate={setSelectedScheduleDate} onAction={showToast} onMove={moveAppointment} onEdit={openAppointmentEditor} onAdd={openAppointmentRegistration} onStatusChange={updateAppointmentStatus} clinicalVisits={clinicalVisits} onScheduleFollowUp={reopenFollowUpBooking} absences={doctorAbsences} onOpenAvailability={() => handleNavChange('Doctor Availability')} />
          ) : activeNav === 'Waiting List' ? (
            <WaitlistRecoveryPanel patients={patients} appointments={appointmentRows} waitlist={waitlistRows} absences={doctorAbsences} onAdd={addWaitlistRequest} onBook={bookWaitlistRequest} onRemove={(id) => runAction(() => removeWaitlistEntry(id), 'Waiting-list request removed.')} />
          ) : activeNav === 'Clinical Records' ? (
            <ClinicalRecordsPanel profileTab={patientProfileTab} onProfileTabChange={setPatientProfileTab} prescriptions={prescriptions} patients={patients} visits={clinicalVisits} appointments={appointmentRows} absenceCases={absenceCases} initialSelectedPatientId={selectedClinicalPatientId} onScheduleFollowUp={reopenFollowUpBooking} onNavigate={handleNavChange} treatmentPlan={treatmentPlan} accountEntries={patientLedgerEntries} canEditCharges={workspaceRole === 'doctor'} canCollect={canCollectPayments(workspaceRole)} onAddCharge={addPatientAccountCharge} onAddPayment={addPatientAccountPayment} onAddRefund={addPatientAccountRefund} onSelectedPatientChange={setSelectedClinicalPatientId} documents={patientDocuments} onUploadDocument={uploadPatientDocument} onRemoveDocument={removePatientDocument} />
          ) : activeNav === 'Patient Recall' ? (
            <PatientRecallPanel tasks={recallTasks} patients={patients} visits={clinicalVisits} onChange={updateRecallTasks} onOpenPatient={(patientId) => { setSelectedClinicalPatientId(patientId); handleNavChange('Clinical Records'); }} onBook={bookRecallAppointment} />
          ) : activeNav === 'Stalled Cases' ? (
            <StalledCasesPanel onOpenPatient={(id) => { setSelectedClinicalPatientId(id); handleNavChange('Clinical Records'); }}
              onBook={openStalledBooking} onContact={async (id, reached, channel) => { await logContact(`stalled:${id}`, reached, channel); }}/>
          ) : activeNav === 'Prescriptions' ? (
            <PrescriptionsPanel patients={patients} visits={clinicalVisits} selectedPatientId={selectedClinicalPatientId} prescriptions={prescriptions} role={workspaceRole} onChange={updatePrescriptions} onAction={showToast} />
          ) : activeNav === 'Lab Cases' ? (
            <LabManagementPanel patients={patients} visits={clinicalVisits} selectedPatientId={selectedClinicalPatientId} cases={labCases} role={workspaceRole} onChange={updateLabCases} />
          ) : activeNav === 'Inventory & Sterilization' ? (
            <InventorySterilizationPanel initialTab={inventoryTab} items={inventoryItems} movements={inventoryMovements} cycles={sterilizationCycles} role={workspaceRole} onItemsChange={updateInventoryItems} onMovementsChange={updateInventoryMovements} onCyclesChange={updateSterilizationCycles} />
          ) : activeNav === 'Patient Communication' ? (
            <PatientCommunicationPanel patients={patients} appointments={appointmentRows} cases={absenceCases} waitlist={waitlistRows} contactLogs={contactLogs} onLog={logContactAttempt} onAbsenceContact={markAbsencePatientContact} />
          ) : activeNav === 'Daily Closing' ? (
            <DailyClosingPanel canRecordExpenses={canRecordExpenses(workspaceRole)} entries={financeEntries} closings={dailyClosings} drawer={drawer} onAddEntry={addFinanceEntry} onCloseDay={closeBusinessDay} />
          ) : activeNav === 'Doctor Workspace' ? (
            <DoctorWorkspace key={authSession.identifier} draftScope={authSession.identifier} plans={receptionPlans} charges={consultationCharges} draftGuard={doctorDraftGuard} focusedAppointmentId={focusedDoctorAppointment} onClearFocus={() => setFocusedDoctorAppointment('')} appointments={appointmentRows.filter((item) => !['Cancelled', 'Rescheduled', 'Needs reschedule'].includes(item.status) && appointmentDate(item) === dateKey())} patients={patients} treatmentPlan={treatmentPlan} clinicalVisits={clinicalVisits} onOpenPatient={(id) => { setSelectedClinicalPatientId(id); handleNavChange('Clinical Records'); }} onOpenChart={(id) => { setSelectedClinicalPatientId(id); handleNavChange('Dental Chart'); }} onOpenTreatmentPlan={(id) => { setSelectedClinicalPatientId(id); handleNavChange('Treatment Plans'); }} onRecordAnesthesia={async (id, at) => { await recordAnesthesia(id, at); await refreshClinic(); showToast('Anesthesia time recorded.'); }} onSaveVisit={saveClinicalVisit} onPauseVisit={pauseDoctorVisit} onFinishVisit={finishDoctorVisit} onStatusChange={updateAppointmentStatus} onSendPlan={async (id, options, selected, minimum, additional) => { await sendPatientTreatmentOptions(id, options, selected, minimum, additional); await refreshClinic(); showToast('Treatment plan sent to reception.'); }} onNavigate={handleNavChange} onAction={showToast} />
          ) : activeNav === 'Doctor Availability' ? (
            <DoctorAbsencePanel doctorName={clinicSettings.doctorName} absences={doctorAbsences} cases={absenceCases} focusedAbsenceId={focusedAbsenceId} onCreateAbsence={createDoctorAbsence} onArrange={openAbsenceBooking} onContact={markAbsencePatientContact} onAction={showToast} />
          ) : activeNav === 'Finance' ? (
            <FinancePanel entries={financeEntries} onAction={showToast} onNavigate={handleNavChange} />
          ) : activeNav === 'Settings' ? (
            <ClinicSettingsPanel
              settings={clinicSettings}
              driveOauthNotice={driveOauthNotice}
              onClearDriveOauthNotice={() => setDriveOauthNotice(null)}
              onSave={(next) => { void (async () => { try { const response = await updateSettingsApi({ clinic_name: next.clinicName, doctor_name: next.doctorName, phone: next.phone, address: next.address, consultation_fee: String(next.consultationFee) }); const saved = response.settings; activeDoctorName = saved.doctor_name || DEFAULT_DOCTOR_NAME; setClinicSettings({ clinicName: saved.clinic_name || next.clinicName, doctorName: saved.doctor_name || next.doctorName, phone: saved.phone ?? '', address: saved.address ?? '', consultationFee: Math.max(0, Number(saved.consultation_fee) || 0) }); showToast('Single-clinic settings saved on the clinic server.'); } catch (error) { showToast(errorMessage(error)); } })(); }}
            />
          ) : activeNav === 'Treatment Plans' ? (
            <>
              {workspaceRole === 'doctor' && <div className="care-filters treatment-view-tabs" aria-label={tr('Treatment Plans')}>
                <button aria-pressed={treatmentPlanView === 'notes'} onClick={() => setTreatmentPlanView('notes')}>{tr('Visit notes')}</button>
                <button aria-pressed={treatmentPlanView === 'procedures'} onClick={() => setTreatmentPlanView('procedures')}>{tr('Treatment procedures & pricing')}</button>
              </div>}
              {workspaceRole === 'doctor' && treatmentPlanView === 'notes' ?
                <PatientTreatmentNotes patients={patients} initialPatientId={selectedClinicalPatientId} onPatientChange={setSelectedClinicalPatientId} onSaved={refreshClinic} onOpenPatient={(id) => { setSelectedClinicalPatientId(id); handleNavChange('Clinical Records'); }}/> :
                <TreatmentPlanPanel plan={treatmentPlan} role={workspaceRole} consultationFee={clinicSettings.consultationFee} onUpdate={updateTreatmentPlan} onPayment={recordTreatmentPayment} onAction={showToast} />}
            </>
          ) : (
            workspaceRole === 'reception' ? null : <DashboardPanel doctorName={clinicSettings.doctorName} financeEntries={financeEntries} activePatientTab={activePatientTab} setActivePatientTab={setActivePatientTab} onAction={showToast} selectedRecord={selectedRecord} selectedTooth={selectedTooth} onSelectTooth={setSelectedTooth} totalPatients={patients.length} appointments={appointmentRows} patients={patients} treatmentPlan={treatmentPlan} workspaceRole={workspaceRole} onRegisterPatient={openPatientRegistration} onNavigate={handleNavChange} onStatusChange={updateAppointmentStatus} selectedScheduleDate={selectedScheduleDate} onSelectScheduleDate={setSelectedScheduleDate} onMoveAppointment={moveAppointment} onEditAppointment={openAppointmentEditor} onAddAppointment={openAppointmentRegistration} clinicalVisits={clinicalVisits} absences={doctorAbsences} waitlist={waitlistRows} absenceCases={absenceCases} recallTasks={recallTasks} labCases={labCases} inventoryItems={inventoryItems} sterilizationCycles={sterilizationCycles} />
          )}
        </motion.div></AnimatePresence>
      </main>

      {isPatientModalOpen && <PatientRegistrationModal form={patientForm} initialCheckIn={workspaceRole === 'reception' && activeNav === 'Dashboard'} consultationFee={clinicSettings.consultationFee} onClose={closePatientRegistration} onSubmit={handlePatientSubmit} />}
      {isAppointmentModalOpen && <AppointmentRegistrationModal patients={patients} form={appointmentForm} error={appointmentFormError} onClose={closeAppointmentRegistration} onSubmit={handleAppointmentSubmit} />}
      {editingAppointment && <AppointmentEditModal appointment={editingAppointment} form={appointmentEditForm} onClose={closeAppointmentEditor} onSubmit={handleAppointmentEditSubmit} onCancel={cancelAppointment} />}
      {appointmentConflict && <AppointmentConflictDialog source={appointmentConflict.source} target={appointmentConflict.target} absences={doctorAbsences}
        onClose={() => setAppointmentConflict(null)} onResolve={async (date, time) => {
          await resolveAppointmentConflict(appointmentConflict.source.id, appointmentConflict.target.id, date, time,
            appointmentDate(appointmentConflict.source), appointmentConflict.source.time, appointmentDate(appointmentConflict.target), appointmentConflict.target.time);
          await refreshClinic().catch(() => undefined);
          setSelectedScheduleDate(appointmentDate(appointmentConflict.target));
          setAppointmentConflict(null);
          showToast('Both appointments were rescheduled.');
        }} />}
      {toast && <div className="toast"><CheckCircle2 size={17} /><span>{tr(toast)}</span></div>}
      <ToastContainer />
    </div>
  );
}

function ClinicSettingsPanel({
  settings,
  driveOauthNotice,
  onClearDriveOauthNotice,
  onSave,
}: {
  settings: ClinicSettings;
  driveOauthNotice?: { tone: 'ok' | 'error'; text: string } | null;
  onClearDriveOauthNotice?: () => void;
  onSave: (settings: ClinicSettings) => void;
}) {
  const [draft, setDraft] = useState<ClinicSettings>(settings);
  const [saved, setSaved] = useState(false);
  useEffect(() => setDraft(settings), [settings]);
  const update = (key: keyof ClinicSettings, value: string | number) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setSaved(false);
  };
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.clinicName.trim() || !draft.doctorName.trim()) return;
    onSave({ ...draft, clinicName: draft.clinicName.trim(), doctorName: draft.doctorName.trim(), consultationFee: Math.max(0, Number(draft.consultationFee) || 0) });
    setSaved(true);
  };
  const roleRows: Array<{ role: string; access: string; detail: string }> = [
    { role: 'Doctor / Clinic Owner', access: 'Full access', detail: 'The single doctor is also the clinic owner and manager. Full clinical and administrative access, including clinic settings, staff permissions, appointments, expenses, complete financial ledger, reports and daily closing.' },
    { role: 'Receptionist', access: 'Front desk access', detail: 'Patient registration, appointment booking and rescheduling, waiting list, patient communication, treatment payment collection and daily cash count. No editing clinical notes, recording expenses or viewing the full financial ledger.' },
  ];
  return <section className="clinic-module clinic-settings-module">
    <div className="module-hero settings-hero"><div><span className="eyebrow">{tr('ONE CLINIC · ONE DOCTOR')}</span><h2>{tr('Clinic setup & access control')}</h2><p>{tr('One clinic profile, one treating doctor, and the doctor/owner has full control while the receptionist handles front-desk operations.')}</p><div className="module-hero-tags"><span><UserCheck size={13}/>    {tr('ملف الطبيب الوحيد')}</span><span><Lock size={13}/>  {tr('Role-based views')}</span><span><Banknote size={13}/>  {tr('EGP finance')}</span></div></div><div className="settings-hero-mark"><Stethoscope size={33}/><strong>{tr('1 clinic')}</strong><small>{tr('1 doctor')}</small></div></div>
    <div className="settings-grid">
      <section className="panel module-panel settings-form-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('CLINIC IDENTITY')}</span><h3>{tr('Clinic & doctor profile')}</h3><p>{tr('This system is configured for one physical clinic and one doctor only.')}</p></div><span className="module-count-pill success">{tr('Single clinic')}</span></div>
        <form className="clinic-settings-form" onSubmit={submit}>
          <label><span>{tr('Clinic name')}</span><input value={draft.clinicName} onChange={(event) => update('clinicName', event.target.value)} placeholder={tr('Clinic name')} required/></label>
          <label><span>{tr('Doctor name')}</span><input value={draft.doctorName} onChange={(event) => update('doctorName', event.target.value)} placeholder={tr('Doctor name')} required/></label>
          <label><span>{tr('Clinic phone')}</span><input value={draft.phone} onChange={(event) => update('phone', event.target.value)} placeholder="+20 ..." inputMode="tel"/></label>
          <label><span>{tr('Clinic address')}</span><input value={draft.address} onChange={(event) => update('address', event.target.value)} placeholder={tr('Clinic address')}/></label>
          <div className="settings-finance-fields"><label><span>{tr('Consultation fee (EGP)')}</span><input type="number" min="0" step="0.01" value={draft.consultationFee} onChange={(event) => update('consultationFee', Number(event.target.value))} placeholder="0.00"/></label><div className="settings-fixed-field"><span>{tr('Currency')}</span><strong>{tr('EGP · Egyptian Pound')}</strong><small>{tr('One currency across all clinic financial records.')}</small></div></div>
          <div className="settings-fixed-row"><div><CalendarDays size={17}/><span><strong>{tr('Date & time')}</strong><small>{tr('Egypt · Africa/Cairo · dd MMM yyyy')}</small></span></div><span className="fixed-chip">{tr('Fixed')}</span></div>
          <div className="settings-fixed-row"><div><Stethoscope size={17}/><span><strong>{tr('Clinic structure')}</strong><small>{tr('Exactly one clinic · exactly one doctor · no branches or doctor selector')}</small></span></div><span className="fixed-chip">1 + 1</span></div>
          <div className="settings-save-row"><span>{saved ? <><CheckCircle2 size={15}/>  {tr('Saved successfully')}</> : 'Changes update the clinic header and doctor schedule.'}</span><button className="primary-button" type="submit"><Save size={15}/>  {tr('Save clinic settings')}</button></div>
        </form>
      </section>
      <section className="panel module-panel permissions-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('ACCESS POLICY')}</span><h3>{tr('Role permissions')}</h3><p>{tr('Each staff member sees only the workspace needed for their job.')}</p></div><span className="module-count-pill">{tr('2 roles')}</span></div>
        <div className="permission-role-list">{roleRows.map((row, index) => <article className="permission-role-card" key={row.role} style={{ animationDelay: `${index * 55}ms` }}><span className={`permission-role-icon role-${index}`}><>{index === 0 ? <Stethoscope size={17}/> : <Users size={17}/>}</></span><div><strong>{tr(row.role)}</strong><small>{tr(row.detail)}</small></div><span className="permission-access-pill">{tr(row.access)}</span></article>)}</div>
        <div className="permissions-footnote"><AlertCircle size={15}/><span>{tr('The clinic server enforces these role permissions on every request; menu visibility is only a convenience.')}</span></div>
      </section>
    </div>
    <BackupAndDrivePanel oauthNotice={driveOauthNotice} onClearOauthNotice={onClearDriveOauthNotice}/>
    <ReceptionAccounts/>
  </section>;
}

type DashboardPanelProps = {
  doctorName: string;
  financeEntries: FinanceEntry[];
  activePatientTab: string;
  setActivePatientTab: (tab: string) => void;
  onAction: (message: string) => void;
  selectedRecord: ToothRecord;
  selectedTooth: number;
  onSelectTooth: (number: number) => void;
  totalPatients: number;
  appointments: Appointment[];
  patients: Patient[];
  treatmentPlan: TreatmentPlan;
  workspaceRole: WorkspaceRole;
  onRegisterPatient: () => void;
  onNavigate: (label: string) => void;
  onStatusChange: (appointmentId: string, status: AppointmentStatus) => void;
  selectedScheduleDate: string;
  onSelectScheduleDate: (date: string) => void;
  onMoveAppointment: (appointmentId: string, nextDate: string, nextTime: string) => boolean;
  onEditAppointment: (appointment: Appointment) => void;
  onAddAppointment: (date?: string, time?: string) => void;
  clinicalVisits: ClinicalVisit[];
  absences: DoctorAbsence[];
  waitlist: WaitlistRequest[];
  absenceCases: AbsenceRebookingCase[];
  recallTasks: RecallTask[];
  labCases: LabCase[];
  inventoryItems: InventoryItem[];
  sterilizationCycles: SterilizationCycle[];
};

function dashboardWeekStart(value: string) {
  const parsed = new Date(`${value}T12:00:00`);
  const mondayOffset = (parsed.getDay() + 6) % 7;
  return addDaysToDateKey(value, -mondayOffset);
}

function DashboardDropCell({ date, time, appointments, selected, canManage, onSelectDate, onAdd, onEdit }: {
  date: string;
  time: string;
  appointments: Appointment[];
  selected: boolean;
  canManage: boolean;
  onSelectDate: (date: string) => void;
  onAdd: (date?: string, time?: string) => void;
  onEdit: (appointment: Appointment) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `dashboard-cell:${date}:${time}`, data: { date, time } });
  return <div ref={setNodeRef} className={`dashboard-drop-cell ${selected ? 'selected-day-cell' : ''} ${isOver ? 'dashboard-cell-over' : ''}`}>
    {appointments.map((appointment) => <DashboardDraggableAppointment key={appointment.id} appointment={appointment} canManage={canManage} onEdit={onEdit} onSelectDate={onSelectDate} />)}
    {!appointments.length && <button type="button" className="dashboard-empty-slot" onClick={() => { onSelectDate(date); if (canManage) onAdd(date, time); }} aria-label={`Add an appointment on ${formatDateLabel(date)} at ${time}`}>{canManage ? <Plus size={13}/> : <span />}</button>}
  </div>;
}

function DashboardDraggableAppointment({ appointment, canManage, onEdit, onSelectDate }: { appointment: Appointment; canManage: boolean; onEdit: (appointment: Appointment) => void; onSelectDate: (date: string) => void }) {
  const disabled = !canManage || appointment.status === 'Needs reschedule' || ['Completed', 'Cancelled', 'Rescheduled'].includes(appointment.status);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `dashboard-${appointment.id}`,
    disabled,
    data: { appointmentId: appointment.id, date: appointmentDate(appointment), time: appointment.time },
  });
  const initials = appointment.patient.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  return <button
    ref={setNodeRef}
    type="button"
    className={`dashboard-event ${appointment.accent} ${isDragging ? 'dragging' : ''}`}
    style={{ transform: CSS.Translate.toString(transform) }}
    title={`${appointment.patient} · ${appointment.treatment} · ${appointment.time}${disabled ? '' : ' · Drag to reschedule'}`}
    {...attributes}
    {...listeners}
    onClick={() => { onSelectDate(appointmentDate(appointment)); onEdit(appointment); }}
  >
    <span className="dashboard-event-time">{tr(appointment.time)}</span>
    <span className="dashboard-event-patient"><i>{tr(initials)}</i><strong>{tr(appointment.patient)}</strong></span>
    <small>{tr(appointment.treatment)}</small>
  </button>;
}

function DashboardWeeklySchedule({ appointments, selectedDate, onSelectDate, canManage, onMove, onEdit, onAdd, onOpenSchedule }: {
  appointments: Appointment[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  canManage: boolean;
  onMove: (appointmentId: string, nextDate: string, nextTime: string) => boolean;
  onEdit: (appointment: Appointment) => void;
  onAdd: (date?: string, time?: string) => void;
  onOpenSchedule: () => void;
}) {
  const [weekStart, setWeekStart] = useState(() => dashboardWeekStart(selectedDate));
  const [draggedAppointment, setDraggedAppointment] = useState<Appointment | null>(null);
  useEffect(() => setWeekStart(dashboardWeekStart(selectedDate)), [selectedDate]);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 7 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 170, tolerance: 7 } }),
    useSensor(KeyboardSensor),
  );
  const days = Array.from({ length: 7 }, (_, index) => addDaysToDateKey(weekStart, index));
  const timeSlots = CLINIC_TIME_SLOTS;
  const visibleAppointments = appointments.filter((item) => days.includes(appointmentDate(item)) && !['Cancelled', 'Rescheduled', 'Needs reschedule'].includes(item.status));
  const weekEnd = days[6];
  const moveWeek = (amount: number) => { const next = addDaysToDateKey(weekStart, amount * 7); setWeekStart(next); onSelectDate(next); };
  const activeDay = selectedDate >= weekStart && selectedDate <= weekEnd ? selectedDate : dateKey();
  const selectedAppointments = visibleAppointments.filter((item) => appointmentDate(item) === activeDay);
  const monthLabel = formatClinicDate(`${weekStart.slice(0, 7)}-01`, { month: 'long', year: 'numeric' });
  return <section className="dashboard-schedule-card">
    <div className="dashboard-schedule-header">
      <div><span className="section-kicker">{tr('YOUR CLINIC CALENDAR')}</span><h2>{tr('Weekly schedule')}</h2><p>{tr(monthLabel)} · {tr(visibleAppointments.length)}  {tr('scheduled visits this week')}</p></div>
      <div className="dashboard-calendar-actions">
        <button type="button" className="week-today-button" onClick={() => { setWeekStart(dashboardWeekStart(dateKey())); onSelectDate(dateKey()); }}>{tr('Today')}</button>
        <button type="button" className="week-icon-button" aria-label={tr('Previous week')} onClick={() => moveWeek(-1)}><ChevronLeft size={17}/></button>
        <button type="button" className="week-icon-button" aria-label={tr('Next week')} onClick={() => moveWeek(1)}><ChevronRight size={17}/></button>
        <button type="button" className="week-icon-button" title={tr('Open full calendar')} onClick={onOpenSchedule}><SlidersHorizontal size={16}/></button>
      </div>
    </div>
    <div className="dashboard-week-range">{tr(formatClinicDate(weekStart, { day: '2-digit', month: 'short' }))} — {tr(formatClinicDate(weekEnd, { day: '2-digit', month: 'short', year: 'numeric' }))}<span><i/>  {tr('Drag appointments to move them')}</span></div>
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={(event) => {
        const id = String(event.active.data.current?.appointmentId ?? '').replace('dashboard-', '');
        setDraggedAppointment(appointments.find((item) => item.id === id) ?? null);
      }}
      onDragCancel={() => setDraggedAppointment(null)}
      onDragEnd={(event: DragEndEvent) => {
        const id = String(event.active.data.current?.appointmentId ?? '');
        const target = event.over?.data.current as { date?: string; time?: string } | undefined;
        if (id && target?.date && target.time && canManage) { const moved = onMove(id, target.date, target.time); if (moved) onSelectDate(target.date); }
        setDraggedAppointment(null);
      }}
    >
      <div className="dashboard-week-grid-wrap">
        <div className="dashboard-week-grid">
          <div className="dashboard-week-corner">{tr('CAIRO')}</div>
          {days.map((day) => {
            const isToday = day === dateKey();
            const isSelected = day === activeDay;
            const count = visibleAppointments.filter((item) => appointmentDate(item) === day).length;
            return <button type="button" className={`dashboard-day-head ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`} key={day} onClick={() => onSelectDate(day)}>
              <span>{tr(formatClinicDate(day, { weekday: 'short' }))}</span><strong>{tr(formatClinicDate(day, { day: 'numeric' }))}</strong><small>{tr(count ? `${count} visits` : 'مفتوح')}</small>
            </button>;
          })}
          {timeSlots.map((slot) => <div className="dashboard-time-row" key={slot}>
            <div className="dashboard-time-label">{tr(slot.replace(':00', ''))}</div>
            {days.map((day) => {
              const items = visibleAppointments.filter((item) => appointmentDate(item) === day && item.time === slot);
              return <DashboardDropCell key={`${day}-${slot}`} date={day} time={slot} appointments={items} selected={day === activeDay} canManage={canManage} onSelectDate={onSelectDate} onAdd={onAdd} onEdit={onEdit} />;
            })}
          </div>)}
        </div>
      </div>
      <DragOverlay dropAnimation={{ duration: 170, easing: 'cubic-bezier(.2,.8,.2,1)' }}>
        {draggedAppointment ? <div className={`dashboard-event dashboard-event-overlay ${draggedAppointment.accent}`}><span className="dashboard-event-time">{tr(draggedAppointment.time)}</span><strong>{tr(draggedAppointment.patient)}</strong><small>{tr(draggedAppointment.treatment)}</small></div> : null}
      </DragOverlay>
    </DndContext>
    <div className="dashboard-calendar-footer">
      <div className="calendar-status-legend"><span><i className="legend-teal"/>    {tr('مؤكد')}</span><span><i className="legend-gold"/>  {tr('Needs attention')}</span><span><i className="legend-blue"/>    {tr('تحت العلاج')}</span></div>
      <button type="button" onClick={() => { onSelectDate(activeDay); onOpenSchedule(); }}>{tr('Open full schedule')} <ArrowUpRight size={14}/></button>
    </div>
    <div className="dashboard-selected-day-strip">
      <div><span className="section-kicker">{tr('SELECTED DAY')}</span><strong>{tr(formatClinicDate(activeDay, { weekday: 'long', day: '2-digit', month: 'long' }))}</strong></div>
      <span>{tr(selectedAppointments.length)}  {tr('appointments')}</span>
      {canManage && <button type="button" className="dashboard-mini-add" onClick={() => { onSelectDate(activeDay); onAdd(); }}><Plus size={14}/>  {tr('Add visit')}</button>}
    </div>
  </section>;
}

function DashboardMetric({ label, value, detail, icon, tone, spark }: { label: string; value: string; detail: string; icon: React.ReactNode; tone: string; spark: string }) {
  return <article className="dashboard-metric-card">
    <div className={`dashboard-metric-icon ${tone}`}>{tr(icon)}</div>
    <div className="dashboard-metric-copy"><span>{tr(label)}</span><strong>{tr(value)}</strong><small>{tr(detail)}</small></div>
    <div className={`dashboard-metric-spark ${tone}`} aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>
  </article>;
}

function shiftMonthKey(value: string, offset: number) {
  const [year, month] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1 + offset, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

function DashboardAppointmentStatistics({ appointments }: { appointments: Appointment[] }) {
  const currentMonth = dateKey().slice(0, 7);
  const monthItems = appointments.filter((item) => appointmentDate(item).slice(0, 7) === currentMonth);
  const totals = {
    all: monthItems.length,
    cancelled: monthItems.filter((item) => item.status === 'Cancelled').length,
    rescheduled: monthItems.filter((item) => ['Rescheduled', 'Needs reschedule'].includes(item.status)).length,
    completed: monthItems.filter((item) => item.status === 'Completed').length,
  };
  const inCareStatuses: AppointmentStatus[] = ['Checked in', 'Waiting', 'In consultation', 'Plan sent', 'Payment pending', 'In treatment', 'Awaiting return'];
  const months = Array.from({ length: 12 }, (_, index) => shiftMonthKey(currentMonth, index - 11)).map((month) => {
    const rows = appointments.filter((item) => appointmentDate(item).slice(0, 7) === month);
    return {
      month,
      label: formatClinicDate(`${month}-01`, { month: 'short' }),
      completed: rows.filter((item) => item.status === 'Completed').length,
      inCare: rows.filter((item) => inCareStatuses.includes(item.status)).length,
      booked: rows.filter((item) => ['Confirmed', 'Pending'].includes(item.status)).length,
      total: rows.length,
    };
  });
  const maxTotal = Math.max(1, ...months.map((item) => item.completed + item.inCare + item.booked));
  return <section className="dashboard-analytics-card dashboard-appointment-statistics">
    <div className="dashboard-card-heading"><div><span className="section-kicker">{tr('CLINIC ACTIVITY')}</span><h2>{tr('Appointment statistics')}</h2><p>{tr('Real appointment activity · Last 12 months')}</p></div><span className="dashboard-period-chip">{tr('Monthly view')}</span></div>
    <div className="dashboard-stat-pills">
      <div><i className="stat-dot all"/><span>{tr('All appointments')}</span><strong>{tr(formatClinicNumber(totals.all))}</strong></div>
      <div><i className="stat-dot cancelled"/><span>{tr('ملغي')}</span><strong>{tr(formatClinicNumber(totals.cancelled))}</strong></div>
      <div><i className="stat-dot rescheduled"/><span>{tr('أُعيدت جدولته')}</span><strong>{tr(formatClinicNumber(totals.rescheduled))}</strong></div>
      <div><i className="stat-dot completed"/><span>{tr('مكتمل')}</span><strong>{tr(formatClinicNumber(totals.completed))}</strong></div>
    </div>
    <div className="dashboard-chart-area" role="img" aria-label={tr('Stacked monthly appointment chart showing completed, in-care and booked appointments')}>
      <div className="dashboard-chart-y-axis"><span>{tr(maxTotal)}</span><span>{tr(Math.round(maxTotal * .66))}</span><span>{tr(Math.round(maxTotal * .33))}</span><span>0</span></div>
      <div className="dashboard-chart-plot">
        <div className="dashboard-chart-gridlines"><i/><i/><i/><i/></div>
        <div className="dashboard-month-bars">{months.map((month) => {
          const completedHeight = month.completed / maxTotal * 100;
          const inCareHeight = month.inCare / maxTotal * 100;
          const bookedHeight = month.booked / maxTotal * 100;
          return <div className="dashboard-month-column" key={month.month} title={`${month.label}: ${month.total} appointments`}>
            <div className="dashboard-month-bar" style={{ height: `${Math.max(4, (completedHeight + inCareHeight + bookedHeight))}%` }}>
              <motion.span className="bar-segment completed" initial={{ height: 0 }} animate={{ height: `${completedHeight}%` }} transition={{ duration: .55, ease: 'easeOut' }}/>
              <motion.span className="bar-segment in-care" initial={{ height: 0 }} animate={{ height: `${inCareHeight}%` }} transition={{ duration: .55, delay: .04, ease: 'easeOut' }}/>
              <motion.span className="bar-segment booked" initial={{ height: 0 }} animate={{ height: `${bookedHeight}%` }} transition={{ duration: .55, delay: .08, ease: 'easeOut' }}/>
            </div>
            <span className="dashboard-month-label">{tr(month.label)}</span>
          </div>;
        })}</div>
      </div>
    </div>
    <div className="dashboard-chart-legend"><span><i className="legend-completed"/>    {tr('مكتمل')}</span><span><i className="legend-in-care"/>    {tr('تحت العلاج')}</span><span><i className="legend-booked"/>    {tr('محجوز')}</span></div>
  </section>;
}

function DashboardMiniCalendar({ appointments, selectedDate, onSelectDate, onAdd, canManage }: {
  appointments: Appointment[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onAdd: (date?: string, time?: string) => void;
  canManage: boolean;
}) {
  const [visibleMonth, setVisibleMonth] = useState(() => selectedDate.slice(0, 7));
  useEffect(() => setVisibleMonth(selectedDate.slice(0, 7)), [selectedDate]);
  const [year, month] = visibleMonth.split('-').map(Number);
  const firstWeekday = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: Array<number | null> = [...Array.from({ length: firstWeekday }, () => null), ...Array.from({ length: daysInMonth }, (_, index) => index + 1)];
  while (cells.length % 7 !== 0) cells.push(null);
  const monthLabel = formatClinicDate(`${visibleMonth}-01`, { month: 'long', year: 'numeric' });
  const today = dateKey();
  const hasAppointment = (day: number) => appointments.some((item) => appointmentDate(item) === `${visibleMonth}-${String(day).padStart(2, '0')}` && !['Cancelled', 'Rescheduled', 'Needs reschedule'].includes(item.status));
  return <section className="dashboard-analytics-card dashboard-mini-calendar-card">
    <div className="dashboard-card-heading compact"><div><span className="section-kicker">{tr('APPOINTMENT PLANNER')}</span><h2>{tr('Calendar')}</h2></div><div className="mini-calendar-nav"><button type="button" aria-label={tr('Previous month')} onClick={() => setVisibleMonth(shiftMonthKey(visibleMonth, -1))}><ChevronLeft size={15}/></button><button type="button" aria-label={tr('Next month')} onClick={() => setVisibleMonth(shiftMonthKey(visibleMonth, 1))}><ChevronRight size={15}/></button></div></div>
    <div className="mini-calendar-month-label">{tr(monthLabel)}</div>
    <div className="mini-calendar-grid">
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span className="mini-calendar-weekday" key={day}>{tr(day)}</span>)}
      {cells.map((day, index) => {
        if (!day) return <span className="mini-calendar-blank" key={`blank-${index}`}/>;
        const key = `${visibleMonth}-${String(day).padStart(2, '0')}`;
        const selected = key === selectedDate;
        return <button type="button" key={key} className={`mini-calendar-day ${key === today ? 'today' : ''} ${selected ? 'selected' : ''}`} onClick={() => onSelectDate(key)} aria-label={`${formatClinicDate(key, { weekday: 'long', day: 'numeric', month: 'long' })}${hasAppointment(day) ? ', has appointments' : ''}`}>
          <span>{tr(day)}</span>{hasAppointment(day) && <i/>}
        </button>;
      })}
    </div>
    <div className="mini-calendar-footer"><span><i/>  {tr('Has appointments')}</span><span>{tr(appointments.filter((item) => appointmentDate(item) === selectedDate && !['Cancelled', 'Rescheduled'].includes(item.status)).length)}  {tr('visits selected')}</span></div>
    {canManage && <button type="button" className="mini-calendar-add" onClick={() => onAdd(selectedDate, '09:00 AM')}><Plus size={14}/>  {tr('New appointment on selected day')}</button>}
  </section>;
}

function DashboardUpcomingPanel({ appointments, onOpen }: { appointments: Appointment[]; onOpen: (date: string) => void }) {
  return <section className="dashboard-analytics-card dashboard-upcoming-card">
    <div className="dashboard-card-heading compact"><div><span className="section-kicker">{tr('NEXT IN LINE')}</span><h2>{tr('Upcoming appointments')}</h2></div><span className="dashboard-small-count">{tr(appointments.length)}  {tr('next')}</span></div>
    <div className="dashboard-upcoming-list">{appointments.length ? appointments.slice(0, 4).map((appointment) => <button type="button" className="dashboard-upcoming-item" key={appointment.id} onClick={() => onOpen(appointmentDate(appointment))}><span className={`dashboard-upcoming-date ${appointment.accent}`}><strong>{tr(formatClinicDate(appointmentDate(appointment), { day: '2-digit' }))}</strong><small>{tr(formatClinicDate(appointmentDate(appointment), { month: 'short' }))}</small></span><span className="dashboard-upcoming-copy"><strong>{tr(appointment.patient)}</strong><small>{tr(appointment.treatment)}</small><em>{tr(formatDateLabel(appointmentDate(appointment)))} · {tr(appointment.time)}</em></span><span className="upcoming-arrow"><ArrowUpRight size={14}/></span></button>) : <div className="dashboard-upcoming-empty"><CalendarDays size={19}/><span>{tr('No upcoming appointments')}</span></div>}</div>
  </section>;
}

function DashboardOwnerCard({ doctorName, todayAppointments, away, onNavigate }: { doctorName: string; todayAppointments: Appointment[]; away: boolean; onNavigate: (label: string) => void }) {
  const initials = doctorName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();
  return <section className="dashboard-analytics-card dashboard-owner-card">
    <div className="dashboard-card-heading compact"><div><span className="section-kicker">{tr('YOUR PRACTICE')}</span><h2>{tr('الطبيب وصاحب العيادة')}</h2></div><span className={`doctor-presence-pill ${away ? 'away' : 'available'}`}><i/>{tr(away ? 'Away today' : 'متاح')}</span></div>
    <div className="doctor-overview-profile"><div className="doctor-profile-avatar">{tr(initials)}</div><div><strong>{tr(doctorName)}</strong><span>{tr('Single doctor · Clinic owner')}</span></div></div>
    <div className="doctor-overview-stats"><div><strong>{tr(todayAppointments.length)}</strong><span>{tr('Today’s visits')}</span></div><div><strong>{tr(todayAppointments.filter((item) => ['Waiting', 'Checked in'].includes(item.status)).length)}</strong><span>{tr('Waiting patients')}</span></div></div>
    <button type="button" className="doctor-overview-link" onClick={() => onNavigate('Doctor Workspace')}>{tr('Open clinical workspace')} <ArrowRight size={14}/></button>
  </section>;
}

function DashboardTreatmentMix({ appointments, onNavigate }: { appointments: Appointment[]; onNavigate: (label: string) => void }) {
  const currentMonth = dateKey().slice(0, 7);
  const monthRows = appointments.filter((item) => appointmentDate(item).slice(0, 7) === currentMonth && !['Cancelled', 'Rescheduled'].includes(item.status));
  const counts = new Map<string, number>();
  monthRows.forEach((item) => counts.set(item.treatment.split('·')[0].trim(), (counts.get(item.treatment.split('·')[0].trim()) ?? 0) + 1));
  const rows = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const max = Math.max(1, ...rows.map((item) => item[1]));
  const colors = ['#0c9184', '#64b8aa', '#78a8df', '#d9b66d'];
  return <section className="dashboard-analytics-card dashboard-treatment-mix-card">
    <div className="dashboard-card-heading compact"><div><span className="section-kicker">{tr('CARE BREAKDOWN')}</span><h2>{tr('Popular treatments')}</h2></div><button type="button" className="side-view-all" onClick={() => onNavigate('Appointments')}>{tr('View schedule')}</button></div>
    {rows.length ? <div className="dashboard-treatment-rows">{rows.map(([label, count], index) => <div className="dashboard-treatment-row" key={label}><div className="dashboard-treatment-row-title"><span><i style={{ background: colors[index] }}/>{tr(label)}</span><strong>{tr(count)}  {tr('visits')}</strong></div><div className="dashboard-treatment-track"><motion.i initial={{ width: 0 }} animate={{ width: `${count / max * 100}%` }} transition={{ duration: .5, delay: index * .06 }} style={{ background: colors[index] }}/></div></div>)}</div> : <div className="dashboard-chart-empty"><Activity size={20}/><span>{tr('No treatment activity recorded this month yet.')}</span></div>}
    <div className="dashboard-treatment-footer"><span>{tr(monthRows.length)}  {tr('visits this month')}</span><button type="button" onClick={() => onNavigate('Treatment Plans')}>{tr('Treatment plans')} <ArrowRight size={13}/></button></div>
  </section>;
}

function DashboardCollections({ financeEntries, onNavigate }: { financeEntries: FinanceEntry[]; onNavigate: (label: string) => void }) {
  const month = dateKey().slice(0, 7);
  const entries = financeEntries.filter((item) => item.date.slice(0, 7) === month);
  const income = entries.filter((item) => item.direction === 'Income');
  const expenses = entries.filter((item) => item.direction === 'Expense').reduce((sum, item) => sum + item.amount, 0);
  const totalIncome = income.reduce((sum, item) => sum + item.amount, 0);
  const methods: Array<{ key: FinanceEntry['method']; label: string; color: string }> = [
    { key: 'Cash', label: 'Cash', color: '#139786' },
    { key: 'Card', label: 'Card', color: '#5b9bd5' },
    { key: 'Bank transfer', label: 'Transfer', color: '#9a7acb' },
    { key: 'Other', label: 'Other', color: '#d7ad5d' },
  ];
  return <section className="dashboard-analytics-card dashboard-collections-card">
    <div className="dashboard-card-heading compact"><div><span className="section-kicker">{tr('FINANCIAL PULSE')}</span><h2>{tr('Monthly collections')}</h2></div><button type="button" className="side-view-all" onClick={() => onNavigate('Finance')}>{tr('Open finance')}</button></div>
    <div className="dashboard-collections-total"><strong>{tr(money(totalIncome))}</strong><span>{tr('Collected this month')}</span></div>
    <div className="dashboard-method-stack">{methods.map((method) => {
      const value = income.filter((item) => item.method === method.key).reduce((sum, item) => sum + item.amount, 0);
      return <div className="dashboard-method-row" key={method.key}><span><i style={{ background: method.color }}/>{tr(method.label)}</span><div><i style={{ width: `${totalIncome ? value / totalIncome * 100 : 0}%`, background: method.color }}/></div><strong>{tr(money(value))}</strong></div>;
    })}</div>
    <div className="dashboard-expense-footer"><span>{tr('Expenses')}</span><strong>{tr(money(expenses))}</strong><span>{tr('Net')}</span><strong>{tr(money(totalIncome - expenses))}</strong></div>
  </section>;
}

function DashboardClinicTasks({ pendingFollowups, waitlist, absenceCases, recallTasks, labCases, inventoryItems, sterilizationCycles, appointments, onNavigate }: {
  pendingFollowups: number;
  waitlist: WaitlistRequest[];
  absenceCases: AbsenceRebookingCase[];
  recallTasks: RecallTask[];
  labCases: LabCase[];
  inventoryItems: InventoryItem[];
  sterilizationCycles: SterilizationCycle[];
  appointments: Appointment[];
  onNavigate: (label: string) => void;
}) {
  const today = dateKey();
  const needsReschedule = appointments.filter((item) => item.status === 'Needs reschedule').length;
  const unnotified = absenceCases.filter((item) => item.replacementAppointmentId && item.contactStatus !== 'Contacted').length;
  const recallsDue = recallTasks.filter((item) => item.status === 'Due' && item.dueDate <= today).length;
  const labOverdue = labCases.filter((item) => item.dueDate < today && !['Delivered', 'Cancelled'].includes(item.status)).length;
  const lowStock = inventoryItems.filter((item) => item.quantity <= item.minimumQuantity).length;
  const expired = inventoryItems.filter((item) => item.expiryDate && item.expiryDate < today && item.quantity > 0).length;
  const sterilizationIssues = sterilizationCycles.filter((item) => item.result === 'Failed' || item.result === 'Pending').length;
  const tasks = [
    { label: 'Follow-up sessions to book', count: pendingFollowups, nav: 'Appointments', tone: 'teal', icon: <CalendarClock size={16}/> },
    { label: 'Doctor absence bookings', count: needsReschedule, nav: 'Doctor Availability', tone: 'amber', icon: <CalendarDays size={16}/> },
    { label: 'Patients to notify', count: unnotified, nav: 'Patient Communication', tone: 'blue', icon: <Phone size={16}/> },
    { label: 'Recall calls due', count: recallsDue, nav: 'Patient Recall', tone: 'violet', icon: <BellRing size={16}/> },
    { label: 'Overdue lab cases', count: labOverdue, nav: 'Lab Cases', tone: 'coral', icon: <FlaskConical size={16}/> },
    { label: 'Low stock / expired', count: lowStock + expired, nav: 'Inventory & Sterilization', tone: 'amber', icon: <PackageCheck size={16}/> },
    { label: 'Sterilization checks', count: sterilizationIssues, nav: 'Inventory & Sterilization', tone: 'blue', icon: <ShieldCheck size={16}/> },
    { label: 'Waitlist requests', count: waitlist.filter((item) => item.status === 'Waiting').length, nav: 'Waiting List', tone: 'teal', icon: <Clock3 size={16}/> },
  ].filter((item) => item.count > 0);
  return <section className="dashboard-analytics-card dashboard-clinic-tasks-card">
    <div className="dashboard-card-heading compact"><div><span className="section-kicker">{tr('DAILY OPERATIONS')}</span><h2>{tr('Needs attention')}</h2><p>{tr('Live worklist from your clinic modules')}</p></div><span className="dashboard-task-total">{tr(tasks.reduce((sum, item) => sum + item.count, 0))}  {tr('tasks')}</span></div>
    {tasks.length ? <div className="dashboard-task-grid">{tasks.map((task) => <button type="button" className="dashboard-task-item" key={task.label} onClick={() => onNavigate(task.nav)}><span className={`dashboard-task-icon ${task.tone}`}>{tr(task.icon)}</span><span>{tr(task.label)}</span><strong>{tr(task.count)}</strong><ArrowUpRight size={13}/></button>)}</div> : <div className="dashboard-tasks-clear"><CheckCircle2 size={20}/><span>{tr('All clinic follow-ups and operational checks are clear.')}</span></div>}
  </section>;
}

function DashboardPanel({ doctorName, financeEntries, activePatientTab, setActivePatientTab, onAction, selectedRecord, selectedTooth, onSelectTooth, totalPatients, appointments: appointmentRows, patients, treatmentPlan, workspaceRole, onRegisterPatient, onNavigate, onStatusChange, selectedScheduleDate, onSelectScheduleDate, onMoveAppointment, onEditAppointment, onAddAppointment, clinicalVisits, absences, waitlist, absenceCases, recallTasks, labCases, inventoryItems, sterilizationCycles }: DashboardPanelProps) {
  if (workspaceRole === 'reception') {
    return <ReceptionDashboard doctorName={doctorName} appointments={appointmentRows.filter((item) => appointmentDate(item) === dateKey())} patients={patients} treatmentPlan={treatmentPlan} onAction={onAction} onRegisterPatient={onRegisterPatient} onNavigate={onNavigate} onStatusChange={onStatusChange} />;
  }
  const upcomingAppointments = appointmentRows.filter((item) => isAppointmentSlotInFuture(item) && !['Cancelled', 'Rescheduled', 'Needs reschedule'].includes(item.status)).sort((a,b) => appointmentDate(a).localeCompare(appointmentDate(b)) || timeToMinutes(a.time)-timeToMinutes(b.time)).slice(0, 4);
  const todayAppointments = appointmentRows.filter((item) => appointmentDate(item) === dateKey() && !['Cancelled', 'Rescheduled'].includes(item.status));
  const todayAbsence = absences.find((absence) => dateInRange(dateKey(), absence.startDate, absence.endDate));
  const pendingFollowups = clinicalVisits.filter((visit) => visit.outcome === 'Continue treatment' && !visit.nextAppointmentDate).length;
  const todayPending = todayAppointments.filter((item) => ['Pending', 'Payment pending', 'Needs reschedule'].includes(item.status)).length;
  return <div className="premium-dashboard dashboard-reference-layout">
    <ClinicAnalytics role="doctor"/>

    <section className="analytics-planning">
        <DashboardMiniCalendar appointments={appointmentRows} selectedDate={selectedScheduleDate} onSelectDate={onSelectScheduleDate} onAdd={onAddAppointment} canManage={canManageAppointments(workspaceRole)}/>
        <DashboardUpcomingPanel appointments={upcomingAppointments} onOpen={(date) => { onSelectScheduleDate(date); onNavigate('Appointments'); }}/>
    </section>

    <DashboardWeeklySchedule appointments={appointmentRows} selectedDate={selectedScheduleDate} onSelectDate={onSelectScheduleDate} canManage={canManageAppointments(workspaceRole)} onMove={onMoveAppointment} onEdit={onEditAppointment} onAdd={onAddAppointment} onOpenSchedule={() => onNavigate('Appointments')}/>

    <section className="dashboard-lower-grid">
      <DashboardOwnerCard doctorName={doctorName} todayAppointments={todayAppointments} away={Boolean(todayAbsence)} onNavigate={onNavigate}/>
      <DashboardTreatmentMix appointments={appointmentRows} onNavigate={onNavigate}/>
    </section>

    <section className="dashboard-operations-grid">
      <DashboardClinicTasks pendingFollowups={pendingFollowups} waitlist={waitlist} absenceCases={absenceCases} recallTasks={recallTasks} labCases={labCases} inventoryItems={inventoryItems} sterilizationCycles={sterilizationCycles} appointments={appointmentRows} onNavigate={onNavigate}/>
      <section className="dashboard-clinic-note dashboard-connectivity-card">
        <div className="clinic-note-icon"><Sparkles size={19}/></div>
        <span className="section-kicker">{tr('CLINIC PULSE')}</span>
        <h3>{tr(todayAbsence ? 'A schedule change needs attention' : pendingFollowups ? 'Patients are waiting for follow-up booking' : todayPending ? 'A few appointments need attention' : 'Your clinic is ready for the day')}</h3>
        <p>{tr(todayAbsence ? `${todayAbsence.reason}. Review affected bookings and patient notifications.` : pendingFollowups ? `${pendingFollowups} treatment follow-up request${pendingFollowups === 1 ? '' : 's'} still need a booking from reception.` : todayPending ? `${todayPending} appointment update${todayPending === 1 ? '' : 's'} need attention today.` : 'Review the live clinic schedule, patient care progress, and backup status before closing.')}</p>
        <button type="button" onClick={() => onNavigate(todayAbsence ? 'Doctor Availability' : pendingFollowups ? 'Appointments' : 'Clinic Insights')}>{tr('Review clinic tasks')} <ArrowRight size={14}/></button>
      </section>
    </section>
  </div>;
}
function ReceptionDashboard({
  doctorName,
  appointments: appointmentRows,
  patients,
  treatmentPlan,
  onAction,
  onRegisterPatient,
  onNavigate,
  onStatusChange,
}: {
  doctorName: string;
  appointments: Appointment[];
  patients: Patient[];
  treatmentPlan: TreatmentPlan;
  onAction: (message: string) => void;
  onRegisterPatient: () => void;
  onNavigate: (label: string) => void;
  onStatusChange: (appointmentId: string, status: AppointmentStatus) => void;
}) {
  const [queueFilter, setQueueFilter] = useState<'All' | 'Upcoming' | 'Waiting' | 'Completed'>('All');
  const [checkedTasks, setCheckedTasks] = useState<string[]>(['prepare-reception']);
  const arrivedStatuses: AppointmentStatus[] = ['Checked in', 'Waiting', 'In consultation', 'Plan sent', 'Payment pending', 'In treatment', 'Awaiting return', 'Completed'];
  const waitingCount = appointmentRows.filter((item) => item.status === 'Waiting').length;
  const arrivedCount = appointmentRows.filter((item) => arrivedStatuses.includes(item.status)).length;
  const attentionCount = appointmentRows.filter((item) => item.status === 'Pending' || item.status === 'Payment pending').length;
  const treatmentOutstanding = Math.max(0, planTotal(treatmentPlan) - planPaid(treatmentPlan));
  const sortedAppointments = appointmentRows.slice().sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
  const visibleAppointments = sortedAppointments.filter((item) => {
    if (queueFilter === 'Upcoming') return item.status === 'Confirmed' || item.status === 'Pending';
    if (queueFilter === 'Waiting') return item.status === 'Checked in' || item.status === 'Waiting';
    if (queueFilter === 'Completed') return item.status === 'Completed';
    return true;
  });
  const tasks = [
    { id: 'prepare-reception', label: 'Prepare the reception desk', detail: 'Patient forms, payment terminal, and daily schedule' },
    { id: 'confirm-followups', label: 'Confirm follow-up appointments', detail: 'Call patients who have not confirmed yet' },
    { id: 'review-payments', label: 'Review pending treatment payments', detail: 'Check the doctor’s latest treatment plan' },
  ];
  const toggleTask = (taskId: string) => setCheckedTasks((current) => current.includes(taskId) ? current.filter((item) => item !== taskId) : [...current, taskId]);

  return (
    <div className="reception-dashboard">
      <section className="analytics-reception-intro">
        <div><h2>{tr('Reception summary')}</h2><p>{tr('Appointments today')} · {tr(doctorName)}</p></div>
        <button className="welcome-primary" onClick={() => { setCheckedTasks((current) => current.includes('prepare-reception') ? current : [...current, 'prepare-reception']); onAction('Reception desk marked as ready.'); }}><ClipboardCheck size={15}/>{tr('Start the day')}</button>
      </section>

      <ClinicAnalytics role="reception"/>
      <section className="frontdesk-metrics" aria-label={tr('Reception summary')}>
        <FrontDeskMetric icon={<CalendarDays size={18} />} label={tr('Appointments today')} value={String(appointmentRows.length)} note={tr('Across the clinic')} tone="blue" />
        <FrontDeskMetric icon={<CheckCircle2 size={18} />} label={tr('Patients arrived')} value={`${arrivedCount}/${appointmentRows.length || 0}`} note={tr('Checked in or seen')} tone="teal" />
        <FrontDeskMetric icon={<Clock3 size={18} />} label={tr('Waiting now')} value={String(waitingCount)} note={tr('Ready for the care team')} tone="amber" />
        <FrontDeskMetric icon={<WalletCards size={18} />} label={tr('Selected plan due')} value={money(treatmentOutstanding)} note={treatmentPlan.patient} tone="violet" />
      </section>

      <section className="frontdesk-quick-actions" aria-label={tr('Quick actions')}>
        <button className="quick-action-card patient-action" onClick={onRegisterPatient}>
          <span className="quick-action-icon"><UserPlus size={19} /></span>
          <span><strong>{tr('Register patient')}</strong><small>{tr('Create a patient file')}</small></span>
          <ArrowUpRight size={16} className="quick-action-arrow" />
        </button>
        <button className="quick-action-card appointment-action" onClick={() => onNavigate('Appointments')}>
          <span className="quick-action-icon"><CalendarPlus size={19} /></span>
          <span><strong>{tr('Manage appointments')}</strong><small>{tr('Open today’s schedule')}</small></span>
          <ArrowUpRight size={16} className="quick-action-arrow" />
        </button>
        <button className="quick-action-card payment-action" onClick={() => onNavigate('Treatment Plans')}>
          <span className="quick-action-icon"><Receipt size={19} /></span>
          <span><strong>{tr('Collect payment')}</strong><small>{tr('Record a patient payment')}</small></span>
          <ArrowUpRight size={16} className="quick-action-arrow" />
        </button>
        <button className="quick-action-card directory-action" onClick={() => onNavigate('Patients')}>
          <span className="quick-action-icon"><Users size={19} /></span>
          <span><strong>{tr('Patient directory')}</strong><small>{tr('Find existing records')}</small></span>
          <ArrowUpRight size={16} className="quick-action-arrow" />
        </button>
      </section>

      <section className="frontdesk-main-grid">
        <div className="panel frontdesk-queue-panel">
          <div className="frontdesk-panel-heading">
            <div><div className="eyebrow">{tr('THE DAILY FLOW')}</div><h2>{tr('Today’s patient queue')}</h2><p>{tr('Know who is arriving, who is waiting, and who needs your attention.')}</p></div>
            <button className="text-button" onClick={() => onNavigate('Appointments')}>{tr('Full schedule')} <ArrowUpRight size={14} /></button>
          </div>
          <div className="queue-toolbar">
            <div className="queue-tabs" role="tablist" aria-label={tr('Filter appointment queue')}>
              {(['All', 'Upcoming', 'Waiting', 'Completed'] as const).map((filter) => <button key={filter} className={queueFilter === filter ? 'active' : ''} onClick={() => setQueueFilter(filter)} role="tab" aria-selected={queueFilter === filter}>{tr(filter)}<span>{tr(filter === 'All' ? appointmentRows.length : filter === 'Upcoming' ? appointmentRows.filter((item) => item.status === 'Confirmed' || item.status === 'Pending').length : filter === 'Waiting' ? waitingCount : appointmentRows.filter((item) => item.status === 'Completed').length)}</span></button>)}
            </div>
            <span className="queue-live"><i />  {tr('TODAY’S QUEUE')}</span>
          </div>
          <div className="frontdesk-queue-list">
            {visibleAppointments.length ? visibleAppointments.map((appointment, index) => {
              const canCheckIn = appointment.status === 'Confirmed' || appointment.status === 'Pending';
              const canWait = appointment.status === 'Checked in';
              const statusClass = appointment.status.toLowerCase().replace(/ /g, '-');
              const initials = appointment.patient.split(' ').map((part) => part[0]).join('').slice(0, 2);
              return <article className="frontdesk-appointment" key={appointment.id} style={{ animationDelay: `${index * 45}ms` }}>
                <div className="frontdesk-time"><strong>{tr(appointment.time.split(' ')[0])}</strong><span>{tr(appointment.time.split(' ')[1])}</span></div>
                <div className={`frontdesk-avatar ${appointment.accent}`}>{tr(initials)}</div>
                <div className="frontdesk-patient-info"><strong>{tr(appointment.patient)}</strong><span>{tr(appointment.treatment)} <i /> {tr(appointment.id)}</span></div>
                <span className={`frontdesk-status ${statusClass}`}>{tr(appointment.status)}</span>
                <div className="frontdesk-row-action">
                  {canCheckIn ? <button className="check-in-button" onClick={() => onStatusChange(appointment.id, 'Checked in')}><Check size={14} />  {tr('Check in')}</button> : canWait ? <button className="wait-button" onClick={() => onStatusChange(appointment.id, 'Waiting')}><Clock3 size={14} />  {tr('Move to waiting')}</button> : <button className="row-more-button" onClick={() => onAction(`${appointment.patient} · ${appointment.status}`)}>{tr('Details')} <ChevronRight size={14} /></button>}
                </div>
              </article>;
            }) : <div className="frontdesk-empty"><CalendarDays size={25} /><strong>{tr('No patients in this view')}</strong><span>{tr('Choose another queue filter to see more appointments.')}</span></div>}
          </div>
          <div className="frontdesk-queue-footer"><span>{attentionCount > 0 ? <><AlertCircle size={14} /> {tr(attentionCount)}  {tr('appointment')}{tr(attentionCount === 1 ? '' : 's')}  {tr('need attention')}</> : <><CheckCircle2 size={14} />  {tr('All appointment updates are up to date')}</>}</span><button onClick={() => onNavigate('Appointments')}>{tr('Open schedule')} <ArrowRight size={14} /></button></div>
        </div>

        <div className="frontdesk-side-stack">
          <section className="panel arrival-progress-panel">
            <div className="frontdesk-panel-heading compact-heading"><div><div className="eyebrow">{tr('CLINIC PULSE')}</div><h2>{tr('Arrival progress')}</h2></div><span className="today-pill">{tr('Today')}</span></div>
            <div className="arrival-progress-number"><strong>{tr(appointmentRows.length ? Math.round((arrivedCount / appointmentRows.length) * 100) : 0)}%</strong><span>{tr('of scheduled patients arrived')}</span></div>
            <div className="arrival-progress-track"><span style={{ width: `${appointmentRows.length ? (arrivedCount / appointmentRows.length) * 100 : 0}%` }} /></div>
            <div className="arrival-legend"><span><i className="arrived-dot" />    {tr('وصل')} <b>{tr(arrivedCount)}</b></span><span><i className="upcoming-dot" />    {tr('القادمة')} <b>{tr(Math.max(0, appointmentRows.length - arrivedCount))}</b></span></div>
            <div className="doctor-handoff"><div className="doctor-mini-avatar">{tr('DA')}</div><div><strong>{tr('Doctor’s room')}</strong><span>{tr(waitingCount ? `${waitingCount} patient${waitingCount === 1 ? '' : 's'} waiting for the doctor` : 'No patients waiting right now')}</span></div><span className="doctor-presence"><i />  {tr('On duty')}</span></div>
          </section>

          <section className="panel frontdesk-task-panel">
            <div className="frontdesk-panel-heading compact-heading"><div><div className="eyebrow">{tr('STAY ORGANIZED')}</div><h2>{tr('Reception checklist')}</h2></div><span className="task-count">{tr(checkedTasks.length)}/{tr(tasks.length)}</span></div>
            <div className="task-progress-track"><span style={{ width: `${(checkedTasks.length / tasks.length) * 100}%` }} /></div>
            <div className="frontdesk-tasks">{tasks.map((task) => <label className={`frontdesk-task ${checkedTasks.includes(task.id) ? 'done' : ''}`} key={task.id}><input type="checkbox" checked={checkedTasks.includes(task.id)} onChange={() => toggleTask(task.id)} /><span className="task-checkmark"><Check size={12} /></span><span className="task-copy"><strong>{tr(task.label)}</strong><small>{tr(task.detail)}</small></span></label>)}</div>
          </section>

          <section className="panel frontdesk-payment-card">
            <div className="payment-card-top"><span className="payment-card-icon"><WalletCards size={18} /></span><span className="payment-card-label">{tr('PAYMENT DESK')}</span><span className="payment-card-live"><i />  {tr('OPEN')}</span></div>
            <div className="payment-card-copy"><span>{tr('Open treatment balance')}</span><strong>{tr(money(treatmentOutstanding))}</strong><small>{tr(treatmentPlan.patient)} · {tr(treatmentPlan.id)}</small></div>
            <div className="payment-card-bottom"><span>{tr(treatmentPlan.minimumDepositPercent)}{tr('% minimum deposit')}</span><button onClick={() => onNavigate('Treatment Plans')}>{tr('Open collection')} <ArrowRight size={13} /></button></div>
          </section>
        </div>
      </section>

      <section className="frontdesk-bottom-grid">
        <div className="panel frontdesk-patient-panel">
          <div className="frontdesk-panel-heading"><div><div className="eyebrow">{tr('PATIENT CARE')}</div><h2>{tr('Patient quick access')}</h2><p>{tr('Reach patient records without leaving the front desk.')}</p></div><button className="text-button" onClick={() => onNavigate('Patients')}>{tr('View directory')} <ArrowUpRight size={14} /></button></div>
          <div className="recent-patient-list">{patients.slice(0, 3).map((patient, index) => <button className="recent-patient-row" key={patient.id} onClick={() => onAction(`${patient.name} · ${patient.phone}`)}><span className={`recent-patient-avatar recent-${index}`}>{tr(patient.name.split(' ').map((part) => part[0]).join('').slice(0, 2))}</span><span className="recent-patient-copy"><strong>{tr(patient.name)}</strong><small>{tr(patient.id)} · {tr(patient.phone)}</small></span><span className={`recent-patient-state ${patient.status === 'Follow-up' ? 'follow-up' : ''}`}>{tr(patient.status)}</span><ChevronRight size={15} /></button>)}</div>
        </div>
        <div className="panel frontdesk-contact-panel">
          <div className="frontdesk-panel-heading"><div><div className="eyebrow">{tr('TEAM COORDINATION')}</div><h2>{tr('Doctor handoff')}</h2><p>{tr('Reception and the clinic’s only doctor stay aligned throughout each visit.')}</p></div><span className="team-icon"><Stethoscope size={19} /></span></div>
          <div className="team-contact-row"><div className="doctor-mini-avatar large-doctor">{tr(doctorName.split(' ').map((part) => part[0]).join('').slice(0,2).toUpperCase())}</div><div><strong>{tr(doctorName)}</strong><span>{tr('Clinic’s only doctor · Main treatment room')}</span></div><span className="team-online"><i />  {tr('On duty')}</span></div>
          <div className="team-note"><Sparkles size={15} /><span>{tr('Tip: mark a patient as')} <b>{tr('في الانتظار')}</b>  {tr('as soon as their check-in is complete, so the care team can prepare before the consultation.')}</span></div>
          <button className="team-directory-button" onClick={() => onAction('The doctor-to-reception handoff workflow is ready.')}>{tr('Care handoff')} <ArrowUpRight size={14} /></button>
        </div>
      </section>
    </div>
  );
}

function FrontDeskMetric({ icon, label, value, note, tone }: { icon: React.ReactNode; label: string; value: string; note: string; tone: string }) {
  return <article className="frontdesk-metric"><span className={`frontdesk-metric-icon ${tone}`}>{tr(icon)}</span><div><span>{tr(label)}</span><strong>{tr(value)}</strong><small>{tr(note)}</small></div><span className="metric-decoration" /> </article>;
}

function AppointmentRegistrationModal({ patients, form, error, onClose, onSubmit }: {
  patients: Patient[];
  form: { patientId: string; date: string; time: string; treatment: string };
  error: string;
  onClose: () => void;
  onSubmit: (values: AppointmentRegistrationValues) => void;
}) {
  const timeOptions = CLINIC_TIME_SLOTS;
  const { register, handleSubmit, watch, setValue, reset, formState: { errors, isSubmitting } } = useForm<AppointmentRegistrationValues>({ resolver: zodResolver(appointmentRegistrationSchema), defaultValues: form, mode: 'onTouched' });
  useEffect(() => reset(form), [form, reset]);
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="registration-modal appointment-modal" role="dialog" aria-modal="true" aria-labelledby="appointment-modal-title"><div className="modal-header"><div><div className="eyebrow">{tr('FRONT DESK · APPOINTMENTS')}</div><h2 id="appointment-modal-title">{tr('Book a new appointment')}</h2><p>{tr('Reserve a time for an existing patient.')}</p></div><button className="modal-close" aria-label={tr('Close appointment form')} onClick={onClose}><X size={18} /></button></div>
    <form onSubmit={handleSubmit(onSubmit)} noValidate><div className="registration-grid appointment-form-grid">
      <label className="field-wide"><span>{tr('Patient')} <b>*</b></span><select {...register('patientId')}><option value="">{tr('Select a patient')}</option>{patients.map((patient) => <option value={patient.id} key={patient.id}>{tr(patient.name)} · {tr(patient.phone)}</option>)}</select>{errors.patientId && <small className="field-validation-error">{tr(errors.patientId.message)}</small>}</label>
      <label><span>{tr('Appointment date')} <b>*</b></span><ClinicDatePicker value={watch('date')} onChange={(date) => setValue('date', date, { shouldValidate: true })} label={tr('Choose appointment date')} minDate={dateKey()} />{errors.date && <small className="field-validation-error">{tr(errors.date.message)}</small>}</label>
      <label><span>{tr('Appointment time')} <b>*</b></span><select {...register('time')}>{timeOptions.map((time) => <option value={time} key={time}>{tr(time)}</option>)}</select>{errors.time && <small className="field-validation-error">{tr(errors.time.message)}</small>}</label>
      <label><span>{tr('Visit type')} <b>*</b></span><select {...register('treatment')}><option value={tr('Consultation')}>{tr('استشارة')}</option><option value={tr('Routine checkup')}>{tr('فحص دوري')}</option><option value={tr('Cleaning')}>{tr('تنظيف')}</option><option value={tr('Filling')}>{tr('حشو')}</option><option value={tr('Root canal')}>{tr('علاج جذور')}</option><option>{tr('Crown fitting')}</option><option value={tr('Follow-up')}>{tr('متابعة')}</option></select>{errors.treatment && <small className="field-validation-error">{tr(errors.treatment.message)}</small>}</label>
    </div>{error && <div className="form-error"><AlertCircle size={15} /><span>{tr(error)}</span></div>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>{tr('Cancel')}</button><button type="submit" className="primary-button" disabled={isSubmitting}><CalendarPlus size={15} />  {tr('Confirm appointment')}</button></div></form></section></div>;
}

function AppointmentEditModal({ appointment, form, onClose, onSubmit, onCancel }: {
  appointment: Appointment;
  form: { date: string; time: string; treatment: string; status: AppointmentStatus };
  onClose: () => void;
  onSubmit: (values: AppointmentEditValues) => void;
  onCancel: () => void;
}) {
  const times = CLINIC_TIME_SLOTS;
  const statuses: AppointmentStatus[] = ['Confirmed', 'Pending', 'Checked in', 'Waiting', 'In consultation', 'Plan sent', 'Payment pending', 'In treatment', 'Awaiting return', 'Follow-up needed', 'Needs reschedule', 'Rescheduled', 'Completed', 'Cancelled'];
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm<AppointmentEditValues>({ resolver: zodResolver(appointmentEditSchema), defaultValues: form, mode: 'onTouched' });
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="registration-modal appointment-modal" role="dialog" aria-modal="true" aria-labelledby="edit-appointment-title"><div className="modal-header"><div><div className="eyebrow">{tr('APPOINTMENT ·')} {tr(appointment.id)}</div><h2 id="edit-appointment-title">{tr('Edit or reschedule visit')}</h2><p>{tr(appointment.patient)} · {tr(appointment.treatment)}</p></div><button className="modal-close" aria-label={tr('Close editor')} onClick={onClose}><X size={18} /></button></div>
    <form onSubmit={handleSubmit(onSubmit)} noValidate><div className="registration-grid appointment-form-grid"><label className="field-wide"><span>{tr('Patient')}</span><input value={appointment.patient} readOnly /></label>
      <label><span>{tr('New date')} <b>*</b></span><ClinicDatePicker value={watch('date')} onChange={(date) => setValue('date', date, { shouldValidate: true })} label={tr('Choose new date')} minDate={dateKey()} />{errors.date && <small className="field-validation-error">{tr(errors.date.message)}</small>}</label>
      <label><span>{tr('New time')} <b>*</b></span><select {...register('time')}>{times.map((time) => <option key={time}>{tr(time)}</option>)}</select></label>
      <label><span>{tr('Visit type')}</span><select {...register('treatment')}><option value={tr('Consultation')}>{tr('استشارة')}</option><option value={tr('Routine checkup')}>{tr('فحص دوري')}</option><option value={tr('Cleaning')}>{tr('تنظيف')}</option><option value={tr('Filling')}>{tr('حشو')}</option><option value={tr('Root canal')}>{tr('علاج جذور')}</option><option>{tr('Crown fitting')}</option><option value={tr('Follow-up')}>{tr('متابعة')}</option><option>{tr('Implant consultation')}</option><option>{tr('Emergency visit')}</option></select></label>
      <label><span>{tr('Appointment status')}</span><select {...register('status')}>{statuses.map((status) => <option key={status} value={status} disabled={['Needs reschedule', 'Rescheduled', 'Awaiting return'].includes(status)}>{tr(status)}</option>)}</select></label>
    </div><div className="appointment-edit-note"><CalendarClock size={16} /><span>{tr('Schedule conflicts are checked before saving. Cancelled appointments release their reserved slot.')}</span></div><div className="modal-actions appointment-edit-actions"><button type="button" className="danger-button" onClick={onCancel} disabled={appointment.status === 'Cancelled'}><X size={14} />  {tr('Cancel appointment')}</button><span className="modal-action-spacer" /><button type="button" className="secondary-button" onClick={onClose}>{tr('Close')}</button><button type="submit" className="primary-button" disabled={isSubmitting}><Save size={15} />  {tr('Save changes')}</button></div></form></section></div>;
}

function WorkspaceFocus({ role, doctorName }: { role: 'doctor' | 'reception'; doctorName: string }) {
  const isDoctor = role === 'doctor';
  const roleTitle = isDoctor ? doctorName : 'Reception';
  return <section className="workspace-focus"><div className="workspace-intro"><div><div className="eyebrow">{tr('Live workspace')}</div><h2>{tr(roleTitle)}  {tr('workspace')}</h2><p>{tr('Single clinic · one treating doctor · role-based staff workspaces.')}</p></div><span className={`role-view-label ${isDoctor ? 'doctor' : 'reception'}`}>{tr(isDoctor ? 'Doctor view' : 'Reception view')}</span></div><div className="focus-stage" key={role}><div className={`focus-card ${role}`}><div className="focus-card-icon">{isDoctor ? <Stethoscope size={22} /> : <Users size={22} />}</div><div className="focus-card-copy"><span>{tr(isDoctor ? 'Doctor workspace' : 'Reception workspace')}</span><strong>{tr(isDoctor ? 'Clinical rounds are ready' : 'Front desk is ready')}</strong><p>{tr(isDoctor ? 'Review today’s queue, continue examinations, and keep treatment plans moving.' : 'Check patients in, confirm appointments, and keep today’s payments organized.')}</p></div><div className="focus-card-status"><span className="pulse-dot" />{tr(isDoctor ? '3 patients waiting' : '4 check-ins today')}</div></div><div className="focus-metrics"><div><CalendarDays size={15} /><span>{tr(isDoctor ? 'Doctor schedule' : 'Reception schedule')}</span></div><div><Receipt size={15} /><span>{tr(isDoctor ? '3 plans to review' : 'EGP 1,840 to collect')}</span></div><div><CheckCircle2 size={15} /><span>{tr(isDoctor ? '92% on time' : '8 confirmed')}</span></div></div></div></section>;
}

function StatCard({ label, value, change, detail, icon, tone }: { label: string; value: string; change: string; detail: string; icon: React.ReactNode; tone: string }) {
  return <article className="stat-card"><div className={`stat-icon ${tone}`}>{tr(icon)}</div><div className="stat-copy"><span>{tr(label)}</span><strong>{tr(value)}</strong><p><b>↑ {tr(change)}</b> {tr(detail)}</p></div><div className="sparkline"><span /><span /><span /><span /><span /><span /></div></article>;
}

function PanelHeader({ title, subtitle, action, onAction }: { title: string; subtitle: string; action?: string; onAction: (message: string) => void }) {
  return <div className="panel-header"><div><h2>{tr(title)}</h2><p>{tr(subtitle)}</p></div>{action && <button className="text-button" onClick={() => onAction(action)}>{tr(action)} <ArrowUpRight size={14} /></button>}</div>;
}

function AppointmentRow({ appointment, onAction }: { appointment: Appointment; onAction: (message: string) => void }) {
  return <button className="appointment-row" onClick={() => onAction(`${appointment.patient} appointment selected · ${appointment.time}`)}><div className={`time-block ${appointment.accent}`}><span>{tr(appointment.time.split(' ')[0])}</span><small>{tr(appointment.time.split(' ')[1])}</small></div><div className="avatar avatar-patient">{tr(appointment.patient.split(' ').map((part) => part[0]).join(''))}</div><div className="appointment-copy"><strong>{tr(appointment.patient)}</strong><span>{tr(appointment.treatment)}</span></div><span className={`appointment-status ${appointment.status.toLowerCase().replace(/ /g, '-')}`}>{tr(appointment.status)}</span><MoreHorizontal size={17} className="muted-icon" /></button>;
}

function PerformancePanel({ entries, appointments, onOpenFinance }: { entries: FinanceEntry[]; appointments: Appointment[]; onOpenFinance: () => void }) {
  const current = new Date(`${dateKey()}T12:00:00Z`);
  const months = Array.from({ length: 6 }, (_, index) => {
    const value = new Date(Date.UTC(current.getUTCFullYear(), current.getUTCMonth() - (5 - index), 1, 12));
    const key = `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, '0')}`;
    const date = `${key}-01`;
    const income = entries.filter((entry) => entry.date.slice(0, 7) === key && entry.direction === 'Income').reduce((sum, entry) => sum + entry.amount, 0);
    const visitCount = appointments.filter((appointment) => appointmentDate(appointment).slice(0, 7) === key && !['Cancelled', 'Rescheduled'].includes(appointment.status)).length;
    return { key, label: formatClinicDate(date, { month: 'short', year: '2-digit' }), income, visitCount };
  });
  const maxIncome = Math.max(...months.map((month) => month.income), 1);
  const maxVisits = Math.max(...months.map((month) => month.visitCount), 1);
  return <div className="panel performance-panel"><div className="panel-header"><div><h2>{tr('Clinic performance')}</h2><p>{tr('Monthly appointments and collected revenue · live ledger')}</p></div><button className="text-button" onClick={onOpenFinance}>{tr('Open finance')} <ArrowUpRight size={14}/></button></div><div className="performance-month-list">{months.map((month) => <div className="performance-month-row" key={month.key}><strong>{tr(month.label)}</strong><div className="performance-month-metrics"><div><span>{tr(month.visitCount)}  {tr('visits')}</span><i><b className="visits-bar" style={{ width: `${month.visitCount / maxVisits * 100}%` }} /></i></div><div><span>{tr(money(month.income))}</span><i><b className="income-bar" style={{ width: `${month.income / maxIncome * 100}%` }} /></i></div></div></div>)}</div><div className="performance-legend"><span><i className="visits-dot"/>    {tr('المواعيد')}</span><span><i className="income-dot"/>  {tr('Collected income')}</span></div></div>;
}

function ClinicalFlowPanel({ appointments, onOpenSchedule }: { appointments: Appointment[]; onOpenSchedule: () => void }) {
  const todayRows = appointments.filter((appointment) => appointmentDate(appointment) === dateKey() && !['Cancelled', 'Rescheduled'].includes(appointment.status));
  const waiting = todayRows.filter((appointment) => ['Checked in', 'Waiting'].includes(appointment.status)).length;
  const inCare = todayRows.filter((appointment) => ['In consultation', 'In treatment'].includes(appointment.status)).length;
  const completed = todayRows.filter((appointment) => appointment.status === 'Completed').length;
  const total = Math.max(todayRows.length, 1);
  return <div className="panel performance-panel clinical-flow-panel"><div className="panel-header"><div><h2>{tr('Today\'s clinical flow')}</h2><p>{tr('Patient activity · no financial data')}</p></div><button className="text-button" onClick={onOpenSchedule}>{tr('View schedule')} <ArrowUpRight size={14}/></button></div><div className="clinical-flow-stats"><div><span>{tr('مجدول')}</span><strong>{tr(formatClinicNumber(todayRows.length))}</strong></div><div><span>{tr('في الانتظار')}</span><strong>{tr(formatClinicNumber(waiting))}</strong></div><div><span>{tr('تحت العلاج')}</span><strong>{tr(formatClinicNumber(inCare))}</strong></div><div><span>{tr('مكتمل')}</span><strong>{tr(formatClinicNumber(completed))}</strong></div></div><div className="clinical-flow-track"><i className="waiting" style={{ width: `${waiting / total * 100}%` }}/><i className="in-care" style={{ width: `${inCare / total * 100}%` }}/><i className={tr('completed')} style={{ width: `${completed / total * 100}%` }}/></div><p className="clinical-flow-note">{tr('The receptionist sees patient flow and clinical progress. The doctor/owner can review the full clinic financial picture.')}</p></div>;
}

function DentalChartWorkspace({ teeth, selectedRecord, selectedTooth, onSelectTooth, onAction, onUpdateTooth }: { teeth: ToothRecord[]; selectedRecord: ToothRecord; selectedTooth: number; onSelectTooth: (number: number) => void; onAction: (message: string) => void; onUpdateTooth: (number: number, patch: Partial<ToothRecord>) => void }) {
  const [view, setView] = useState<'atlas' | 'chart'>('atlas');
  return <section className="panel atlas-workspace-panel">
    <div className="atlas-workspace-head">
      <div className="atlas-workspace-tabs">
        <button type="button" className={view === 'atlas' ? 'active' : ''} onClick={() => setView('atlas')}><Sparkles size={14} /> {tr('3D Atlas')}</button>
        <button type="button" className={view === 'chart' ? 'active' : ''} onClick={() => setView('chart')}><Smile size={14} /> {tr('2D Chart')}</button>
      </div>
      <button type="button" className="text-button" onClick={() => window.location.assign('/atlas/index.html')}>{tr('Open full page')}</button>
    </div>
    {view === 'atlas'
      ? <iframe className="atlas-workspace-frame" src="/atlas/index.html?embed=1" title={tr('3D Dental Atlas')} allow="fullscreen" />
      : <div className="atlas-workspace-chart"><DentalChartPanel teeth={teeth} selectedRecord={selectedRecord} selectedTooth={selectedTooth} onSelectTooth={onSelectTooth} onAction={onAction} onUpdateTooth={onUpdateTooth} onOpenAtlas={() => setView('atlas')} /></div>}
  </section>;
}

function DentalChartPanel({ teeth, selectedRecord, selectedTooth, onSelectTooth, onAction, onUpdateTooth, onOpenAtlas, compact = false }: { teeth: ToothRecord[]; selectedRecord: ToothRecord; selectedTooth: number; onSelectTooth: (number: number) => void; onAction: (message: string) => void; onUpdateTooth: (number: number, patch: Partial<ToothRecord>) => void; onOpenAtlas: () => void; compact?: boolean }) {
  const topTeeth = teeth.slice(0, 16);
  const bottomTeeth = teeth.slice(16);
  return <div className={`panel chart-panel ${compact ? 'compact-chart' : ''}`}><PanelHeader title={tr('Interactive dental chart')} subtitle={tr('FDI notation')} action={tr('Open 3D atlas')} onAction={onOpenAtlas} /><div className="chart-atlas-bar"><button type="button" className="atlas-open-button" onClick={onOpenAtlas}><Sparkles size={14} /> {tr('3D Atlas')}</button><span>{tr('Explore teeth, roots, bone and head anatomy in 3D.')}</span></div><div className="chart-layout"><div className="odontogram"><div className="jaw-label upper">{tr('Upper jaw')}</div><div className="tooth-row upper-row">{topTeeth.map((tooth) => <ToothButton key={tooth.number} tooth={tooth} selected={tooth.number === selectedTooth} onSelect={onSelectTooth} />)}</div><div className="smile-guide"><span>{tr('Right')}</span><div className="arch arch-upper" /><span>{tr('Left')}</span></div><div className="smile-guide lower-guide"><span>{tr('Right')}</span><div className="arch arch-lower" /><span>{tr('Left')}</span></div><div className="tooth-row lower-row">{bottomTeeth.map((tooth) => <ToothButton key={tooth.number} tooth={tooth} selected={tooth.number === selectedTooth} onSelect={onSelectTooth} />)}</div><div className="jaw-label lower">{tr('Lower jaw')}</div><div className="condition-legend"><span><i className="condition healthy" />    {tr('سليم')}</span><span><i className="condition caries" />    {tr('تسوس')}</span><span><i className="condition filled" />    {tr('محشو')}</span><span><i className="condition crown" />    {tr('تاج')}</span><span><i className="condition missing" />    {tr('مفقود')}</span></div></div><aside className="tooth-details"><div className="tooth-detail-icon"><Smile size={26} /></div><span className="eyebrow">{tr('Selected tooth')}</span><h3>#{tr(selectedRecord.number)}</h3><p>{tr('FDI notation ·')} {tr(selectedRecord.condition)}</p><div className="detail-fields"><label>{tr('Condition')}<select value={selectedRecord.condition} onChange={(event) => onUpdateTooth(selectedRecord.number, { condition: event.target.value as ToothRecord['condition'] })}><option value="Healthy">{tr('سليم')}</option><option value="Caries">{tr('تسوس')}</option><option value="Filled">{tr('محشو')}</option><option value="Crown">{tr('تاج')}</option><option value="Missing">{tr('مفقود')}</option></select></label><label>{tr('Surface')}<select value={selectedRecord.surface ?? ''} onChange={(event) => onUpdateTooth(selectedRecord.number, { surface: event.target.value || undefined })}><option value="">{tr('All surfaces')}</option><option value="Occlusal">{tr('Occlusal')}</option><option value="Mesial">{tr('Mesial')}</option><option value="Distal">{tr('Distal')}</option><option value="Buccal">{tr('Buccal')}</option><option value="Lingual">{tr('Lingual')}</option></select></label></div><div className="tooth-note"><FileText size={14} /><span>{tr(selectedRecord.note ?? 'No clinical note recorded for this tooth.')}</span></div><div className="detail-actions"><button className="secondary-button" onClick={() => onAction(`History opened for tooth #${selectedRecord.number}`)}><Clock3 size={14} />  {tr('History')}</button><button className="primary-button compact" onClick={() => onAction(`Tooth #${selectedRecord.number} saved`)}>{tr('Save tooth')}</button></div></aside></div></div>;
}

function ToothButton({ tooth, selected, onSelect }: { tooth: ToothRecord; selected: boolean; onSelect: (number: number) => void }) {
  const digit = tooth.number % 10;
  const kind = digit <= 2 ? 'incisor' : digit === 3 ? 'canine' : digit <= 5 ? 'premolar' : 'molar';
  const upper = tooth.number < 50;
  return <button className={`tooth-button ${tooth.condition.toLowerCase()} ${kind} ${upper ? 'upper' : 'lower'} ${selected ? 'selected' : ''}`} onClick={() => onSelect(tooth.number)} aria-label={`Tooth ${tooth.number}, ${tooth.condition}`}>
    <svg viewBox="0 0 40 54" aria-hidden="true" className="tooth-svg" style={upper ? { transform: 'scaleY(-1)' } : undefined}>
      {kind === 'incisor' && <path className="tooth-shape" d="M11 8 C11 2 29 2 29 8 L28 18 C28 24 25 27 22 31 L21 47 C21 51 19 51 19 47 L18 31 C15 27 12 24 12 18 Z" />}
      {kind === 'canine' && <path className="tooth-shape" d="M11 9 C11 3 29 3 29 9 C29 15 24 16 23 22 L21 49 C20.5 53 19.5 53 19 49 L17 22 C16 16 11 15 11 9 Z" />}
      {kind === 'premolar' && <path className="tooth-shape" d="M9 9 C9 3 31 3 31 9 C31 16 28 20 25 23 L24 40 C23.5 45 21.5 45 21 40 L20 26 L19 40 C18.5 45 16.5 45 16 40 L15 23 C12 20 9 16 9 9 Z" />}
      {kind === 'molar' && <path className="tooth-shape" d="M7 10 C7 3 33 3 33 10 C33 17 30 21 27 24 L26 40 C25.5 46 23 46 22 40 L21 27 L19 40 C18 46 15.5 46 15 40 L14 24 C11 21 7 17 7 10 Z" />}
      {kind === 'molar' && <path className="tooth-line" d="M14 12 C17 15 23 15 26 12" />}
      {kind === 'premolar' && <path className="tooth-line" d="M15 12 C18 14 22 14 25 12" />}
    </svg>
    <span>{tooth.number}</span>
  </button>;
}

function Fact({ label, value, detail, icon, warning = false }: { label: string; value: string; detail: string; icon: React.ReactNode; warning?: boolean }) {
  return <div className="fact"><div className={`fact-icon ${warning ? 'warning' : ''}`}>{tr(icon)}</div><div><span>{tr(label)}</span><strong className={warning ? 'warning-text' : ''}>{tr(value)}</strong><small>{tr(detail)}</small></div></div>;
}

function PatientTabContent({ tab, showFinancialDetails, onAction }: { tab: string; showFinancialDetails: boolean; onAction: (message: string) => void }) {
  const safeTab = tab === 'Invoices' && !showFinancialDetails ? 'Files' : tab;
  const recentDate = formatClinicDate(addDaysToDateKey(dateKey(), -7), { day: '2-digit', month: 'short', year: 'numeric' });
  const olderDate = formatClinicDate(addDaysToDateKey(dateKey(), -35), { day: '2-digit', month: 'short', year: 'numeric' });
  const content = safeTab === 'Medical history' ? { title: 'Medical overview', items: ['Blood type · O+', 'Allergies · Penicillin', 'Medical history · Diabetes', `Last updated · ${recentDate}`] } : safeTab === 'Treatment plans' ? { title: 'Active treatment plans', items: [showFinancialDetails ? 'TP-028 · Restorative care · EGP 1,240 remaining' : 'TP-028 · Restorative care · Active plan', '75% completed · Next session to be scheduled', ...(showFinancialDetails ? ['Minimum deposit met · 30%'] : [])] } : safeTab === 'Invoices' && showFinancialDetails ? { title: 'Recent invoices', items: ['INV-1048 · EGP 420.00 · Paid', 'INV-1041 · EGP 1,240.00 · Outstanding', 'INV-1028 · EGP 85.00 · Paid'] } : { title: 'Patient files', items: [`Panoramic X-ray · ${recentDate}`, `Treatment consent · ${recentDate}`, `Insurance document · ${olderDate}`] };
  return <div className="tab-content"><div><h3>{tr(content.title)}</h3><p>{tr('Patient information is organized in a clear, chronological view.')}</p></div><div className="tab-items">{content.items.map((item) => <button key={item} onClick={() => onAction(`${item} opened`)}><FileText size={15} /><span>{tr(item)}</span><ArrowUpRight size={14} /></button>)}</div></div>;
}

type WaitlistRecoveryPanelProps = {
  patients: Patient[];
  appointments: Appointment[];
  waitlist: WaitlistRequest[];
  absences: DoctorAbsence[];
  onAdd: (input: { patientId: string; treatment: string; preferredFrom: string; priority: WaitlistRequest['priority'] }) => void;
  onBook: (requestId: string, slotAppointmentId: string) => void;
  onRemove: (id: string) => void;
};

function WaitlistRecoveryPanel({ patients, appointments, waitlist, absences, onAdd, onBook, onRemove }: WaitlistRecoveryPanelProps) {
  const [patientId, setPatientId] = useState(patients[0]?.id ?? '');
  const [treatment, setTreatment] = useState('Follow-up');
  const [preferredFrom, setPreferredFrom] = useState(dateKey());
  const [priority, setPriority] = useState<WaitlistRequest['priority']>('Soon');
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({});
  const [showForm, setShowForm] = useState(false);
  const availableSlots = appointments.filter((appointment) => appointment.status === 'Cancelled' && isAppointmentSlotInFuture(appointment) && !appointments.some((other) => other.id !== appointment.id && !['Cancelled','Rescheduled'].includes(other.status) && appointmentDate(other) === appointmentDate(appointment) && other.time === appointment.time) && !absences.some((absence) => dateInRange(appointmentDate(appointment), absence.startDate, absence.endDate))).sort((a, b) => appointmentDate(a).localeCompare(appointmentDate(b)) || timeToMinutes(a.time) - timeToMinutes(b.time));
  const activeRequests = waitlist.filter((request) => request.status === 'Waiting').sort((a,b) => ({ Urgent: 0, Soon: 1, Flexible: 2 }[a.priority] - { Urgent: 0, Soon: 1, Flexible: 2 }[b.priority]) || a.createdAt.localeCompare(b.createdAt));
  const bookedRequests = waitlist.filter((request) => request.status === 'Booked');
  const addRequest = (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); onAdd({ patientId, treatment, preferredFrom, priority }); };

  return <section className="clinic-module waitlist-module">
    <div className="module-hero waitlist-hero"><div><span className="eyebrow">{tr('FRONT DESK · CANCELLATION RECOVERY')}</span><h2>{tr('Turn cancelled slots into earlier care.')}</h2><p>{tr('Keep a prioritized list of patients who are ready to come sooner. When an appointment is cancelled, the released time becomes a bookable opportunity.')}</p><div className="module-hero-tags"><span><Clock3 size={13}/>  {tr('Earlier appointments')}</span><span><CalendarCheck size={13}/>  {tr('Released slots')}</span><span><UserCheck size={13}/>  {tr('Patient-first recovery')}</span></div></div><div className="module-hero-orbit"><div className="module-hero-orbit-inner"><CalendarCheck size={34}/><strong>{tr('Open slot')}</strong><small>{tr('Ready to recover')}</small></div><i/><b/></div></div>
    <div className="module-stat-grid"><article><span className="module-stat-icon blue"><Users size={17}/></span><div><small>{tr('Waiting patients')}</small><strong>{tr(activeRequests.length)}</strong><em>{tr('Ready for an earlier visit')}</em></div></article><article><span className="module-stat-icon amber"><CalendarDays size={17}/></span><div><small>{tr('Released slots')}</small><strong>{tr(availableSlots.length)}</strong><em>{tr('Cancelled future appointments')}</em></div></article><article><span className="module-stat-icon teal"><CheckCircle2 size={17}/></span><div><small>{tr('Recovered bookings')}</small><strong>{tr(bookedRequests.length)}</strong><em>{tr('Rebooked from the waiting list')}</em></div></article></div>
    <div className="module-two-column">
      <section className="panel module-panel waitlist-queue-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('PRIORITY QUEUE')}</span><h3>{tr('Patients waiting for an earlier slot')}</h3><p>{tr('Offer only a cancelled slot that is still free and outside doctor leave.')}</p></div><button className="primary-button compact" onClick={() => setShowForm((value) => !value)}><Plus size={15}/>{tr(showForm ? 'Close form' : 'Add patient')}</button></div>
        {showForm && <form className="module-inline-form" onSubmit={addRequest}><label><span>{tr('Patient')}</span><select required value={patientId} onChange={(event) => setPatientId(event.target.value)}><option value="">{tr('Choose patient')}</option>{patients.map((patient) => <option key={patient.id} value={patient.id}>{tr(patient.name)} · {tr(patient.phone)}</option>)}</select></label><label><span>{tr('Visit type')}</span><select value={treatment} onChange={(event) => setTreatment(event.target.value)}><option value={tr('Follow-up')}>{tr('متابعة')}</option><option value={tr('Consultation')}>{tr('استشارة')}</option><option value={tr('Cleaning')}>{tr('تنظيف')}</option><option value={tr('Filling')}>{tr('حشو')}</option><option value={tr('Root canal')}>{tr('علاج جذور')}</option><option>{tr('Crown fitting')}</option></select></label><label><span>{tr('Available from')}</span><ClinicDatePicker value={preferredFrom} onChange={setPreferredFrom} label={tr('Choose earliest date')} minDate={dateKey()} compact /></label><label><span>{tr('Priority')}</span><select value={priority} onChange={(event) => setPriority(event.target.value as WaitlistRequest['priority'])}><option value={tr('Soon')}>{tr('قريب')}</option><option value={tr('Urgent')}>{tr('عاجل')}</option><option>{tr('Flexible')}</option></select></label><button className="primary-button" type="submit" disabled={!patientId}><Plus size={15}/>  {tr('Add to waiting list')}</button></form>}
        <div className="waitlist-items">{activeRequests.length ? activeRequests.map((request, index) => {
          const eligible = availableSlots.filter((slot) => appointmentDate(slot) >= request.preferredFrom);
          const chosen = selectedSlots[request.id] && eligible.some((slot) => slot.id === selectedSlots[request.id]) ? selectedSlots[request.id] : eligible[0]?.id ?? '';
          const slot = eligible.find((item) => item.id === chosen);
          return <article className="waitlist-item" key={request.id} style={{ animationDelay: `${index * 45}ms` }}><div className="waitlist-item-top"><div className="waitlist-avatar">{tr(request.patientName.split(' ').map((part) => part[0]).join('').slice(0,2))}</div><div className="waitlist-person"><strong>{tr(request.patientName)}</strong><span>{tr(request.patientPhone)} · {tr(request.treatment)}</span><small>{tr('Available from')} {tr(formatDateLabel(request.preferredFrom))}</small></div><span className={`priority-pill ${request.priority.toLowerCase()}`}>{tr(request.priority)}</span></div><div className="waitlist-offer-row">{eligible.length ? <><label><span>{tr('Offer released slot')}</span><select value={chosen} onChange={(event) => setSelectedSlots((current) => ({ ...current, [request.id]: event.target.value }))}>{eligible.map((item) => <option key={item.id} value={item.id}>{tr(formatDateLabel(appointmentDate(item)))} · {tr(item.time)} · {tr(item.treatment)}</option>)}</select></label><button className="primary-button compact" onClick={() => slot && onBook(request.id, slot.id)} disabled={!slot}><CalendarCheck size={14}/>  {tr('Book this patient')}</button></> : <div className="waitlist-no-slot"><Clock3 size={14}/>  {tr('No released slot matches this patient\'s date yet.')}</div>}</div><button className="waitlist-remove" onClick={() => onRemove(request.id)}>{tr('Remove from list')}</button></article>;
        }) : <div className="module-empty"><Users size={25}/><strong>{tr('No patients are waiting')}</strong><span>{tr('Add a patient who would accept an earlier appointment when one becomes available.')}</span></div>}</div>
      </section>
      <div className="module-side-stack"><section className="panel module-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('NEWLY RELEASED')}</span><h3>{tr('Cancelled appointment slots')}</h3><p>{tr('These times can be offered to waiting patients.')}</p></div><span className="module-count-pill">{tr(availableSlots.length)}  {tr('open')}</span></div>{availableSlots.length ? <div className="released-slot-list">{availableSlots.slice(0,6).map((slot) => <div className="released-slot" key={slot.id}><span className="released-slot-icon"><CalendarDays size={15}/></span><div><strong>{tr(formatDateLabel(appointmentDate(slot)))} · {tr(slot.time)}</strong><small>{tr(slot.id)} · {tr(getDoctorName())}</small></div><span className="released-slot-open">{tr('مفتوح')}</span></div>)}</div> : <div className="module-empty compact"><CheckCircle2 size={22}/><strong>{tr('No future cancellations')}</strong><span>{tr('Newly cancelled future slots will appear here automatically.')}</span></div>}</section><section className="panel module-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('RECENTLY BOOKED')}</span><h3>{tr('Recovered appointments')}</h3></div><span className="module-count-pill success">{tr(bookedRequests.length)}</span></div>{bookedRequests.length ? bookedRequests.slice(0,5).map((request) => <div className="recovered-row" key={request.id}><span><CheckCircle2 size={15}/></span><div><strong>{tr(request.patientName)}</strong><small>{tr(request.bookedAppointmentId)} · {tr(request.treatment)}</small></div><b>{tr('محجوز')}</b></div>) : <div className="module-empty compact"><History size={22}/><strong>{tr('No recovered bookings yet')}</strong><span>{tr('Successful waitlist bookings will be recorded here.')}</span></div>}</section></div>
    </div>
  </section>;
}

type ClinicalRecordsPanelProps = { absenceCases: AbsenceRebookingCase[]; patients: Patient[]; visits: ClinicalVisit[]; appointments: Appointment[]; initialSelectedPatientId: string; onScheduleFollowUp: (visit: ClinicalVisit) => void; onNavigate: (label: string) => void; treatmentPlan: TreatmentPlan; accountEntries: PatientAccountEntry[]; canEditCharges: boolean; canCollect: boolean; onAddCharge: (input: { patientId: string; category: PatientAccountEntry['category']; description: string; amount: number; visitId?: string }) => void; onAddPayment: (input: { patientId: string; category: PatientAccountEntry['category']; description: string; amount: number; method: NonNullable<PatientAccountEntry['method']>; visitId?: string }) => void; onAddRefund: (input: { patientId: string; category: PatientAccountEntry['category']; description: string; amount: number; method: NonNullable<PatientAccountEntry['method']>; visitId?: string; referenceReceiptId: string }) => void; onSelectedPatientChange: (patientId: string) => void; documents: ClinicStoredFile[]; onUploadDocument: (input: Omit<ClinicStoredFile, 'id' | 'uploadedAt'>, file: File) => Promise<void>; onRemoveDocument: (document: ClinicStoredFile) => void };
function ClinicalRecordsPanel({ profileTab, onProfileTabChange, prescriptions, absenceCases, patients, visits, appointments, initialSelectedPatientId, onScheduleFollowUp, onNavigate, treatmentPlan, accountEntries, canEditCharges, canCollect, onAddCharge, onAddPayment, onAddRefund, onSelectedPatientChange, documents, onUploadDocument, onRemoveDocument }: ClinicalRecordsPanelProps & { prescriptions: PrescriptionRecord[]; profileTab: 'Timeline' | 'Financial Account' | 'Documents'; onProfileTabChange: (tab: 'Timeline' | 'Financial Account' | 'Documents') => void }) {
  const [selectedPatientId, setSelectedPatientId] = useState(initialSelectedPatientId || patients[0]?.id || '');
  const [query, setQuery] = useState('');

  useEffect(() => { if (initialSelectedPatientId) setSelectedPatientId(initialSelectedPatientId); }, [initialSelectedPatientId]);
  const selectedPatient = patients.find((patient) => patient.id === selectedPatientId) ?? patients[0];
  const patientVisits = visits.filter((visit) => visit.patientId === selectedPatient?.id);
  const selectedPatientAccount = accountEntries.filter((entry) => entry.patientId === selectedPatient?.id);
  const patientCharges = selectedPatientAccount.filter((entry) => entry.type === 'Charge' || entry.type === 'Adjustment').reduce((sum, entry) => sum + entry.amount, 0);
  const patientPayments = selectedPatientAccount.filter((entry) => entry.type === 'Payment').reduce((sum, entry) => sum + entry.amount, 0);
  const patientRefunds = selectedPatientAccount.filter((entry) => entry.type === 'Refund').reduce((sum, entry) => sum + entry.amount, 0);
  const patientBalance = Math.max(0, patientCharges - patientPayments + patientRefunds);
  if (!selectedPatient) return <div className="module-empty"><Users size={24}/><strong>{tr('No patient records yet')}</strong><span>{tr('Register a patient to begin their medical record.')}</span></div>;
  return <section className="clinic-module clinical-records-module"><div className="module-hero records-hero"><div><span className="eyebrow">{tr('PATIENT 360° · CLINICAL HISTORY')}</span><h2>{tr('Every visit. Every decision. One continuous record.')}</h2><p>{tr('Review the patient\'s medical alerts, chronological visit notes, treatment performed, and planned next steps without overwriting earlier visits.')}</p><div className="module-hero-tags"><span><History size={13}/>  {tr('Visit timeline')}</span><span><HeartPulse size={13}/>  {tr('Medical alerts')}</span><span><FileText size={13}/>  {tr('Clinical documentation')}</span></div></div><div className="records-hero-icon"><FileText size={42}/><span><i/>  {tr('Longitudinal record')}</span></div></div>
    <div className="records-toolbar"><label><span>{tr('Choose patient')}</span><select value={selectedPatient.id} onChange={(event) => { setSelectedPatientId(event.target.value); onSelectedPatientChange(event.target.value); }}>{patients.map((patient) => <option key={patient.id} value={patient.id}>{tr(patient.name)} · {tr(patient.id)}</option>)}</select></label><label className="records-search"><span>{tr('Search this patient\'s timeline')}</span><div><Search size={15}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={tr('Diagnosis, complaint, procedure...')}/></div></label></div>
    <div className="records-patient-card"><div className="records-patient-main"><div className="records-patient-avatar">{tr(selectedPatient.name.split(' ').map((part) => part[0]).join('').slice(0,2))}</div><div><span className="eyebrow">{tr('PATIENT RECORD')}</span><h3>{tr(selectedPatient.name)}</h3><p>{tr(selectedPatient.id)} · {tr(selectedPatient.phone)} · {tr(selectedPatient.gender)}  {tr('· DOB')} {tr(selectedPatient.birthDate ? formatClinicDate(selectedPatient.birthDate, { day: '2-digit', month: 'short', year: 'numeric' }) : 'Not recorded')}</p></div></div><div className="records-alerts"><div className={selectedPatient.allergies && selectedPatient.allergies !== 'None recorded' ? 'alert-active' : ''}><AlertCircle size={15}/><span><small>{tr('Allergies')}</small><strong>{tr(selectedPatient.allergies || 'Not recorded')}</strong></span></div><div><HeartPulse size={15}/><span><small>{tr('Medical history')}</small><strong>{tr(selectedPatient.medicalHistory || 'Not recorded')}</strong></span></div></div></div>
    <div className="patient-profile-summary"><article><small>{tr('Lifetime charges')}</small><strong>{tr(money(patientCharges))}</strong></article><article><small>{tr('Payments received')}</small><strong className="amount-positive">{tr(money(patientPayments))}</strong></article><article><small>{tr('Refunds')}</small><strong className="amount-negative">{tr(money(patientRefunds))}</strong></article><article><small>{tr('Outstanding balance')}</small><strong className={patientBalance > 0 ? 'amount-warning' : 'amount-positive'}>{tr(money(patientBalance))}</strong></article><article><small>{tr('Clinical visits')}</small><strong>{tr(formatClinicNumber(visits.filter((visit) => visit.patientId === selectedPatient.id).length))}</strong></article></div>
    <div className="patient-profile-quick-actions"><button onClick={() => onNavigate('Dental Chart')}><Smile size={14}/>  {tr('Dental chart')}</button><button onClick={() => onNavigate('Treatment Plans')}><ClipboardList size={14}/>  {tr('Treatment plan')}</button><button onClick={() => onNavigate('Prescriptions')}><Pill size={14}/>  {tr('New prescription')}</button><button onClick={() => onNavigate('Lab Cases')}><FlaskConical size={14}/>  {tr('Lab case')}</button><button onClick={() => onNavigate('Patient Recall')}><BellRing size={14}/>    {tr('متابعة')}</button></div>
    {treatmentPlan.patient.toLowerCase() === selectedPatient.name.toLowerCase() && <section className="patient-active-treatment-card"><div><span className="extension-kicker">{tr('ACTIVE TREATMENT PLAN ·')} {tr(treatmentPlan.id)}</span><strong>{tr(treatmentPlan.items.filter((item) => item.status === 'Completed').length)}  {tr('of')} {tr(treatmentPlan.items.length)}  {tr('procedures completed')}</strong><small>{tr(treatmentPlan.items.filter((item) => item.status !== 'Completed').map((item) => item.name).join(' · ') || 'All procedures completed')}</small></div><div className="patient-treatment-progress"><span style={{ width: `${treatmentPlan.items.length ? treatmentPlan.items.filter((item) => item.status === 'Completed').length / treatmentPlan.items.length * 100 : 0}%` }}/></div><button className="extension-secondary-button" onClick={() => onNavigate('Treatment Plans')}>{tr('Open treatment plan')} <ArrowUpRight size={14}/></button></section>}
    <div className="patient-360-tabbar">{(['Timeline','Financial Account','Documents'] as const).map((tab) => <button key={tab} className={profileTab === tab ? 'active' : ''} onClick={() => onProfileTabChange(tab)}>{tab === 'Timeline' ? <History size={15}/> : tab === 'Financial Account' ? <WalletCards size={15}/> : <FileImage size={15}/>} {tr(tab)}</button>)}</div>
    {profileTab === 'Financial Account' ? <PatientAccountPanel patient={selectedPatient} entries={accountEntries} visits={visits.filter((visit) => visit.patientId === selectedPatient.id)} canEditCharges={canEditCharges} canCollect={canCollect} canRefund={canEditCharges} onAddCharge={onAddCharge} onAddPayment={onAddPayment} onAddRefund={onAddRefund}/> : profileTab === 'Documents' ? <PatientFilesPanel patient={selectedPatient} visits={visits.filter((visit) => visit.patientId === selectedPatient.id)} documents={documents} onUpload={onUploadDocument} onRemove={onRemoveDocument} readOnly={false} canRemove={canEditCharges}/> : <PatientVisitTimeline documents={documents} prescriptions={prescriptions} accountEntries={accountEntries} patientId={selectedPatient.id} visits={visits} appointments={appointments} absenceCases={absenceCases} query={query} onScheduleFollowUp={onScheduleFollowUp}/>}
  </section>;
}

type PatientCommunicationPanelProps = { patients: Patient[]; appointments: Appointment[]; cases: AbsenceRebookingCase[]; waitlist: WaitlistRequest[]; contactLogs: ContactLog[]; onLog: (taskId: string, contacted: boolean, channel?: ContactLog['channel']) => void; onAbsenceContact: (caseId: string, contacted: boolean) => void };
type ClinicContactTask = { id: string; patientName: string; phone: string; kind: 'Appointment reminder' | 'Doctor absence notice' | 'Waitlist booking confirmation'; detail: string; due: string; absenceCaseId?: string };
function PatientCommunicationPanel({ patients, appointments, cases, waitlist, contactLogs, onLog, onAbsenceContact }: PatientCommunicationPanelProps) {
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Completed'>('All');
  const tasks: ClinicContactTask[] = [
    ...appointments.filter((appointment) => ['Confirmed','Pending'].includes(appointment.status) && isWithinNextDays(appointmentDate(appointment),2)).map((appointment) => { const patient = patients.find((item) => item.name.toLowerCase() === appointment.patient.toLowerCase() || item.name.toLowerCase().startsWith(appointment.patient.toLowerCase()) || appointment.patient.toLowerCase().startsWith(item.name.toLowerCase())); return { id: `appointment:${appointment.id}`, patientName: appointment.patient, phone: appointment.patientPhone || patient?.phone || '', kind: 'Appointment reminder' as const, detail: `${appointment.id} · ${appointment.treatment}`, due: `${formatDateLabel(appointmentDate(appointment))} · ${appointment.time}` }; }),
    ...cases.filter((item) => item.replacementAppointmentId && item.contactStatus !== 'Contacted').map((item) => ({ id: `absence:${item.id}`, patientName: item.patientName, phone: item.patientPhone, kind: 'Doctor absence notice' as const, detail: `New booking ${item.replacementAppointmentId}`, due: `${formatDateLabel(item.newDate || '')} · ${item.newTime || ''}`, absenceCaseId: item.id })),
    ...waitlist.filter((item) => item.status === 'Booked' && item.bookedAppointmentId).map((item) => ({ id: `waitlist:${item.id}`, patientName: item.patientName, phone: item.patientPhone, kind: 'Waitlist booking confirmation' as const, detail: `${item.bookedAppointmentId} · ${item.treatment}`, due: 'Confirm the earlier appointment' })),
  ];
  const uniqueTasks = tasks.filter((task, index) => tasks.findIndex((item) => item.id === task.id) === index);
  const pending = uniqueTasks.filter((task) => contactLogs.find((log) => log.taskId === task.id)?.status !== 'Contacted');
  const completed = uniqueTasks.filter((task) => contactLogs.find((log) => log.taskId === task.id)?.status === 'Contacted');
  const visible = filter === 'Pending' ? pending : filter === 'Completed' ? completed : uniqueTasks;
  const mark = (task: ClinicContactTask, contacted: boolean) => { if (task.absenceCaseId) onAbsenceContact(task.absenceCaseId, contacted); onLog(task.id, contacted, 'Phone'); };
  return <section className="clinic-module communication-module"><div className="module-hero communication-hero"><div><span className="eyebrow">{tr('PATIENT RELATIONSHIP · FRONT DESK')}</span><h2>{tr('Every patient knows what happens next.')}</h2><p>{tr('One daily worklist for appointment reminders, doctor absence notices, and confirmation calls after an earlier slot is booked.')}</p><div className="module-hero-tags"><span><Phone size={13}/>  {tr('Call tracking')}</span><span><MessageCircle size={13}/>  {tr('WhatsApp handoff')}</span><span><CheckCircle2 size={13}/>  {tr('Completion log')}</span></div></div><div className="communication-hero-graphic"><div className="communication-bubble"><MessageCircle size={23}/><i/></div><span className="comm-orbit comm-orbit-one"/><span className="comm-orbit comm-orbit-two"/><small>{tr('Care updates')}</small></div></div>
    <div className="module-stat-grid"><article><span className="module-stat-icon amber"><Bell size={17}/></span><div><small>{tr('Need attention')}</small><strong>{tr(pending.length)}</strong><em>{tr('Calls or messages not completed')}</em></div></article><article><span className="module-stat-icon teal"><CheckCircle2 size={17}/></span><div><small>{tr('مكتمل')}</small><strong>{tr(completed.length)}</strong><em>{tr('Logged as contacted')}</em></div></article><article><span className="module-stat-icon blue"><Phone size={17}/></span><div><small>{tr('Call attempts')}</small><strong>{tr(contactLogs.reduce((sum,log) => sum + log.attempts,0))}</strong><em>{tr('Across saved communication logs')}</em></div></article></div>
    <section className="panel module-panel communication-list-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('TODAY\'S COMMUNICATION QUEUE')}</span><h3>{tr('Patient contact tasks')}</h3><p>{tr('Use phone or WhatsApp to contact the patient, then record the real outcome.')}</p></div><div className="module-filter-tabs">{(['All','Pending','Completed'] as const).map((value) => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{tr(value)}</button>)}</div></div>{visible.length ? <div className="communication-task-list">{visible.map((task,index) => { const log = contactLogs.find((item) => item.taskId === task.id); const done = log?.status === 'Contacted'; return <article className={`communication-task ${done ? 'done' : ''}`} key={task.id} style={{animationDelay:`${index*35}ms`}}><span className={`communication-kind-icon ${task.kind === 'Doctor absence notice' ? 'absence' : task.kind === 'Waitlist booking confirmation' ? 'waitlist' : 'reminder'}`}>{task.kind === 'Doctor absence notice' ? <CalendarClock size={17}/> : task.kind === 'Waitlist booking confirmation' ? <CalendarCheck size={17}/> : <Bell size={17}/>}</span><div className="communication-task-main"><div className="communication-task-title"><strong>{tr(task.patientName)}</strong><span className={`communication-status ${done ? 'done' : log?.status === 'No answer' ? 'retry' : 'pending'}`}>{tr(done ? 'تم الإبلاغ' : log?.status === 'No answer' ? 'No answer · retry' : 'معلق')}</span></div><p>{tr(task.kind)} · {tr(task.detail)}</p><small>{tr(task.due)} · {tr(task.phone || 'No phone number on file')}</small>{log && <small className="communication-log-note">{tr('Attempts:')} {tr(log.attempts)}  {tr('· Last attempt')} {tr(formatClinicDateTime(log.lastAttemptAt))} · {tr(log.channel || 'Phone')}</small>}</div><div className="communication-task-actions">{task.phone ? <><a href={`tel:${task.phone}`} className="secondary-button compact"><Phone size={13}/>  {tr('Call')}</a><a href={`https://wa.me/${task.phone.replace(/[^0-9]/g,'')}`} target="_blank" rel="noreferrer" className="whatsapp-link"><MessageCircle size={13}/>    {tr('واتساب')}</a></> : <span className="module-missing-phone">{tr('Phone missing')}</span>}{!done && <><button className="no-answer-mini" disabled={!task.phone} onClick={() => mark(task,false)}>{tr('لا يوجد رد')}</button><button className="confirm-contact-button" disabled={!task.phone} onClick={() => mark(task,true)}><Check size={13}/>    {tr('تم الإبلاغ')}</button></>}</div></article>; })}</div> : <div className="module-empty"><CheckCircle2 size={27}/><strong>{tr(filter === 'Completed' ? 'No completed contacts in this queue' : 'Your communication queue is clear')}</strong><span>{tr('Upcoming appointments, booked waitlist offers, and doctor absence rebookings appear here automatically.')}</span></div>}</section>
    <div className="communication-guidance"><MessageCircle size={16}/><span>{tr('Messages are not sent automatically in this prototype. Use the WhatsApp handoff or phone call, then mark the actual outcome so the clinic has a reliable contact history.')}</span></div>
  </section>;
}

type DailyClosingPanelProps = { canRecordExpenses: boolean; entries: FinanceEntry[]; closings: DailyClosing[]; drawer: DrawerPreview | null; onAddEntry: (input: { direction: FinanceEntry['direction']; category: FinanceEntry['category']; description: string; amount: number; method: FinanceEntry['method']; patientName?: string }) => void; onCloseDay: (note: string, countedCash: number, openingCash: number) => void };
function DailyClosingPanel({ canRecordExpenses, entries, closings, drawer, onAddEntry, onCloseDay }: DailyClosingPanelProps) {
  const [direction, setDirection] = useState<FinanceEntry['direction']>(canRecordExpenses ? 'Expense' : 'Income');
  const [category, setCategory] = useState<FinanceEntry['category']>(canRecordExpenses ? 'Operating expense' : 'Consultation fee');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<FinanceEntry['method']>('Cash');
  const [patientName, setPatientName] = useState('');
  const [closingNote, setClosingNote] = useState('');
  const [actualCashCount, setActualCashCount] = useState('');
  const [openingCash, setOpeningCash] = useState('0.00');
  useEffect(() => { if (!canRecordExpenses && direction === 'Expense') { setDirection('Income'); setCategory('Consultation fee'); } }, [canRecordExpenses, direction]);
  const todaysEntries = entries.filter((entry) => entry.date === dateKey()).sort((a,b) => b.createdAt.localeCompare(a.createdAt));
  const todaysIncome = todaysEntries.filter((entry) => entry.direction === 'Income').reduce((sum,entry) => sum + entry.amount,0);
  const todaysExpenses = todaysEntries.filter((entry) => entry.direction === 'Expense').reduce((sum,entry) => sum + entry.amount,0);
  const todayClosing = closings.find((closing) => closing.date === dateKey());
  const monthEntries = entries.filter((entry) => entry.date.slice(0,7) === dateKey().slice(0,7));
  const monthNet = monthEntries.reduce((sum,entry) => sum + (entry.direction === 'Income' ? entry.amount : -entry.amount),0);
  const visibleLedgerEntries = canRecordExpenses ? todaysEntries : todaysEntries.filter((entry) => entry.direction === 'Income');
  const nonCashIncome = todaysEntries.filter((entry) => entry.direction === 'Income' && entry.method !== 'Cash').reduce((sum, entry) => sum + entry.amount, 0);
  const submitEntry = (event: React.FormEvent<HTMLFormElement>) => { event.preventDefault(); onAddEntry({ direction, category: direction === 'Expense' ? 'Operating expense' : category, description, amount: Number(amount), method, patientName: patientName || undefined }); setDescription(''); setAmount(''); setPatientName(''); };
  const expectedCash = Number(openingCash) + Number(drawer?.cash_collected_net ?? 0) - Number(drawer?.authorized_cash_expenses ?? 0) - Number(drawer?.owner_cash_withdrawals ?? 0);
  const submitClose = () => { const counted = Number(actualCashCount); if (!actualCashCount || !Number.isFinite(counted) || counted < 0 || !Number.isFinite(Number(openingCash)) || Number(openingCash) < 0 || !drawer) { window.alert('Enter valid opening and counted cash amounts before closing.'); return; } if (window.confirm('Close today\'s accounts? This saves a closing snapshot and locks further transactions for today.')) onCloseDay(closingNote, counted, Number(openingCash)); };
  return <section className="clinic-module closing-module"><div className="module-hero closing-hero"><div><span className="eyebrow">{tr('FINANCE CONTROL · END OF DAY')}</span><h2>{tr('Know exactly what came in, what went out, and what remains.')}</h2><p>{tr('Record consultation fees and other receipts separately from treatment plan payments. Add daily expenses, reconcile payment methods, and close the day with a saved snapshot.')}</p><div className="module-hero-tags"><span><Banknote size={13}/>  {tr('Cash control')}</span><span><ReceiptText size={13}/>  {tr('Transaction ledger')}</span><span><LockIconFallback/>  {tr('Auditable close')}</span></div></div><div className="closing-hero-symbol"><ReceiptText size={43}/><strong>{tr('Daily close')}</strong><small>{tr(formatDateLabel(dateKey()))}</small></div></div>
    <div className="module-stat-grid closing-stats">{canRecordExpenses ? <><article><span className="module-stat-icon teal"><TrendingUp size={17}/></span><div><small>{tr('Today\'s income')}</small><strong>{tr(money(todaysIncome))}</strong><em>{tr('All recorded receipts')}</em></div></article><article><span className="module-stat-icon coral"><TrendingDown size={17}/></span><div><small>{tr('Today\'s expenses')}</small><strong>{tr(money(todaysExpenses))}</strong><em>{tr('Operating expenses')}</em></div></article><article><span className="module-stat-icon blue"><WalletCards size={17}/></span><div><small>{tr('Net for today')}</small><strong>{tr(money(todaysIncome - todaysExpenses))}</strong><em>{tr('Income less expenses')}</em></div></article><article><span className="module-stat-icon violet"><CalendarCheck size={17}/></span><div><small>{tr('This month net')}</small><strong>{tr(money(monthNet))}</strong><em>{tr('Based on recorded entries')}</em></div></article></> : <><article><span className="module-stat-icon teal"><TrendingUp size={17}/></span><div><small>{tr('Today\'s collections')}</small><strong>{tr(money(todaysIncome))}</strong><em>{tr('Patient receipts only')}</em></div></article><article><span className="module-stat-icon blue"><WalletCards size={17}/></span><div><small>{tr('Expected drawer cash')}</small><strong>{tr(money(expectedCash))}</strong><em>{tr('After recorded cash adjustments')}</em></div></article><article><span className="module-stat-icon violet"><CreditCard size={17}/></span><div><small>{tr('Card & transfers')}</small><strong>{tr(money(nonCashIncome))}</strong><em>{tr('Non-cash collections')}</em></div></article><article><span className="module-stat-icon amber"><CalendarCheck size={17}/></span><div><small>{tr('Collection entries')}</small><strong>{tr(formatClinicNumber(visibleLedgerEntries.length))}</strong><em>{tr('Today\'s recorded receipts')}</em></div></article></>}</div>
    <div className="closing-workspace"><section className="panel module-panel closing-ledger-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('DAILY CASHBOOK')}</span><h3>{tr(canRecordExpenses ? "Today's transaction ledger" : "Today's collection ledger")}</h3><p>{tr(visibleLedgerEntries.length)}  {tr('entries · newest first')}</p></div><span className={`closing-status-pill ${todayClosing ? 'closed' : 'open'}`}>{tr(todayClosing ? 'Day closed' : 'Open day')}</span></div><div className="ledger-method-summary"><div><small>{tr('نقدي')}</small><strong>{tr(money(todaysEntries.filter((item) => item.direction === 'Income' && item.method === 'Cash').reduce((sum,item)=>sum+item.amount,0)))}</strong></div><div><small>{tr('بطاقة')}</small><strong>{tr(money(todaysEntries.filter((item) => item.direction === 'Income' && item.method === 'Card').reduce((sum,item)=>sum+item.amount,0)))}</strong></div><div><small>{tr('تحويل بنكي')}</small><strong>{tr(money(todaysEntries.filter((item) => item.direction === 'Income' && item.method === 'Bank transfer').reduce((sum,item)=>sum+item.amount,0)))}</strong></div></div><div className="daily-ledger-list">{visibleLedgerEntries.length ? visibleLedgerEntries.map((entry) => <div className="daily-ledger-row" key={entry.id}><span className={`ledger-direction-icon ${entry.direction.toLowerCase()}`}>{entry.direction === 'Income' ? <TrendingUp size={15}/> : <TrendingDown size={15}/>}</span><div><strong>{tr(entry.description)}</strong><small>{tr(entry.category)} · {tr(entry.method)}{tr(entry.patientName ? ` · ${entry.patientName}` : '')}</small></div><strong className={entry.direction === 'Income' ? 'ledger-income' : 'ledger-expense'}>{tr(entry.direction === 'Income' ? '+' : '−')}{tr(money(entry.amount))}</strong></div>) : <div className="module-empty compact"><ReceiptText size={22}/><strong>{tr('No transactions entered today')}</strong><span>{tr('Record receipts and expenses to build the closing statement.')}</span></div>}</div></section>
      <aside className="closing-side-stack"><section className="panel module-panel entry-form-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('MANUAL ENTRY')}</span><h3>{tr('Add a transaction')}</h3><p>{tr(canRecordExpenses ? 'Use this for receipts, consultation fees, other income, and operating expenses.' : 'Record patient collections and consultation fees. Expense entry is reserved for the doctor/clinic owner.')}</p></div></div><form className="closing-entry-form" onSubmit={submitEntry}><label><span>{tr('Entry type')}</span><select value={direction} onChange={(event) => { setDirection(event.target.value as FinanceEntry['direction']); setCategory(event.target.value === 'Expense' ? 'Operating expense' : 'Consultation fee'); }}><option value={tr('Income')}>{tr('دخل')}</option>{canRecordExpenses && <option value={tr('Expense')}>{tr('مصروف')}</option>}</select></label>{direction === 'Income' && <label><span>{tr('Income category')}</span><select value={category} onChange={(event) => setCategory(event.target.value as FinanceEntry['category'])}><option>{tr('Consultation fee')}</option><option>{tr('Other income')}</option></select></label>}<label><span>{tr('Description')}</span><input value={description} onChange={(event) => setDescription(event.target.value)} placeholder={direction === 'Expense' ? 'e.g. Dental supplies' : 'e.g. Consultation fee'} required/></label><label><span>{tr('Patient (optional)')}</span><input value={patientName} onChange={(event) => setPatientName(event.target.value)} placeholder={tr('Patient name')}/></label><div className="closing-form-row"><label><span>{tr('Amount')}</span><input type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" required/></label><label><span>{tr('Method')}</span><select value={method} onChange={(event) => setMethod(event.target.value as FinanceEntry['method'])}><option value={tr('Cash')}>{tr('نقدي')}</option><option value={tr('Card')}>{tr('بطاقة')}</option><option value={tr('Bank transfer')}>{tr('تحويل بنكي')}</option><option value={tr('Other')}>{tr('أخرى')}</option></select></label></div><button type="submit" className="primary-button" disabled={Boolean(todayClosing) || !amount || !description.trim()}><Plus size={14}/>  {tr('Save to ledger')}</button>{todayClosing && <p className="closing-locked-note"><LockIconFallback/>  {tr('Day closed. New entries are locked.')}</p>}</form></section><section className={`daily-close-card ${todayClosing ? 'closed' : ''}`}><div className="daily-close-card-icon">{todayClosing ? <CheckCircle2 size={22}/> : <ReceiptText size={22}/>}</div><div><span className="eyebrow">{tr('END OF DAY')}</span><h3>{tr(todayClosing ? 'Closing completed' : "Ready to close today's accounts?")}</h3><p>{tr(todayClosing ? `Closed at ${formatClinicDateTime(todayClosing.closedAt, { hour: '2-digit', minute: '2-digit' })}. This snapshot is retained for audit.` : 'Review the totals and add a note before closing. The snapshot cannot be overwritten from this screen.')}</p></div>{!todayClosing ? <><label className="flow-deposit">{tr('Opening cash')}<input type="number" min="0" step="0.01" value={openingCash} onChange={(event) => setOpeningCash(event.target.value)}/></label><div className="cash-reconciliation"><div><small>{tr('Expected drawer cash')}</small><strong>{tr(money(expectedCash))}</strong></div><label><span>{tr('Actual cash counted')}</span><input type="number" min="0" step="0.01" value={actualCashCount} onChange={(event) => setActualCashCount(event.target.value)} placeholder={tr('Enter counted cash')}/></label></div><textarea value={closingNote} onChange={(event) => setClosingNote(event.target.value)} placeholder={tr('Cash count, handover notes, discrepancies...')} rows={2}/></> : <div className="cash-reconciliation closed-reconciliation"><div><small>{tr('Expected cash')}</small><strong>{tr(money(todayClosing.expectedCash))}</strong></div><div><small>{tr('Counted cash')}</small><strong>{tr(money(todayClosing.countedCash))}</strong></div><div><small>{tr('Variance')}</small><strong className={Math.abs(todayClosing.cashVariance) > .005 ? 'ledger-expense' : 'ledger-income'}>{tr(money(todayClosing.cashVariance))}</strong></div></div>}<button className={todayClosing ? 'secondary-button' : 'primary-button'} disabled={Boolean(todayClosing)} onClick={submitClose}>{todayClosing ? <><CheckCircle2 size={14}/>    {tr('مغلق')}</> : <><LockIconFallback/>  {tr('Close business day')}</>}</button></section></aside></div>
    <section className="panel module-panel closing-history-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('AUDIT TRAIL')}</span><h3>{tr('Previous daily closings')}</h3><p>{tr('Saved closing snapshots are kept as read-only records.')}</p></div><span className="module-count-pill">{tr(closings.length)}  {tr('records')}</span></div>{closings.length ? <div className="closing-history-list">{closings.map((closing) => <div className="closing-history-row" key={closing.id}><span className="history-check"><CheckCircle2 size={16}/></span><div><strong>{tr(formatDateLabel(closing.date))} · {tr(closing.id)}</strong><small>{tr(closing.transactionCount)}  {tr('transactions · Closed')} {tr(formatClinicDateTime(closing.closedAt))}</small>{closing.note && <small>{tr('Note:')} {tr(closing.note)}</small>}<small>{tr('Cash variance:')} {tr(money(closing.cashVariance))}</small></div>{canRecordExpenses && <div><small>{tr('Net')}</small><strong>{tr(money(closing.net))}</strong></div>}</div>)}</div> : <div className="module-empty compact"><History size={22}/><strong>{tr('No previous closings')}</strong><span>{tr('Daily close records will be kept here for review.')}</span></div>}</section>
  </section>;
}

function LockIconFallback() { return <Lock size={13}/>; }

function FinancePanel({ entries, onAction, onNavigate }: { entries: FinanceEntry[]; onAction: (message: string) => void; onNavigate: (label: string) => void }) {
  const monthEntries = entries.filter((entry) => entry.date.slice(0,7) === dateKey().slice(0,7));
  const todayEntries = entries.filter((entry) => entry.date === dateKey());
  const monthIncome = monthEntries.filter((entry) => entry.direction === 'Income').reduce((sum,entry) => sum + entry.amount,0);
  const monthExpenses = monthEntries.filter((entry) => entry.direction === 'Expense').reduce((sum,entry) => sum + entry.amount,0);
  const todayIncome = todayEntries.filter((entry) => entry.direction === 'Income').reduce((sum,entry) => sum + entry.amount,0);
  return <section className="clinic-module finance-module"><div className="module-hero finance-hero"><div><span className="eyebrow">{tr('FINANCE · REVENUE VISIBILITY')}</span><h2>{tr('A live view of the clinic\'s money movement.')}</h2><p>{tr('View recorded receipts and expenses, keep consultation income distinct from treatment payments, and move into daily closing when the front desk is ready.')}</p><div className="module-hero-tags"><span><WalletCards size={13}/>  {tr('Cashbook')}</span><span><ReceiptText size={13}/>  {tr('Receipts')}</span><span><TrendingUp size={13}/>  {tr('Revenue tracking')}</span></div></div><div className="finance-hero-icon"><Banknote size={42}/><strong>{tr(money(monthIncome - monthExpenses))}</strong><small>{tr('Net this month')}</small></div></div>
    <div className="module-stat-grid"><article><span className="module-stat-icon teal"><TrendingUp size={17}/></span><div><small>{tr('Income this month')}</small><strong>{tr(money(monthIncome))}</strong><em>{tr('All recorded receipt categories')}</em></div></article><article><span className="module-stat-icon coral"><TrendingDown size={17}/></span><div><small>{tr('Expenses this month')}</small><strong>{tr(money(monthExpenses))}</strong><em>{tr('Operating expenses')}</em></div></article><article><span className="module-stat-icon blue"><Banknote size={17}/></span><div><small>{tr('Collected today')}</small><strong>{tr(money(todayIncome))}</strong><em>{tr(todayEntries.length)}  {tr('transactions entered today')}</em></div></article></div>
    <section className="panel module-panel finance-ledger-panel"><div className="module-panel-head"><div><span className="eyebrow">{tr('RECENT TRANSACTIONS')}</span><h3>{tr('Financial ledger')}</h3><p>{tr('Recorded transactions only · newest first')}</p></div><button className="primary-button compact" onClick={() => onNavigate('Daily Closing')}><ReceiptText size={14}/>  {tr('Open daily closing')}</button></div>{entries.length ? <div className="daily-ledger-list">{entries.slice(0,12).map((entry) => <div className="daily-ledger-row" key={entry.id}><span className={`ledger-direction-icon ${entry.direction.toLowerCase()}`}>{entry.direction === 'Income' ? <TrendingUp size={15}/> : <TrendingDown size={15}/>}</span><div><strong>{tr(entry.description)}</strong><small>{tr(formatDateLabel(entry.date))} · {tr(entry.category)} · {tr(entry.method)}{tr(entry.patientName ? ` · ${entry.patientName}` : '')}</small></div><strong className={entry.direction === 'Income' ? 'ledger-income' : 'ledger-expense'}>{tr(entry.direction === 'Income' ? '+' : '−')}{tr(money(entry.amount))}</strong></div>)}</div> : <div className="module-empty"><ReceiptText size={24}/><strong>{tr('No recorded transactions yet')}</strong><span>{tr('New payments and manual receipt or expense entries will be listed here.')}</span></div>}</section>
    <div className="finance-separation-note"><Stethoscope size={17}/><span><strong>{tr('Consultation fees remain separate.')}</strong>  {tr('Record them under the Consultation fee category; treatment-plan payments continue to be registered through the treatment plan and are added to this ledger automatically.')}</span></div>
  </section>;
}

function FinanceSummary({ entries, onOpenFinance }: { entries: FinanceEntry[]; onOpenFinance: () => void }) {
  const month = dateKey().slice(0, 7);
  const monthRows = entries.filter((entry) => entry.date.slice(0, 7) === month);
  const consultation = monthRows.filter((entry) => entry.direction === 'Income' && entry.category === 'Consultation fee').reduce((sum, entry) => sum + entry.amount, 0);
  const treatment = monthRows.filter((entry) => entry.direction === 'Income' && entry.category === 'Treatment payment').reduce((sum, entry) => sum + entry.amount, 0);
  const total = monthRows.filter((entry) => entry.direction === 'Income').reduce((sum, entry) => sum + entry.amount, 0);
  const maxValue = Math.max(consultation, treatment, 1);
  return <div className="panel finance-summary"><div className="panel-header"><div><h2>{tr('Financial snapshot')}</h2><p>{tr('Current month · Egyptian Pound')}</p></div><button className="text-button" onClick={onOpenFinance}>{tr('View finance')} <ArrowUpRight size={14}/></button></div><div className="finance-total"><div><span>{tr('Collected this month')}</span><strong>{tr(money(total))}</strong><p><b>{tr(monthRows.length)}</b>  {tr('ledger transactions recorded')}</p></div><div className="finance-ring"><span>{tr(total > 0 ? 'مباشر' : '—')}</span><small>{tr('ledger')}</small></div></div><div className="finance-bars"><div><span>{tr('Consultations')} <b>{tr(money(consultation))}</b></span><i><em style={{ width: `${Math.round(consultation / maxValue * 100)}%` }} /></i></div><div><span>{tr('Treatment plans')} <b>{tr(money(treatment))}</b></span><i><em className="teal-bar" style={{ width: `${Math.round(treatment / maxValue * 100)}%` }} /></i></div></div></div>;
}

function UpcomingList({ appointments, onAction }: { appointments: Appointment[]; onAction: (message: string) => void }) {
  const nextAppointments = appointments
    .filter((item) => !['Cancelled', 'Rescheduled', 'Completed', 'Needs reschedule'].includes(item.status) && isWithinNextDays(appointmentDate(item), 7) && isAppointmentSlotInFuture(item))
    .sort((a, b) => appointmentDate(a).localeCompare(appointmentDate(b)) || timeToMinutes(a.time) - timeToMinutes(b.time))
    .slice(0, 4);
  return <div className="panel upcoming-panel"><PanelHeader title={tr('Upcoming appointments')} subtitle={tr('Next 7 days · one doctor schedule')} action={tr('View all')} onAction={onAction} /><div className="upcoming-list">{nextAppointments.length ? nextAppointments.map((appointment, index) => <UpcomingItem key={appointment.id} date={appointmentDate(appointment)} time={appointment.time} name={appointment.patient} treatment={appointment.treatment} avatar={appointment.patient.split(' ').map((part) => part[0]).join('').slice(0,2)} tone={['blue', 'teal', 'gold', 'coral'][index % 4]} onAction={onAction} />) : <div className="module-empty compact"><CalendarDays size={22}/><strong>{tr('No upcoming appointments')}</strong><span>{tr('The next seven days are currently clear.')}</span></div>}</div></div>;
}

function UpcomingItem({ date, time, name, treatment, avatar, tone, onAction }: { date: string; time: string; name: string; treatment: string; avatar: string; tone: string; onAction: (message: string) => void }) {
  const dateValue = new Date(`${date}T00:00:00Z`);
  const dayNumber = new Intl.DateTimeFormat('en-GB', { timeZone: CLINIC_TIME_ZONE, day: '2-digit' }).format(dateValue);
  const monthName = new Intl.DateTimeFormat('en-GB', { timeZone: CLINIC_TIME_ZONE, month: 'short' }).format(dateValue).toUpperCase();
  return <button className="upcoming-item" onClick={() => onAction(`${name}'s appointment opened`)}><div className={`date-chip ${tone}`}><strong>{tr(dayNumber)}</strong><span>{tr(monthName)}</span></div><div className={`avatar avatar-${tone}`}>{tr(avatar)}</div><div><strong>{tr(name)}</strong><span>{tr(treatment)} · {tr(time)}</span></div><ChevronRight size={16} className="muted-icon" /></button>;
}

function PatientDirectory({ patients, accountEntries, canRegister, showBalances, searchTerm, onOpenPatient, onAddPatient }: { patients: Patient[]; accountEntries: PatientAccountEntry[]; canRegister: boolean; showBalances: boolean; searchTerm: string; onOpenPatient: (patient: Patient) => void; onAddPatient: () => void }) {
  const [localSearch, setLocalSearch] = useState(searchTerm);
  const [statusFilter, setStatusFilter] = useState('All');
  useEffect(() => setLocalSearch(searchTerm), [searchTerm]);
  const filtered = patients.filter((p) => [p.name, p.id, p.phone, p.email].join(' ').toLowerCase().includes(localSearch.trim().toLowerCase()) && (statusFilter === 'All' || p.status === statusFilter));
  const patientBalance = (patient: Patient) => {
    const rows = accountEntries.filter((item) => item.patientId === patient.id);
    if (!rows.length) return patient.balance;
    const balance = rows.reduce((sum, item) => sum + (item.type === 'Charge' || item.type === 'Adjustment' ? item.amount : item.type === 'Payment' ? -item.amount : item.type === 'Refund' ? item.amount : 0), 0);
    return money(Math.max(0, balance));
  };
  const exportList = () => {
    const csv = [['Patient ID', 'Name', 'Phone', 'Last visit', 'Status', ...(showBalances ? ['Balance'] : [])], ...filtered.map((p) => [p.id, p.name, p.phone, p.lastVisit, p.status, ...(showBalances ? [patientBalance(p)] : [])])].map((row) => row.map((cell) => '"' + cell.replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a'); link.href = url; link.download = 'patient-directory.csv'; link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <section className="panel directory-panel"><PanelHeader title={tr('Patient directory')} subtitle={`${filtered.length} patients match your search`} action={tr('Export list')} onAction={exportList} /><div className="directory-toolbar"><div className="directory-filter"><Search size={16} /><input placeholder={tr('Search patients')} aria-label={tr('Search patients')} value={localSearch} onChange={(e) => setLocalSearch(e.target.value)} /></div><label className="secondary-button"><SlidersHorizontal size={15}/><select aria-label={tr('Status')} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="All">{tr('All statuses')}</option><option value="Active">{tr('Active')}</option><option value="Follow-up">{tr('Follow-up')}</option></select></label>{canRegister && <button className="primary-button compact" onClick={onAddPatient}><Plus size={15} />  {tr('Add patient')}</button>}</div><div className={`patient-table ${showBalances ? '' : 'no-balance'}`}><div className="table-head"><span>{tr('Patient')}</span><span>{tr('Contact')}</span><span>{tr('Last visit')}</span>{showBalances && <span>{tr('Balance')}</span>}<span>{tr('Status')}</span><span /></div>{filtered.map((patient) => <button className="table-row" key={patient.id} onClick={() => onOpenPatient(patient)}><div className="patient-cell"><div className="avatar avatar-patient">{tr(patient.name.split(' ').map((part) => part[0]).join('').slice(0, 2))}</div><div><strong>{tr(patient.name)}</strong><span>{tr(patient.id)}</span></div></div><span>{tr(patient.phone)}</span><span>{tr(patient.lastVisit)}</span>{showBalances && <strong className={patientBalance(patient) !== money(0) && patientBalance(patient) !== 'EGP 0.00' ? 'warning-text' : ''}>{tr(patientBalance(patient))}</strong>}<span className="table-status"><i />{tr(patient.status)}</span><ChevronRight size={16} className="muted-icon" /></button>)}</div></section>;
}

function PatientRegistrationModal({ form, initialCheckIn, consultationFee, onClose, onSubmit }: { form: PatientFormState; initialCheckIn: boolean; consultationFee: number; onClose: () => void; onSubmit: (values: PatientRegistrationValues, checkIn?: boolean, payment?: { amount: number; method: 'Cash' | 'Instapay' | 'Card' }) => Promise<void> }) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [initialPayment, setInitialPayment] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'Instapay' | 'Card'>('Cash');
  const [paymentError, setPaymentError] = useState('');
  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<PatientRegistrationValues>({ resolver: zodResolver(patientRegistrationSchema), defaultValues: form, mode: 'onTouched' });
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="registration-modal" role="dialog" aria-modal="true" aria-labelledby="registration-title"><div className="modal-header"><div><div className="eyebrow">{tr('Patient records')}</div><h2 id="registration-title">{tr('Register a new patient')}</h2><p>{tr('Create a complete patient record for the care team.')}</p></div><button className="modal-close" aria-label={tr('Close patient registration')} onClick={onClose}><X size={18} /></button></div>
    <form onSubmit={handleSubmit(async (values) => {
      const amount = Number(initialPayment);
      if (checkIn && initialPayment && (!Number.isFinite(amount) || amount <= 0 || amount > consultationFee)) {
        setPaymentError(t('Enter an amount greater than zero and no more than the consultation fee.', 'أدخل مبلغًا أكبر من صفر ولا يتجاوز رسوم الكشف.')); return;
      }
      await onSubmit(values, checkIn, checkIn && amount > 0 ? { amount, method: paymentMethod } : undefined);
    })} noValidate><div className="registration-grid">
      <label className="field-wide"><span>{tr('Full name')} <b>*</b></span><input autoFocus placeholder={tr('Enter patient full name')} {...register('fullName')} />{errors.fullName && <small className="field-validation-error">{tr(errors.fullName.message)}</small>}</label>
      <label><span>{tr('Phone number')} <b>*</b></span><input placeholder="+20 010 0000 0000" inputMode="tel" {...register('phone')} />{errors.phone && <small className="field-validation-error">{tr(errors.phone.message)}</small>}</label>
      <label><span>{tr('Date of birth')}</span><ClinicDatePicker value={watch('birthDate') ?? ''} onChange={(value) => setValue('birthDate', value, { shouldValidate: true })} label={tr('Select birth date')} maxDate={dateKey()} compact />{errors.birthDate && <small className="field-validation-error">{tr(errors.birthDate.message)}</small>}</label>
      <label><span>{tr('Gender')}</span><select {...register('gender')}><option value="">{tr('Select gender')}</option><option value={tr('Female')}>{tr('أنثى')}</option><option value={tr('Male')}>{tr('ذكر')}</option><option>{tr('Prefer not to say')}</option></select></label>
      <label><span>{tr('Email address')}</span><input type="email" placeholder={tr('patient@example.com')} {...register('email')} />{errors.email && <small className="field-validation-error">{tr(errors.email.message)}</small>}</label>
      <label className="field-wide"><span>{tr('Emergency contact')}</span><input placeholder={tr('Name and phone number')} {...register('emergencyContact')} /></label>
      <label><span>{tr('Medical history')}</span><textarea placeholder={tr('Conditions, medications, or previous surgeries')} rows={3} {...register('medicalHistory')} /></label>
      <label><span>{tr('Allergies')}</span><textarea placeholder={tr('Known allergies')} rows={3} {...register('allergies')} /></label>
    </div><label className="flow-checkin"><input type="checkbox" checked={checkIn} onChange={(e) => setCheckIn(e.target.checked)}/>{tr('Check in today and issue a queue number')}</label>
      {checkIn && consultationFee > 0 && <div className="registration-payment"><strong>{t('Collect consultation fee now', 'تحصيل الكشف الآن')}</strong><small>{t('Consultation fee', 'رسوم الكشف')} {money(consultationFee)} · {t('Leave blank if unpaid.', 'اترك المبلغ فارغًا لو لم يدفع بعد.')}</small>
        <div className="registration-grid"><label>{t('Amount paid', 'المبلغ المدفوع')}<input type="number" min="0.01" max={consultationFee} step="0.01" value={initialPayment} onChange={(e) => { setInitialPayment(e.target.value); setPaymentError(''); }}/></label>
          <label>{t('Payment method', 'طريقة الدفع')}<select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value as typeof paymentMethod)}><option value="Cash">{t('Cash', 'كاش')}</option><option value="Instapay">InstaPay</option><option value="Card">{t('Card', 'بطاقة')}</option></select></label></div>
        {paymentError && <p role="alert">{paymentError}</p>}</div>}
      <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>{tr('Cancel')}</button><button type="submit" className="primary-button" disabled={isSubmitting}><CheckCircle2 size={15} />  {tr('Register patient')}</button></div></form></section></div>;
}

function DraggableScheduleAppointment({ appointment, canManageAppointments, statusOptions, onStatusChange, onEdit }: {
  appointment: Appointment;
  canManageAppointments: boolean;
  statusOptions: AppointmentStatus[];
  onStatusChange: (id: string, status: AppointmentStatus) => void;
  onEdit: (appointment: Appointment) => void;
}) {
  const disabled = !canManageAppointments || appointment.status === 'Needs reschedule' || ['Completed', 'Cancelled', 'Rescheduled'].includes(appointment.status);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: appointment.id, disabled, data: { appointmentId: appointment.id, time: appointment.time, date: appointmentDate(appointment) } });
  return <article ref={setNodeRef} style={{ transform: CSS.Translate.toString(transform), opacity: isDragging ? 0.34 : 1, zIndex: isDragging ? 4 : undefined }} className={`live-appointment-card ${appointment.accent} ${appointment.status === 'Needs reschedule' ? 'needs-reschedule-card' : ''} ${isDragging ? 'is-dragging' : ''}`}>
    <button type="button" className="drag-grip" aria-label={`Drag ${appointment.patient} to another time`} title={disabled ? 'This appointment cannot be moved' : 'Drag to another time'} {...attributes} {...listeners} disabled={disabled}><span /><span /><span /><span /><span /><span /></button>
    <div className="live-appointment-main"><strong>{tr(appointment.patient)}</strong><span>{tr(appointment.treatment)} · {tr(appointment.id)}</span></div>
    <select aria-label={`Status for ${appointment.patient}`} value={appointment.status} disabled={!canManageAppointments || appointment.status === 'Needs reschedule'} onChange={(event) => onStatusChange(appointment.id, event.target.value as AppointmentStatus)}>{statusOptions.map((status) => <option key={status} value={status} disabled={['Needs reschedule', 'Rescheduled', 'Awaiting return'].includes(status)}>{tr(status)}</option>)}</select>
    {canManageAppointments && <button className="schedule-edit-button" aria-label={`Edit ${appointment.patient} appointment`} disabled={appointment.status === 'Needs reschedule'} title={appointment.status === 'Needs reschedule' ? 'Use Doctor Availability to rebook this patient' : 'Edit appointment'} onClick={() => onEdit(appointment)}><Pencil size={14} /></button>}
  </article>;
}

function DroppableScheduleDate({ day, number, value, selected, dragging, onSelect }: {
  day: string;
  number: string;
  value: string;
  selected: boolean;
  dragging: boolean;
  onSelect: (date: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `date:${value}`, data: { date: value } });
  return <button ref={setNodeRef} type="button" className={`${selected ? 'active' : ''} ${dragging && isOver ? 'drop-date-over' : ''}`} onClick={() => onSelect(value)} aria-label={`Show appointments for ${day} ${number}`}>
    <span>{tr(day)}</span><strong>{tr(number)}</strong>
  </button>;
}

function DroppableScheduleSlot({ time, hasAppointment, dragging, children }: { time: string; hasAppointment: boolean; dragging: boolean; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: `slot:${time}`, data: { time } });
  return <div ref={setNodeRef} className={`live-time-slot ${dragging ? 'drop-ready' : ''} ${hasAppointment ? 'has-appointment' : ''} ${isOver ? 'drop-over' : ''}`}>
    <span className="slot-time-label">{tr(time)}</span><div className="slot-content">{tr(children)}</div>
  </div>;
}

function AppointmentsPanel({ canManageAppointments, appointments: appointmentRows, selectedDate, onSelectDate, onAction, onMove, onEdit, onAdd, onStatusChange, clinicalVisits, onScheduleFollowUp, absences, onOpenAvailability }: {
  canManageAppointments: boolean;
  appointments: Appointment[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onAction: (message: string) => void;
  onMove: (appointmentId: string, nextDate: string, nextTime: string) => boolean;
  onEdit: (appointment: Appointment) => void;
  onAdd: () => void;
  onStatusChange: (appointmentId: string, status: AppointmentStatus) => void;
  clinicalVisits: ClinicalVisit[];
  onScheduleFollowUp: (visit: ClinicalVisit) => void;
  absences: DoctorAbsence[];
  onOpenAvailability: () => void;
}) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [draggedAppointment, setDraggedAppointment] = useState<Appointment | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 7 } }), useSensor(TouchSensor, { activationConstraint: { delay: 160, tolerance: 7 } }), useSensor(KeyboardSensor));
  const timeSlots = CLINIC_TIME_SLOTS;
  const statusOptions: AppointmentStatus[] = ['Confirmed', 'Pending', 'Checked in', 'Waiting', 'In consultation', 'Plan sent', 'Payment pending', 'In treatment', 'Awaiting return', 'Follow-up needed', 'Needs reschedule', 'Rescheduled', 'Completed', 'Cancelled'];
  const dayAppointments = appointmentRows.filter((appointment) => appointmentDate(appointment) === selectedDate && !['Cancelled', 'Rescheduled'].includes(appointment.status)).sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
  const dateItems = Array.from({ length: 7 }, (_, index) => {
    const value = addDaysToDateKey(selectedDate, index);
    const date = new Date(`${value}T00:00:00Z`);
    return { value, day: formatClinicDate(dateKey(date), { weekday: 'short' }), number: formatClinicDate(dateKey(date), { day: 'numeric' }) };
  });
  const selectedDateInStrip = dateItems.some((item) => item.value === selectedDate);
  const activeAbsence = absences.find((absence) => dateInRange(selectedDate, absence.startDate, absence.endDate));

  return <div className="appointments-workspace">
    <section className="panel schedule-panel">
      <div className="schedule-toolbar"><div><div className="eyebrow">{tr('APPOINTMENT CONTROL CENTER')}</div><h2>{tr('Daily schedule')}</h2><p>{tr(canManageAppointments ? 'Reschedule by dragging a visit, or open Edit to change its date, time, visit type, or status.' : 'Read-only view of the single doctor calendar. The front desk manages all booking changes.')}</p></div><div className="schedule-controls"><span className="live-sync-indicator"><i />  {tr('Clinic server sync active')}</span><button className="secondary-button" onClick={() => onSelectDate(dateKey())}>{tr('Today')}</button>{canManageAppointments && <button className="primary-button compact" onClick={onAdd}><CalendarPlus size={15} />  {tr('New booking')}</button>}</div></div>
      {activeAbsence && <div className="appointment-unavailable-banner"><CalendarClock size={17}/><div><strong>{tr('Doctor unavailable on this date')}</strong><span>{tr(getDoctorName())} · {tr(activeAbsence.reason)} · {tr(formatDateLabel(activeAbsence.startDate))} – {tr(formatDateLabel(activeAbsence.endDate))}</span></div><span>{tr('Booking blocked')}</span></div>}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={(event) => {
          const appointmentId = String(event.active.id);
          setDraggedId(appointmentId);
          setDraggedAppointment(dayAppointments.find((item) => item.id === appointmentId) ?? null);
        }}
        onDragCancel={() => { setDraggedId(null); setDraggedAppointment(null); }}
        onDragEnd={(event: DragEndEvent) => {
          const appointmentId = String(event.active.id);
          const target = event.over?.data.current as { time?: string; date?: string } | undefined;
          const sourceTime = event.active.data.current?.time as string | undefined;
          const nextDate = target?.date ?? selectedDate;
          const nextTime = target?.time ?? sourceTime;
          if (nextTime && canManageAppointments) {
            const moved = onMove(appointmentId, nextDate, nextTime);
            if (moved) onSelectDate(nextDate);
          }
          setDraggedId(null);
          setDraggedAppointment(null);
        }}
      >
        <div className="schedule-date-tools">
          <div className="calendar-strip">
            {dateItems.map((day) => <DroppableScheduleDate key={day.value} day={day.day} number={day.number} value={day.value} selected={selectedDate === day.value} dragging={Boolean(draggedId)} onSelect={onSelectDate} />)}
            {!selectedDateInStrip && <button className="active" onClick={() => onSelectDate(selectedDate)}><span>{tr('Selected')}</span><strong>{tr(new Date(`${selectedDate}T12:00:00`).getDate())}</strong></button>}
          </div>
          <div className="schedule-date-picker"><span>{tr('Choose date')}</span><ClinicDatePicker value={selectedDate} onChange={onSelectDate} label={tr('Choose date')} compact /></div>
        </div>
        <div className="schedule-day-summary"><div><span>{tr('Selected day')}</span><strong>{tr(formatDateLabel(selectedDate))}</strong></div><div><span>{tr('Booked visits')}</span><strong>{tr(dayAppointments.length)}</strong></div><div><span>{tr('Waiting / in care')}</span><strong>{tr(dayAppointments.filter((item) => ['Checked in', 'Waiting', 'In consultation', 'In treatment'].includes(item.status)).length)}</strong></div><div><span>{tr('مكتمل')}</span><strong>{tr(dayAppointments.filter((item) => item.status === 'Completed').length)}</strong></div></div>
        <div className="live-schedule-board">
          {timeSlots.map((time) => {
            const slotAppointments = dayAppointments.filter((appointment) => appointment.time === time);
            return <DroppableScheduleSlot key={time} time={time} dragging={Boolean(draggedId)} hasAppointment={slotAppointments.length > 0}>
              {slotAppointments.length ? slotAppointments.map((appointment) => <DraggableScheduleAppointment key={appointment.id} appointment={appointment} canManageAppointments={canManageAppointments} statusOptions={statusOptions} onStatusChange={onStatusChange} onEdit={onEdit} />) : <span className="empty-slot-hint">{tr('Drop appointment here')}</span>}
            </DroppableScheduleSlot>;
          })}
        </div>
        <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
          {draggedAppointment ? <div className={`live-appointment-card drag-overlay-card ${draggedAppointment.accent}`}><span className="drag-overlay-time">{tr(draggedAppointment.time)}</span><div className="live-appointment-main"><strong>{tr(draggedAppointment.patient)}</strong><span>{tr(draggedAppointment.treatment)} · {tr(draggedAppointment.id)}</span></div><span className="drag-overlay-status">{tr(draggedAppointment.status)}</span></div> : null}
        </DragOverlay>
      </DndContext>
      <div className="schedule-board-footer"><span><i className="live-dot" />  {tr('Changes are saved on the clinic server')}</span><span>{tr(dayAppointments.length)}  {tr('appointments ·')} {tr(dayAppointments.filter((item) => item.status === 'Completed').length)}  {tr('completed')}</span></div>
    </section>
    <section className="panel schedule-list-panel"><div className="panel-header"><div><h2>{tr('Appointment queue')}</h2><p>{tr(dayAppointments.length)}  {tr('appointments ·')} {tr(formatDateLabel(selectedDate))}</p></div>{canManageAppointments && <button className="text-button" onClick={onAdd}>{tr('Add appointment')} <ArrowUpRight size={14} /></button>}</div>{dayAppointments.length ? dayAppointments.map((appointment) => <div className="appointment-manage-row" key={appointment.id}><div className={`time-block ${appointment.accent}`}><span>{tr(appointment.time.split(' ')[0])}</span><small>{tr(appointment.time.split(' ')[1])}</small></div><div className="appointment-copy"><strong>{tr(appointment.patient)}</strong><span>{tr(appointment.treatment)} · {tr(appointment.id)}</span><small>{tr(appointment.status)}</small></div>{canManageAppointments ? <button className="secondary-button compact" onClick={() => appointment.status === 'Needs reschedule' ? onOpenAvailability() : onEdit(appointment)} title={appointment.status === 'Needs reschedule' ? 'Open the absence workflow' : 'Edit / reschedule'}>{appointment.status === 'Needs reschedule' ? <CalendarClock size={14} /> : <Pencil size={14} />} {tr(appointment.status === 'Needs reschedule' ? 'Manage doctor absence' : 'Edit / reschedule')}</button> : <span className="appointment-readonly-label">{tr('View only')}</span>}</div>) : <div className="empty-state"><CalendarDays size={22} /><strong>{tr('No appointments for this date')}</strong><span>{tr('Choose another day or book a new visit.')}</span>{canManageAppointments && <button className="primary-button compact" onClick={onAdd}><Plus size={14} />  {tr('Book appointment')}</button>}</div>}</section>
    <ReceptionFollowUpQueue visits={clinicalVisits} onSchedule={onScheduleFollowUp} />
  </div>;
}

function ReceptionFollowUpQueue({ visits, onSchedule }: { visits: ClinicalVisit[]; onSchedule: (visit: ClinicalVisit) => void }) {
  const pending = visits.filter((visit) => visit.outcome === 'Continue treatment' && !visit.nextAppointmentDate).sort((a, b) => a.recommendedStart?.localeCompare(b.recommendedStart ?? '') ?? 0);
  return <section className="panel reception-followup-queue"><div className="panel-header"><div><span className="eyebrow">{tr('DOCTOR REQUESTS · RECEPTION ACTION')}</span><h2>{tr('Next-session requests')}</h2><p>{tr('The doctor recommends a return window. Reception chooses the actual date and time.')}</p></div><span className="followup-queue-count">{tr(pending.length)}  {tr('awaiting booking')}</span></div>{pending.length ? <div className="reception-followup-list">{pending.map((visit) => <article className="reception-followup-item" key={visit.id}><div className="followup-request-icon"><CalendarClock size={18}/></div><div className="followup-request-copy"><strong>{tr(visit.patientName)}</strong><span>{tr(visit.nextStep || 'Continue the planned treatment')}  {tr('· Visit')} {tr(visit.appointmentId)}</span><small>{tr('Doctor recommendation: from')} {tr(visit.recommendedStart ? formatDateLabel(visit.recommendedStart) : 'the next available date')}</small></div><button className="primary-button compact" onClick={() => onSchedule(visit)}><CalendarPlus size={14}/>  {tr('Choose appointment')}</button></article>)}</div> : <div className="followup-queue-empty"><CheckCircle2 size={20}/><strong>{tr('All caught up')}</strong><span>{tr('There are no pending next-session requests from the doctor.')}</span></div>}</section>;
}

export function DoctorWorkspace({ appointments, patients, treatmentPlan, clinicalVisits, plans, charges, focusedAppointmentId, onClearFocus, draftScope, draftGuard, onOpenPatient, onOpenChart, onOpenTreatmentPlan, onRecordAnesthesia, onSaveVisit, onPauseVisit, onFinishVisit, onStatusChange, onSendPlan, onNavigate, onAction }: {
  appointments: Appointment[];
  patients: Patient[];
  treatmentPlan: TreatmentPlan;
  clinicalVisits: ClinicalVisit[];
  plans: ReceptionPlan[];
  charges: ConsultationCharge[];
  onOpenPatient: (id: string) => void;
  onOpenChart: (id: string) => void;
  onOpenTreatmentPlan: (id: string) => void;
  onRecordAnesthesia: (id: string, at: string) => Promise<void>;
  focusedAppointmentId: string;
  onClearFocus: () => void;
  draftScope: string;
  draftGuard: { current: (() => boolean) | null };
  onSaveVisit: (visit: ClinicalVisit) => Promise<void>;
  onPauseVisit: (visit: ClinicalVisit) => Promise<void>;
  onFinishVisit: (visit: ClinicalVisit, outcome: 'Continue treatment' | 'Treatment completed') => Promise<void>;
  onStatusChange: (appointmentId: string, status: AppointmentStatus) => void;
  onSendPlan: (id: string, options: TreatmentOption[], selected: number, minimum: number, additional?: TreatmentOption[]) => Promise<void>;
  onNavigate: (label: string) => void;
  onAction: (message: string) => void;
}) {
  const language = useLanguage();
  const reduceMotion = useReducedMotion();
  const doctorQueueAppointments = appointments.filter((item) => !['Follow-up needed', 'Completed', 'Cancelled', 'Rescheduled', 'Needs reschedule'].includes(item.status));
  const [queueFilter, setQueueFilter] = useState<'all' | ClinicQueueStage>('all');
  const queueStages = [
    { id: 'all', label: language === 'ar' ? 'الكل' : 'All' },
    { id: 'expected', label: language === 'ar' ? 'لم يصلوا' : 'Expected' },
    { id: 'waiting', label: language === 'ar' ? 'وصلوا' : 'Arrived' },
    { id: 'care', label: language === 'ar' ? 'عند الدكتور' : 'With doctor' },
    { id: 'return', label: language === 'ar' ? 'راجع للدكتور' : 'Returning' },
    { id: 'payment', label: language === 'ar' ? 'مستني الدفع' : 'Awaiting payment' },
  ] as const;
  const [selectedId, setSelectedId] = useState(() => focusedAppointmentId || readDoctorDraft(draftScope)?.appointmentId || doctorQueueAppointments.find((item) => ['Waiting', 'Checked in', 'In consultation'].includes(item.status))?.id || doctorQueueAppointments[0]?.id || '');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [examination, setExamination] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatmentPerformed, setTreatmentPerformed] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [followUpFrom, setFollowUpFrom] = useState(() => dateKey());
  const [finishing, setFinishing] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [currentVisitId, setCurrentVisitId] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [hydratedId, setHydratedId] = useState('');
  const [planDraft, setPlanDraft] = useState<TreatmentOptionsDraft | null>(null);
  const [planDirty, setPlanDirty] = useState(false);
  const draftStorageAvailable = useRef(true);
  const clinicalVisitsRef = useRef(clinicalVisits);
  const activeAppointment = doctorQueueAppointments.find((item) => item.id === selectedId) ?? doctorQueueAppointments[0];
  const patient = activeAppointment ? patients.find((item) => item.id === activeAppointment.patientId) : undefined;
  const waiting = appointments.filter((item) => ['Waiting', 'Checked in'].includes(item.status)).length;
  const inCare = appointments.filter((item) => ['In consultation', 'In treatment'].includes(item.status)).length;
  const closedToday = appointments.filter((item) => ['Follow-up needed', 'Completed'].includes(item.status)).length;
  const patientVisits = patient ? clinicalVisits.filter((item) => item.patientId === patient.id).sort((a, b) => b.date.localeCompare(a.date)) : [];
  const isClosedSession = Boolean(activeAppointment && ['Follow-up needed', 'Completed'].includes(activeAppointment.status));
  const hasSentPlan = plans.some((plan) => plan.appointmentId === activeAppointment?.id);

  const confirmDiscard = () => {
    if (!dirty && !planDirty) return true;
    if (!window.confirm(language === 'ar' ? 'تجاهل تعديلات الزيارة غير المحفوظة؟' : 'Discard unsaved visit notes?')) return false;
    clearDoctorDraft(draftScope);
    return true;
  };
  useEffect(() => {
    if (focusedAppointmentId && focusedAppointmentId !== selectedId) {
      if (confirmDiscard()) setSelectedId(focusedAppointmentId);
      else onClearFocus();
    }
  }, [focusedAppointmentId]);
  useEffect(() => {
    draftGuard.current = dirty || planDirty ? confirmDiscard : null;
    return () => { draftGuard.current = null; };
  }, [dirty, planDirty, draftGuard]);

  useEffect(() => {
    if (!dirty && !planDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!draftStorageAvailable.current) { event.preventDefault(); event.returnValue = ''; }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty, planDirty]);


  useEffect(() => {
    clinicalVisitsRef.current = clinicalVisits;
  }, [clinicalVisits]);

  useEffect(() => {
    if (!activeAppointment || !patient) return;
    const existing = clinicalVisitsRef.current.find((visit) => visit.appointmentId === activeAppointment.id);
    const stored = readDoctorDraft(draftScope);
    const notes = stored?.appointmentId === activeAppointment.id ? stored.notes : undefined;
    setCurrentVisitId(existing?.outcome === 'In progress' ? existing.id : '');
    setChiefComplaint(notes?.chiefComplaint ?? existing?.chiefComplaint ?? '');
    setExamination(notes?.examination ?? existing?.examination ?? '');
    setDiagnosis(notes?.diagnosis ?? existing?.diagnosis ?? '');
    setTreatmentPerformed(notes?.treatmentPerformed ?? existing?.treatmentPerformed ?? '');
    setNextStep(notes?.nextStep ?? existing?.nextStep ?? '');
    setFollowUpFrom(notes?.followUpFrom ?? existing?.recommendedStart ?? dateKey());
    setNoteSaved(Boolean(existing) && !notes);
    setDirty(Boolean(notes));
    setPlanDraft(stored?.appointmentId === activeAppointment.id ? stored.plan ?? null : null);
    setPlanDirty(stored?.appointmentId === activeAppointment.id && Boolean(stored.plan));
    setHydratedId(activeAppointment.id);
  }, [activeAppointment?.id, patient?.id, draftScope]);

  useLayoutEffect(() => {
    if (!activeAppointment || hydratedId !== activeAppointment.id) return;
    draftStorageAvailable.current = writeDoctorDraft(draftScope, {
      appointmentId: activeAppointment.id,
      ...(dirty ? { notes: { chiefComplaint, examination, diagnosis, treatmentPerformed, nextStep, followUpFrom } } : {}),
      ...(planDirty && planDraft ? { plan: planDraft } : {}),
    });
  }, [draftScope, activeAppointment?.id, hydratedId, dirty, planDirty, planDraft, chiefComplaint, examination, diagnosis, treatmentPerformed, nextStep, followUpFrom]);

  const buildVisitRecord = (outcome: ClinicalVisit['outcome']): ClinicalVisit | null => {
    if (!patient || !activeAppointment) return null;
    const existing = clinicalVisits.find((visit) => visit.appointmentId === activeAppointment.id && visit.outcome === 'In progress');
    return {
      id: currentVisitId || existing?.id || `VIS-${Date.now()}`,
      patientId: patient.id,
      patientName: patient.name,
      appointmentId: activeAppointment.id,
      date: existing?.date ?? new Date().toISOString(),
      chiefComplaint: chiefComplaint.trim(),
      examination: examination.trim(),
      diagnosis: diagnosis.trim(),
      treatmentPerformed: treatmentPerformed.trim(),
      nextStep: nextStep.trim(),
      outcome,
      recommendedStart: outcome !== 'Treatment completed' ? followUpFrom : undefined,
    };
  };

  const saveCurrentVisit = async () => {
    if (savingNotes || finishing) return;
    const visit = buildVisitRecord('In progress');
    if (!visit) return;
    if (![visit.chiefComplaint, visit.examination, visit.diagnosis, visit.treatmentPerformed, visit.nextStep].some(Boolean)) {
      onAction('Add at least one clinical note before saving this visit.');
      return;
    }
    setSavingNotes(true);
    try {
      await onSaveVisit(visit);
      setCurrentVisitId(visit.id);
      setNoteSaved(true);
      setDirty(false);
    } catch { /* the action reports the error */ }
    finally { setSavingNotes(false); }
  };

  const pauseCurrentVisit = async () => {
    if (savingNotes || finishing || activeAppointment?.status === 'Awaiting return') return;
    const visit = buildVisitRecord('In progress');
    if (!visit) return;
    if (![visit.chiefComplaint, visit.examination, visit.diagnosis, visit.treatmentPerformed, visit.nextStep].some(Boolean)) {
      onAction(language === 'ar' ? 'سجل ملاحظة للزيارة قبل إحالة المريض للاستقبال.' : 'Add a visit note before sending the patient to reception.');
      return;
    }
    setSavingNotes(true);
    try { await onPauseVisit(visit); setNoteSaved(true); setDirty(false); }
    catch { /* the action reports the error */ }
    finally { setSavingNotes(false); }
  };

  const finishCurrentVisit = async (outcome: 'Continue treatment' | 'Treatment completed') => {
    if (finishing || savingNotes) return;
    const visit = buildVisitRecord(outcome);
    if (!visit) return;
    if (![visit.chiefComplaint, visit.examination, visit.diagnosis, visit.treatmentPerformed, visit.nextStep].some(Boolean)) {
      onAction('Record the visit findings or treatment performed before finishing the visit.');
      return;
    }
    if (outcome === 'Continue treatment' && followUpFrom < dateKey()) {
      onAction(language === 'ar' ? 'اختار تاريخًا من اليوم أو بعده.' : 'Choose today or a later date.');
      return;
    }
    setFinishing(true);
    try {
      await onFinishVisit(visit, outcome);
      setCurrentVisitId(visit.id);
      setNoteSaved(true);
      setDirty(false);
    } catch { /* the action reports the error */ }
    finally { setFinishing(false); }
  };

  return <div className="doctor-workspace">
    <section className="doctor-welcome-banner"><div><div className="doctor-kicker"><span className="pulse-dot" />  {language === 'ar' ? 'مساحة الطبيب · اليوم' : 'DOCTOR WORKSPACE · TODAY'}</div><h2>{language === 'ar' ? 'مساحة واضحة لكل زيارة.' : 'Your day, visit by visit.'}</h2><p>{language === 'ar' ? 'ابدأ الجلسة، وثّق ما تم، وحدد الخطوة التالية للفريق.' : 'Start the visit, document care, and give the team a clear next step.'}</p><div className="doctor-banner-actions"><button className="welcome-primary" onClick={() => onNavigate('Appointments')}><CalendarDays size={15} />  {tr('View full schedule')}</button><button className="doctor-banner-secondary" onClick={() => { if (patient) onOpenTreatmentPlan(patient.id); else onNavigate('Treatment Plans'); }}><ClipboardList size={15} />  {tr('Treatment plans')}</button></div></div><div className="doctor-banner-art"><div className="doctor-banner-circle"><StethoscopeIcon size={58} /></div><span className="doctor-banner-pill"><HeartPulse size={14} />  {tr('Patient-first care')}</span></div></section>
    <section className="doctor-quick-stats"><article><span className="doctor-stat-icon blue"><Users size={18} /></span><div><small>{tr('Today\'s visits')}</small><strong>{tr(appointments.length)}</strong></div></article><article><span className="doctor-stat-icon amber"><Clock3 size={18} /></span><div><small>{tr('Waiting for you')}</small><strong>{tr(waiting)}</strong></div></article><article><span className="doctor-stat-icon teal"><StethoscopeIcon size={18} /></span><div><small>{tr('In treatment')}</small><strong>{tr(inCare)}</strong></div></article><article><span className="doctor-stat-icon violet"><ClipboardCheck size={18} /></span><div><small>{language === 'ar' ? 'جلسات أُغلقت' : 'Sessions closed'}</small><strong>{tr(closedToday)}</strong></div></article></section>
    <AnesthesiaQueue appointments={doctorQueueAppointments} plans={plans} charges={charges} selectedId={activeAppointment?.id} onSelect={(id) => {
      if (id !== activeAppointment?.id && !confirmDiscard()) return;
      onClearFocus();
      setSelectedId(id);
    }}/>
    <section className="doctor-workspace-grid">
      <div className="panel doctor-queue-panel"><div className="panel-header"><div><h2>{tr('Patient queue')}</h2><p>{tr('Choose a patient to open their chairside workspace.')}</p></div><span className="queue-live"><i />  {tr('Live queue')}</span></div>
        <div className="doctor-queue-filters">{queueStages.map((stage) => <button key={stage.id} aria-pressed={queueFilter === stage.id} onClick={() => setQueueFilter(stage.id)}>{stage.label} <b>{stage.id === 'all' ? doctorQueueAppointments.length : doctorQueueAppointments.filter((a) => clinicQueueStage(a, plans, charges) === stage.id).length}</b></button>)}</div>
        {doctorQueueAppointments.filter((a) => queueFilter === 'all' || clinicQueueStage(a, plans, charges) === queueFilter).sort((a, b) => (a.queueNumber ?? 999999) - (b.queueNumber ?? 999999) || timeToMinutes(a.time) - timeToMinutes(b.time)).map((appointment) => <button key={appointment.id} className={`doctor-queue-row ${activeAppointment?.id === appointment.id ? 'active' : ''}`} aria-pressed={activeAppointment?.id === appointment.id} onClick={() => { if (appointment.id !== activeAppointment?.id && !confirmDiscard()) return; onClearFocus(); setSelectedId(appointment.id); if (['Checked in', 'Waiting'].includes(appointment.status)) onStatusChange(appointment.id, 'In consultation'); }}><span className={`doctor-queue-time ${appointment.accent}`}>{appointment.queueNumber ? `#${appointment.queueNumber}` : tr(appointment.time)}</span><span className="doctor-queue-avatar">{tr(appointment.patient.split(' ').map((part) => part[0]).join('').slice(0, 2))}</span><span className="doctor-queue-copy"><strong>{tr(appointment.patient)}</strong><small>{tr(appointment.treatment)} · {tr(appointment.id)}</small>{appointment.anesthesiaAt && <small className="doctor-queue-anesthesia"><Syringe size={13}/>{language === 'ar' ? 'أُعطي البنج' : 'Anesthesia given'} · {tr(formatClinicDateTime(appointment.anesthesiaAt, { hour: '2-digit', minute: '2-digit' }))}</small>}</span><span className={`appointment-status ${clinicQueueStage(appointment, plans, charges) === 'return' && appointment.status === 'Payment pending' ? 'awaiting-return' : appointment.status.toLowerCase().replace(/ /g, '-')}`}>{tr(clinicQueueStage(appointment, plans, charges) === 'return' && appointment.status === 'Payment pending' ? 'Awaiting return' : appointment.status)}</span><ChevronRight size={15} /></button>)}
        {!doctorQueueAppointments.length && <div className="empty-state"><CheckCircle2 size={22} /><strong>{tr('No patients in today\'s queue')}</strong><span>{tr('Finished visits stay in each patient\'s clinical file. Next-session requests appear at reception.')}</span></div>}
      </div>
      <div className="panel chairside-panel">{activeAppointment && patient ? <>
        <motion.div key={activeAppointment.id} className="chairside-heading" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22, ease: "easeOut" }}><div className="chairside-patient-identity"><span className="chairside-avatar" aria-hidden="true"><UserRound size={23}/></span><div><div className="eyebrow">{tr('CHAIRSIDE ·')} {tr(activeAppointment.id)}</div><h2>{tr(patient.name)}</h2><p><Phone size={13} /> {tr(patient.phone)} <span>·</span>  {tr('Last visit:')} {tr(patient.lastVisit)}</p></div></div><div className="care-controls"><button className="care-button" onClick={() => onOpenPatient(patient.id)}><History size={15}/> {tr("Clinical Records")}</button><span className="chairside-status"><i /> {tr(activeAppointment.status)}</span></div></motion.div>
        <div className="doctor-visit-steps" role="list" aria-label={language === 'ar' ? 'مراحل الزيارة' : 'Visit stages'}>
          {[
            { title: language === 'ar' ? 'الوصول' : 'Arrival', done: ['Checked in', 'Waiting', 'In consultation', 'In treatment', 'Awaiting return', 'Plan sent', 'Payment pending', 'Follow-up needed', 'Completed'].includes(activeAppointment.status) },
            { title: language === 'ar' ? 'تقييم الحالة' : 'Assessment', done: ['In consultation', 'In treatment', 'Awaiting return', 'Plan sent', 'Payment pending', 'Follow-up needed', 'Completed'].includes(activeAppointment.status) },
            { title: language === 'ar' ? 'الإجراء والتوثيق' : 'Care & notes', done: noteSaved || ['Awaiting return', 'Plan sent', 'Payment pending', 'Follow-up needed', 'Completed'].includes(activeAppointment.status) },
            { title: language === 'ar' ? 'التسليم والمتابعة' : 'Handoff & follow-up', done: ['Awaiting return', 'Plan sent', 'Payment pending', 'Follow-up needed', 'Completed'].includes(activeAppointment.status) },
          ].map((step, index) => {
            const activeStep = ['Awaiting return', 'Plan sent', 'Payment pending', 'Follow-up needed', 'Completed'].includes(activeAppointment.status) ? 3
              : ['In consultation', 'In treatment'].includes(activeAppointment.status) ? 2
              : ['Checked in', 'Waiting'].includes(activeAppointment.status) ? 1 : 0;
            return <div role="listitem" aria-current={index === activeStep ? 'step' : undefined} className={'doctor-visit-step' + (step.done ? ' done' : '') + (index === activeStep ? ' active' : '')} key={step.title}>
            <span aria-hidden="true">{step.done ? <Check size={13}/> : index + 1}</span><strong>{step.title}</strong>
          </div>;
          })}
        </div>
        <div className="clinical-alerts"><div className="clinical-alert-icon"><HeartPulse size={17} /></div><div><strong>{tr('Clinical safety check')}</strong><span><b>{tr('Medical history:')}</b> {tr(patient.medicalHistory)}. <b>{tr('Allergies:')}</b> {tr(patient.allergies)}.</span></div></div>
        <AnesthesiaRecorder appointment={activeAppointment} onRecord={onRecordAnesthesia}/>
        <div className="chairside-facts"><div><span>{tr('Visit type')}</span><strong>{tr(activeAppointment.treatment)}</strong></div><div><span>{tr('Appointment')}</span><strong>{tr(formatDateLabel(appointmentDate(activeAppointment)))} · {tr(activeAppointment.time)}</strong></div><div><span>{tr('Allergies')}</span><strong>{tr(patient.allergies || 'Not recorded')}</strong></div></div>
        <div className="clinical-record-form">
          <div className="clinical-record-heading"><div><span className="eyebrow">{tr('SESSION RECORD')}</span><h3>{tr('Document this visit')}</h3></div><span className="record-saved-indicator" role="status">{dirty && draftStorageAvailable.current ? (language === 'ar' ? 'مسودة محفوظة مؤقتًا في هذا التبويب' : 'Draft kept in this tab') : noteSaved ? <><CheckCircle2 size={13} />  {tr('Saved to timeline')}</> : tr('Unsaved session')}</span></div>
          <label className="clinical-note-label"><span>{tr('Patient complaint')}</span><textarea value={chiefComplaint} disabled={isClosedSession} onChange={(event) => { setChiefComplaint(event.target.value); setNoteSaved(false); setDirty(true); }} placeholder={tr('What is the patient experiencing today?')} rows={2} /></label>
          <label className="clinical-note-label"><span>{tr('Examination findings')}</span><textarea value={examination} disabled={isClosedSession} onChange={(event) => { setExamination(event.target.value); setNoteSaved(false); setDirty(true); }} placeholder={tr('Clinical examination, tooth / surface, findings...')} rows={3} /></label>
          <div className="clinical-record-two-col">
            <label className="clinical-note-label"><span>{tr('Diagnosis / assessment')}</span><textarea value={diagnosis} disabled={isClosedSession} onChange={(event) => { setDiagnosis(event.target.value); setNoteSaved(false); setDirty(true); }} placeholder={tr('Diagnosis and clinical assessment...')} rows={3} /></label>
            <label className="clinical-note-label"><span>{tr('Treatment performed this session')}</span><textarea value={treatmentPerformed} disabled={isClosedSession} onChange={(event) => { setTreatmentPerformed(event.target.value); setNoteSaved(false); setDirty(true); }} placeholder={tr('What was done during this visit?')} rows={3} /></label>
          </div>
          <label className="clinical-note-label"><span>{language === 'ar' ? 'خطة الجلسة القادمة / ملاحظة اختيارية للاستقبال' : 'Next session plan / optional note for reception'}</span><textarea value={nextStep} disabled={isClosedSession} onChange={(event) => { setNextStep(event.target.value); setNoteSaved(false); setDirty(true); }} placeholder={tr('What should happen next, and what should be prepared?')} rows={2} /></label>
          <label className="clinical-note-label"><span>{language === 'ar' ? 'أقرب تاريخ مناسب للجلسة القادمة' : 'Earliest suitable date for the next session'}</span><input type="date" min={dateKey()} value={followUpFrom} disabled={isClosedSession || finishing} onChange={(event) => { setFollowUpFrom(event.target.value); setDirty(true); }}/></label>
          <div className="chairside-actions"><button className="secondary-button" onClick={() => { if (patient) onOpenChart(patient.id); }}><Smile size={15} />  {tr('Open odontogram')}</button><button className="secondary-button" onClick={() => { if (patient) onOpenTreatmentPlan(patient.id); else onNavigate('Treatment Plans'); }}><ClipboardList size={15} />  {tr('Treatment plan')}</button><button className="primary-button" onClick={saveCurrentVisit} disabled={isClosedSession || savingNotes || finishing || !([chiefComplaint, examination, diagnosis, treatmentPerformed, nextStep].some((item) => item.trim()))}><Save size={15} />  {savingNotes ? tr('Saving…') : tr('Save visit notes')}</button></div>
        </div>
        {!isClosedSession && hydratedId === activeAppointment.id && !hasSentPlan && !['Plan sent', 'Payment pending', 'In treatment'].includes(activeAppointment.status) && <TreatmentOptionsEditor key={activeAppointment.id} appointmentId={activeAppointment.id} onSend={onSendPlan} draft={planDraft} onDraftChange={(value) => { setPlanDraft(value); setPlanDirty(Boolean(value)); }}/>}
        {!isClosedSession && (hasSentPlan || ['Plan sent', 'Payment pending', 'In treatment'].includes(activeAppointment.status)) && <p className="flow-card doctor-plan-handoff"><CheckCircle2 size={16}/>{tr('Treatment plan sent to reception.')}</p>}
        <div className="doctor-return-action"><div><strong>{language === 'ar' ? 'عودة في نفس الزيارة' : 'Return within this visit'}</strong><span>{language === 'ar' ? 'أرسل خطة التحصيل أولًا إذا لزم، ثم احفظ ما تم وأرسل المريض للاستقبال للعودة في نفس الزيارة.' : 'Save progress and send the patient to reception. They can return to the doctor after payment.'}</span></div><button className="secondary-button" disabled={isClosedSession || savingNotes || finishing || activeAppointment.status === 'Awaiting return'} onClick={() => void pauseCurrentVisit()}><ArrowRight size={15}/> {language === 'ar' ? 'حفظ وإرسال للاستقبال للعودة' : 'Save · send to reception for return'}</button></div>
        <div className="doctor-finish-actions"><div><strong>{tr(isClosedSession ? 'Session closed' : 'Finish this session')}</strong><span>{tr(isClosedSession ? 'This visit is already closed. Review its saved details in the timeline below.' : 'Choose whether treatment is complete or another session is required.')}</span></div><div className="doctor-finish-buttons"><button className="finish-complete-button" disabled={isClosedSession || savingNotes || finishing} onClick={() => finishCurrentVisit('Treatment completed')}><CheckCircle2 size={15} />  {language === 'ar' ? 'إنهاء العلاج بالكامل' : tr('Finish treatment')}</button><button className="finish-followup-button" disabled={isClosedSession || savingNotes || finishing} onClick={() => finishCurrentVisit('Continue treatment')}><CalendarClock size={15} />  {language === 'ar' ? 'إنهاء الجلسة وإرسالها للاستقبال لحجز التالية' : 'Close session · send to reception for next booking'}</button></div></div>
        <div className="doctor-status-actions"><span>{tr('Visit status')}</span><div><button onClick={() => onStatusChange(activeAppointment.id, 'In consultation')} disabled={isClosedSession || ['In consultation', 'Awaiting return'].includes(activeAppointment.status)}>{tr('Start consultation')}</button></div></div>
      </> : <div className="empty-state"><UserRound size={24} /><strong>{tr('Select a patient')}</strong><span>{tr('Choose a visit from the queue to begin.')}</span></div>}</div>
    </section>

    {patient && <section className="panel patient-timeline-panel"><div className="panel-header"><div><span className="eyebrow">{tr('LONGITUDINAL CLINICAL RECORD')}</span><h2>{tr(patient.name)}  {tr('· Visit timeline')}</h2><p>{tr('Every consultation, treatment performed, and next clinical step is kept as a separate record.')}</p></div><span className="timeline-count">{tr(patientVisits.length)} {tr(patientVisits.length === 1 ? 'visit' : 'visits')}</span></div>
      {patientVisits.length ? <div className="clinical-timeline">{patientVisits.map((visit, index) => <motion.article className="clinical-timeline-item" key={visit.id} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.12 }} transition={{ duration: 0.28, delay: index * 0.04 }}><div className="timeline-marker"><span /></div><div className="clinical-timeline-card"><div className="clinical-timeline-top"><div><strong>{tr('Visit')} {tr(patientVisits.length - index)}</strong><span>{tr(formatClinicDate(visit.date.slice(0,10), { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }))} · {tr(formatClinicDateTime(visit.date, { hour: '2-digit', minute: '2-digit' }))}</span></div><span className={`visit-outcome ${visit.outcome === 'Treatment completed' ? 'complete' : visit.outcome === 'Continue treatment' ? 'followup' : 'progress'}`}>{tr(visit.outcome)}</span></div>
        <div className="clinical-timeline-grid"><div><small>{tr('Complaint')}</small><p>{tr(visit.chiefComplaint || 'Not recorded')}</p></div><div><small>{tr('Examination')}</small><p>{tr(visit.examination || 'Not recorded')}</p></div><div><small>{tr('Diagnosis')}</small><p>{tr(visit.diagnosis || 'Not recorded')}</p></div><div><small>{tr('Treatment performed')}</small><p>{tr(visit.treatmentPerformed || 'Not recorded')}</p></div></div>
        {visit.nextStep && <div className="timeline-next-step"><ArrowRight size={14} /><div><small>{tr('Next step')}</small><strong>{tr(visit.nextStep)}</strong></div></div>}
        {visit.nextAppointmentDate && <div className="timeline-booked-next"><CalendarDays size={14} />  {tr('Next session booked:')} <strong>{tr(formatDateLabel(visit.nextAppointmentDate))} · {tr(visit.nextAppointmentTime)}</strong> <span>({tr(visit.nextAppointmentId)})</span></div>}
        {visit.outcome === 'Continue treatment' && !visit.nextAppointmentDate && <span className="timeline-pending-reception"><CalendarClock size={13} />  {tr('Awaiting reception to schedule from')} {tr(visit.recommendedStart ? formatDateLabel(visit.recommendedStart) : 'the recommended date')}</span>}
        <div className="timeline-visit-ref">{tr('Record')} {tr(visit.id)}  {tr('· Appointment')} {tr(visit.appointmentId)}</div>
      </div></motion.article>)}</div> : <div className="timeline-empty"><Clock3 size={22} /><strong>{tr('No previous sessions recorded for this patient')}</strong><span>{tr('Save or finish today\'s visit to start the patient\'s clinical timeline.')}</span></div>}
    </section>}

    <section className="doctor-lower-grid"><div className="panel doctor-medical-panel"><div className="panel-header"><div><h2>{tr('Patient safety reminders')}</h2><p>{tr('Always review before treatment.')}</p></div><HeartPulse size={18} /></div><div className="safety-reminder"><span className="safety-reminder-dot" /><div><strong>{tr('Check medical history and allergies')}</strong><small>{tr('Confirm updates verbally at every visit.')}</small></div></div><div className="safety-reminder"><span className="safety-reminder-dot blue" /><div><strong>{tr('Document consent and treatment discussion')}</strong><small>{tr('Keep clinical decisions and patient consent recorded.')}</small></div></div><div className="safety-reminder"><span className="safety-reminder-dot amber" /><div><strong>{tr('Review the next clinical step')}</strong><small>{tr(treatmentPlan.patient)} · {tr(treatmentPlan.items.filter((item) => item.status !== 'Completed').length)}  {tr('procedures remain in the plan.')}</small></div></div></div><div className="panel doctor-plan-peek"><div className="panel-header"><div><h2>{tr('Active treatment plan')}</h2><p>{tr(treatmentPlan.patient)} · {tr(treatmentPlan.id)}</p></div><button className="text-button" onClick={() => { if (patient) onOpenTreatmentPlan(patient.id); else onNavigate('Treatment Plans'); }}>{tr('Open plan')} <ArrowUpRight size={14} /></button></div><div className="doctor-plan-peek-total"><div><span>{tr('Procedures')}</span><strong>{tr(formatClinicNumber(treatmentPlan.items.length))}</strong></div><div><span>{tr('مكتمل')}</span><strong>{tr(formatClinicNumber(treatmentPlan.items.filter((item) => item.status === 'Completed').length))}</strong></div><div><span>{tr('Plan status')}</span><strong>{tr(treatmentPlan.status === 'Sent to reception' ? 'أُرسل' : 'مسودة')}</strong></div></div><button className="doctor-plan-cta" onClick={() => { if (patient) onOpenTreatmentPlan(patient.id); else onNavigate('Treatment Plans'); }}><ClipboardList size={15} />  {tr('Review treatment plan and deposit')}</button></div></section>
  </div>;
}

function DoctorAbsencePanel({ doctorName, absences, cases, focusedAbsenceId, onCreateAbsence, onArrange, onContact, onAction }: {
  doctorName: string;
  absences: DoctorAbsence[];
  cases: AbsenceRebookingCase[];
  focusedAbsenceId: string;
  onCreateAbsence: (input: { startDate: string; endDate: string; reason: string }) => string | Promise<string>;
  onArrange: (item: AbsenceRebookingCase) => void;
  onContact: (caseId: string, contacted: boolean) => void;
  onAction: (message: string) => void;
}) {
  const [startDate, setStartDate] = useState(dateKey());
  const [endDate, setEndDate] = useState(dateKey());
  const [reason, setReason] = useState('Personal leave');
  const [selectedAbsenceId, setSelectedAbsenceId] = useState(focusedAbsenceId || absences[0]?.id || '');
  const casesPanelRef = useRef<HTMLElement>(null);
  const seenAbsences = useRef(new Set(absences.map((absence) => absence.id)));
  const [newAbsenceNotice, setNewAbsenceNotice] = useState(false);
  useEffect(() => {
    const added = absences.filter((absence) => !seenAbsences.current.has(absence.id));
    if (added.length) {
      setSelectedAbsenceId(added[0].id);
      setNewAbsenceNotice(true);
    }
    seenAbsences.current = new Set(absences.map((absence) => absence.id));
  }, [absences]);

  const selectedAbsence = absences.find((absence) => absence.id === selectedAbsenceId) ?? absences[0];
  const selectedCases = selectedAbsence ? cases.filter((item) => item.absenceId === selectedAbsence.id) : [];
  const needsBooking = selectedCases.filter((item) => !item.replacementAppointmentId).length;
  const needsContact = selectedCases.filter((item) => item.replacementAppointmentId && item.contactStatus !== 'Contacted').length;
  const contacted = selectedCases.filter((item) => item.contactStatus === 'Contacted').length;
  const resolved = selectedCases.length === 0 || (needsBooking === 0 && needsContact === 0);
  const progress = selectedCases.length ? Math.round((contacted / selectedCases.length) * 100) : 100;

  const submitAbsence = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!startDate || !endDate || startDate > endDate) { onAction('The end date must be the same as or after the start date.'); return; }
    void (async () => {
      const createdId = await onCreateAbsence({ startDate, endDate, reason });
      if (createdId) {
        setSelectedAbsenceId(createdId);
        requestAnimationFrame(() => casesPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
      setEndDate(startDate);
    })();
  };

  return <div className="absence-workspace">
    {newAbsenceNotice && <div className="care-notice" role="status"><span>{tr('New doctor absence recorded.')}</span><button className="care-button" onClick={() => { casesPanelRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); setNewAbsenceNotice(false); }}>{tr('Review affected patients')}</button></div>}
    <section className="absence-hero panel">
      <div className="absence-hero-copy"><span className="eyebrow">{tr('SCHEDULE CONTINUITY · FRONT DESK')}</span><h2>{tr('Doctor availability & patient recovery')}</h2><p>{tr('Record the clinic doctor\'s absence, move every affected appointment, then track each patient call until the new time has been communicated.')}</p><div className="absence-hero-chips"><span><CalendarClock size={13} />  {tr('Availability calendar')}</span><span><Phone size={13} />  {tr('Patient call checklist')}</span><span><Activity size={13} />  {tr('Live progress')}</span></div></div>
      <div className="absence-hero-visual"><div className="absence-orbit orbit-one"/><div className="absence-orbit orbit-two"/><div className="absence-calendar-icon"><CalendarClock size={30}/><span className="absence-pulse"/></div><div className="absence-floating-card"><CheckCircle2 size={14}/><span>{tr('Care stays on track')}</span></div></div>
    </section>

    <section className="absence-metrics">
      <div className="absence-metric"><span className="absence-metric-icon blue"><CalendarClock size={17}/></span><div><small>{tr('Recorded absences')}</small><strong>{tr(absences.length)}</strong></div></div>
      <div className="absence-metric"><span className="absence-metric-icon amber"><CalendarDays size={17}/></span><div><small>{tr('Need new appointment')}</small><strong>{tr(cases.filter((item) => !item.replacementAppointmentId).length)}</strong></div></div>
      <div className="absence-metric"><span className="absence-metric-icon violet"><Phone size={17}/></span><div><small>{tr('Need patient call')}</small><strong>{tr(cases.filter((item) => item.replacementAppointmentId && item.contactStatus !== 'Contacted').length)}</strong></div></div>
      <div className="absence-metric"><span className="absence-metric-icon green"><CheckCircle2 size={17}/></span><div><small>{tr('Successfully contacted')}</small><strong>{tr(cases.filter((item) => item.contactStatus === 'Contacted').length)}</strong></div></div>
    </section>

    <div className="absence-main-grid">
      <section className="panel absence-create-panel">
        <div className="panel-header"><div><h2>{tr('Register doctor\'s absence')}</h2><p>{tr('All appointments inside this period will be flagged automatically. This clinic has one doctor.')}</p></div><span className="absence-step-number">01</span></div>
        <form className="absence-form" onSubmit={submitAbsence}>
          <div className="single-doctor-lockup"><span className="single-doctor-avatar"><Stethoscope size={16}/></span><div><small>{tr('Single clinic doctor')}</small><strong>{tr(doctorName)}</strong></div><span className="single-doctor-pill">{tr('One doctor')}</span></div>
          <div className="absence-date-fields"><label><span>{tr('First day away')}</span><ClinicDatePicker value={startDate} onChange={(value) => { setStartDate(value); if (endDate < value) setEndDate(value); }} label={tr('Select first day')} minDate={dateKey()} /></label><label><span>{tr('Last day away')}</span><ClinicDatePicker value={endDate} onChange={setEndDate} label={tr('Select last day')} minDate={startDate} /></label></div>
          <label><span>{tr('Reason / internal note')}</span><select value={reason} onChange={(event) => setReason(event.target.value)}><option>{tr('Personal leave')}</option><option>{tr('Conference / training')}</option><option>{tr('Emergency')}</option><option>{tr('Medical leave')}</option><option>{tr('Clinic closed')}</option><option value={tr('Other')}>{tr('أخرى')}</option></select></label>
          <div className="absence-form-note"><AlertCircle size={15}/><span>{tr('Patients with active bookings in this date range will be added to the rescheduling and call checklist.')}</span></div>
          <button className="primary-button absence-submit" type="submit"><CalendarPlus size={15}/>  {tr('Save absence & find affected patients')}</button>
        </form>
      </section>

      <section className="panel absence-history-panel">
        <div className="panel-header"><div><h2>{tr('Absence register')}</h2><p>{tr('Choose an absence to manage its affected patients.')}</p></div><span className="absence-step-number">02</span></div>
        {absences.length ? <div className="absence-history-list">{absences.map((absence) => {
          const related = cases.filter((item) => item.absenceId === absence.id);
          const done = related.filter((item) => item.replacementAppointmentId && item.contactStatus === 'Contacted').length;
          const pct = related.length ? Math.round(done / related.length * 100) : 100;
          const isSelected = (selectedAbsence?.id ?? selectedAbsenceId) === absence.id;
          return <button key={absence.id} className={`absence-history-card ${isSelected ? 'active' : ''}`} onClick={() => setSelectedAbsenceId(absence.id)}><span className="absence-history-icon"><CalendarDays size={16}/></span><span className="absence-history-copy"><strong>{tr(formatDateLabel(absence.startDate))} – {tr(formatDateLabel(absence.endDate))}</strong><small>{tr(absence.reason)} · {tr(related.length)}  {tr('affected')}</small><i><b style={{ width: `${pct}%` }}/></i></span><span className={`absence-status-pill ${pct === 100 ? 'complete' : ''}`}>{tr(pct)}%</span></button>;
        })}</div> : <div className="absence-empty"><CalendarClock size={24}/><strong>{tr('No absences recorded yet')}</strong><span>{tr('Register a future or current absence to see affected patients here.')}</span></div>}
      </section>
    </div>

    <section className="panel absence-cases-panel" ref={casesPanelRef}>
      <div className="panel-header absence-cases-heading"><div><span className="eyebrow">{tr('PATIENT CARE COORDINATION')}</span><h2>{tr(selectedAbsence ? `Patients affected · ${doctorName}` : 'Affected patient checklist')}</h2><p>{tr(selectedAbsence ? `${formatDateLabel(selectedAbsence.startDate)} through ${formatDateLabel(selectedAbsence.endDate)} · ${selectedAbsence.reason}` : 'Select an absence or register a new one to begin.')}</p></div><span className={`absence-resolution-pill ${resolved ? 'resolved' : ''}`}>{tr(resolved ? 'All patients handled' : `${needsBooking + needsContact} actions remaining`)}</span></div>
      {selectedAbsence ? <>
        <div className="absence-progress-wrap"><div className="absence-progress-copy"><span>{tr('Patient notification progress')}</span><strong>{tr(contacted)}  {tr('of')} {tr(selectedCases.length)}  {tr('contacted')}</strong></div><div className="absence-progress-track"><i style={{ width: `${progress}%` }}/></div><div className="absence-progress-foot"><span>{tr(needsBooking)}  {tr('need a new appointment')}</span><span>{tr(needsContact)}  {tr('need a call')}</span></div></div>
        {selectedCases.length ? <div className="absence-case-list">{selectedCases.map((caseItem, index) => {
          const patientInitials = caseItem.patientName.split(' ').map((word) => word[0]).slice(0,2).join('').toUpperCase();
          return <article className={`absence-case-card ${caseItem.contactStatus === 'Contacted' ? 'contacted' : ''}`} key={caseItem.id} style={{ animationDelay: `${index * 55}ms` }}>
            <div className="absence-case-top"><div className="absence-case-patient"><span className="absence-patient-avatar">{tr(patientInitials)}</span><div><strong>{tr(caseItem.patientName)}</strong><small>{tr(caseItem.patientPhone || 'Phone number not available')} · {tr(caseItem.appointmentId)}</small></div></div><span className={`call-status ${caseItem.contactStatus === 'Contacted' ? 'done' : caseItem.contactStatus === 'No answer' ? 'retry' : 'waiting'}`}>{caseItem.contactStatus === 'Contacted' ? <CheckCircle2 size={12}/> : caseItem.contactStatus === 'No answer' ? <Phone size={12}/> : <Clock3 size={12}/>} {tr(caseItem.contactStatus)}</span></div>
            <div className="absence-case-details"><div><small>{tr('Original appointment')}</small><strong>{tr(formatDateLabel(caseItem.originalDate))} · {tr(caseItem.originalTime)}</strong></div><div><small>{tr('New appointment')}</small><strong>{tr(caseItem.newDate && caseItem.newTime ? `${formatDateLabel(caseItem.newDate)} · ${caseItem.newTime}` : 'Not scheduled yet')}</strong></div></div>
            {!caseItem.replacementAppointmentId ? <div className="absence-reschedule-tools"><button className="primary-button compact" onClick={() => onArrange(caseItem)}><CalendarPlus size={15}/> {tr('Choose a replacement appointment')}</button></div> : <div className="absence-contact-tools"><div className="absence-reschedule-title"><Phone size={15}/><span>{tr('Contact the patient and communicate the new time')}</span></div><div className="absence-contact-actions">{caseItem.patientPhone ? <a className="secondary-button compact call-patient-button" href={`tel:${caseItem.patientPhone}`}><Phone size={14}/>  {tr('Call')} {tr(caseItem.patientName.split(' ')[0])}</a> : <span className="absence-phone-missing">{tr('Add a phone number to the patient record before calling.')}</span>}{caseItem.contactStatus !== 'Contacted' ? <><button className="absence-no-answer-button" disabled={!caseItem.patientPhone} onClick={() => onContact(caseItem.id, false)}>{tr('No answer · Try again')}</button><label className="contacted-checkbox"><input type="checkbox" checked={false} disabled={!caseItem.patientPhone} onChange={(event) => event.target.checked && onContact(caseItem.id, true)}/><span><Check size={12}/>  {tr('Called & notified')}</span></label></> : <span className="absence-contacted-stamp"><CheckCircle2 size={15}/>  {tr('Patient notified ·')} {tr(caseItem.contactedAt ? formatClinicDateTime(caseItem.contactedAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'done')}</span>}</div><small className="absence-call-history">{tr('Call attempts:')} {tr(caseItem.callAttempts)} {tr(caseItem.lastCallAt ? `· Last attempt ${formatClinicDateTime(caseItem.lastCallAt)}` : '')}  {tr('· New booking')} {tr(caseItem.replacementAppointmentId)}</small></div>}
          </article>;
        })}</div> : <div className="absence-empty compact-empty"><CheckCircle2 size={24}/><strong>{tr('No patients were booked during this absence')}</strong><span>{tr('The doctor\'s calendar is blocked for this period, so new appointments cannot be added.')}</span></div>}
        <div className={`absence-completion-banner ${resolved ? 'complete' : ''}`}><span className="completion-icon">{resolved ? <CheckCircle2 size={20}/> : <Activity size={20}/>}</span><div><strong>{tr(selectedCases.length === 0 ? 'No appointments were affected' : resolved ? 'All affected patients have been rebooked and notified' : 'Keep this task open until every patient is notified')}</strong><small>{tr(selectedCases.length === 0 ? 'The doctor’s availability is blocked for this period, so new bookings cannot be created.' : resolved ? 'Every replacement appointment is booked and each patient has been marked as notified. The absence remains in the register for reference.' : 'Every patient needs a replacement appointment and a completed call checklist before this absence is considered handled.')}</small></div><span className="completion-sparkle"><Sparkles size={18}/></span></div>
      </> : <div className="absence-empty"><ClipboardCheck size={24}/><strong>{tr('Your patient action list will appear here')}</strong><span>{tr('Start by recording the doctor\'s unavailable dates.')}</span></div>}
    </section>
  </div>;
}

function TreatmentPlanPanel({ plan, role, consultationFee, onUpdate, onPayment, onAction }: { plan: TreatmentPlan; role: WorkspaceRole; consultationFee: number; onUpdate: (plan: TreatmentPlan) => void; onPayment: (amount: number, method: PlanPayment['method']) => void; onAction: (message: string) => void }) {
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PlanPayment['method']>('Cash');
  const total = planTotal(plan);
  const paid = planPaid(plan);
  const outstanding = Math.max(0, total - paid);
  const minimumDeposit = total * plan.minimumDepositPercent / 100;
  const depositRemaining = Math.max(0, minimumDeposit - paid);
  const isDoctor = role === 'doctor';
  const isReception = canCollectPayments(role);

  const submitPayment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(paymentAmount);
    onPayment(amount, paymentMethod);
    if (Number.isFinite(amount) && amount > 0 && amount <= outstanding) setPaymentAmount('');
  };

  return <section className="treatment-workspace">
    <div className="panel treatment-overview">
      <div className="plan-heading"><div className="avatar avatar-patient large">{tr('SA')}</div><div><div className="eyebrow">{tr('Treatment plan ·')} {tr(plan.id)}</div><h2>{tr(plan.patient)}</h2><p>{tr('Doctor-to-reception workflow ·')} {tr(plan.status === 'Sent to reception' ? 'available at front desk' : 'draft — not yet sent')}</p></div><span className={`plan-status ${plan.status === 'Draft' ? 'draft-status' : ''}`}>{tr(plan.status)}</span></div>
      <div className="plan-summary">
        <div><span>{tr('Net treatment total')}</span><strong>{tr(money(total))}</strong></div>
        <div><span>{tr('Minimum deposit (')}{tr(plan.minimumDepositPercent)}%)</span><strong>{tr(money(minimumDeposit))}</strong></div>
        {isReception && <><div><span>{tr('Paid to date')}</span><strong>{tr(money(paid))}</strong></div><div><span>{tr('Outstanding')}</span><strong className={outstanding > 0 ? 'warning-text' : 'paid-text'}>{tr(money(outstanding))}</strong></div></>}
      </div>
      {isReception && <><div className="plan-progress"><div><span>{tr('Payment progress')}</span><strong>{tr(total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0)}{tr('% collected')}</strong></div><div className="progress-track"><span style={{ width: `${total > 0 ? Math.min(100, (paid / total) * 100) : 0}%` }} /></div></div><div className="consultation-separation"><div className="consultation-icon"><Stethoscope size={17} /></div><div><strong>{tr('Consultation fee ·')} {tr(money(consultationFee))}</strong><span>{tr('Recorded separately — this fee is excluded from the treatment plan total and deposit calculation.')}</span></div><span className="consultation-paid">{tr('Separate')}</span></div></>}
    </div>

    <div className="panel plan-items">
      <PanelHeader title={tr('Treatment items')} subtitle={tr('Doctor-approved procedures, prices, and completion status')} action={isDoctor ? 'Add procedure' : undefined} onAction={() => onAction('Add procedure form requested')} />
      <div className="plan-table"><div className="table-head"><span>{tr('Procedure')}</span><span>{tr('Tooth')}</span><span>{tr('Price')}</span><span>{tr('Status')}</span><span /></div>{plan.items.map((item) => <div className="table-row" key={item.id}><div className="procedure-cell"><div className="procedure-icon"><Smile size={16} /></div><strong>{tr(item.name)}</strong></div><span>{tr(item.tooth)}</span><strong>{tr(money(item.price))}</strong><span className={`procedure-status ${item.status.toLowerCase().replace(' ', '-')}`}><i />{tr(item.status)}</span><ChevronRight size={16} className="muted-icon" /></div>)}</div>
      {isDoctor && <div className="doctor-plan-controls">
        <label><span>{tr('Minimum deposit percentage')}</span><div className="percentage-input"><input type="number" min="0" max="100" step="1" value={plan.minimumDepositPercent} onChange={(event) => { const value = Math.max(0, Math.min(100, Number(event.target.value) || 0)); onUpdate({ ...plan, minimumDepositPercent: value }); }} /><b>%</b></div></label>
        <label><span>{tr('Discount amount')}</span><div className="percentage-input currency-input"><b>{tr('EGP')}</b><input type="number" min="0" max={plan.items.reduce((sum, item) => sum + item.price, 0)} step="0.01" value={plan.discount} onChange={(event) => { const gross = plan.items.reduce((sum, item) => sum + item.price, 0); const value = Math.max(0, Math.min(gross, Number(event.target.value) || 0)); onUpdate({ ...plan, discount: value }); }} /></div></label>
        <div className="deposit-guidance"><strong>{tr(money(minimumDeposit))}</strong><span>{tr('Minimum required before treatment begins')}</span></div>
        <button className="primary-button" onClick={() => { onUpdate({ ...plan, status: 'Sent to reception' }); onAction('Treatment plan sent to reception.'); }}><CheckCircle2 size={15} />  {tr('Send / update at reception')}</button>
      </div>}
      {isReception && <div className="reception-payment-panel">
        <div className="payment-panel-heading"><div><div className="eyebrow">{tr('Front desk collection')}</div><h3>{tr('Record a treatment payment')}</h3><p>{tr(plan.status === 'Sent to reception' ? 'The doctor’s latest plan and deposit rule are available.' : 'This plan has not been sent by the doctor yet.')}</p></div><div className="deposit-due"><span>{tr('Deposit still due')}</span><strong>{tr(money(depositRemaining))}</strong></div></div>
        <form className="payment-entry-form" onSubmit={submitPayment}>
          <label><span>{tr('Amount received')}</span><div className="percentage-input currency-input"><b>{tr('EGP')}</b><input type="number" min="0.01" max={outstanding} step="0.01" value={paymentAmount} onChange={(event) => setPaymentAmount(event.target.value)} placeholder="0.00" disabled={plan.status !== 'Sent to reception' || outstanding <= 0} /></div></label>
          <label><span>{tr('Payment method')}</span><select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as PlanPayment['method'])}><option value={tr('Cash')}>{tr('نقدي')}</option><option value={tr('Card')}>{tr('بطاقة')}</option><option value="Instapay">Instapay</option><option value={tr('Bank transfer')}>{tr('تحويل بنكي')}</option><option value={tr('Other')}>{tr('أخرى')}</option></select></label>
          <button className="primary-button" type="submit" disabled={plan.status !== 'Sent to reception' || outstanding <= 0 || !paymentAmount}><WalletCards size={15} />  {tr('Record payment')}</button>
        </form>
        {plan.status !== 'Sent to reception' && <p className="payment-warning">{tr('Waiting for the doctor to send this treatment plan.')}</p>}
        {outstanding <= 0 && <p className="payment-success"><CheckCircle2 size={14} />  {tr('Treatment plan fully paid.')}</p>}
      </div>}
      {isReception && <div className="payment-history"><div className="payment-history-heading"><strong>{tr('Payment history')}</strong><span>{tr('Receipt records ·')} {tr(plan.payments.length)}  {tr('entries')}</span></div>{plan.payments.map((payment) => <div className="payment-history-row" key={payment.id}><div className="receipt-icon"><Receipt size={15} /></div><div><strong>{tr(payment.receiptId)}</strong><span>{tr(payment.method)} · {tr(payment.date)}</span></div><strong>{tr(money(payment.amount))}</strong></div>)}</div>}
    </div>
  </section>;
}

export default App;
