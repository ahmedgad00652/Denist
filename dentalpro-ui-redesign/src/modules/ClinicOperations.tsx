import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity, AlertTriangle, Archive, ArrowDownToLine, ArrowUpRight, BadgeCheck, Banknote,
  BellRing, CalendarClock, CalendarDays, Check, CheckCircle2, ChevronDown, ClipboardCheck,
  ClipboardList, Clock3, Download, FileImage, FileText, FlaskConical, HeartPulse, ImagePlus,
  Package, PackageCheck, Phone, Pill, Plus, Printer, Search, ShieldCheck, Sparkles,
  Stethoscope, Trash2, Upload, X,
} from 'lucide-react';
import { ClinicStoredFile, getClinicFile } from './clinic-file-store';
import { addDaysToDateKey, formatClinicDate, formatClinicDateTime, money, dateKey } from '../lib/clinic-format';
import type { WorkspaceRole } from '../lib/clinic-permissions';
import { tr } from '../lib/i18n';

type PatientOption = { id: string; name: string; phone: string; allergies?: string; medicalHistory?: string };
type VisitOption = { id: string; patientId: string; patientName: string; date: string; diagnosis: string; outcome: string; nextStep: string };
type AppointmentOption = { id: string; patient: string; date?: string; time: string; treatment: string; status: string };

export type PatientAccountEntry = {
  id: string;
  patientId: string;
  patientName: string;
  date: string;
  type: 'Charge' | 'Payment' | 'Refund' | 'Adjustment';
  category: 'Consultation' | 'Treatment' | 'Other';
  description: string;
  amount: number;
  method?: 'Cash' | 'Card' | 'Instapay' | 'Bank transfer' | 'Other';
  receiptId?: string;
  referenceReceiptId?: string;
  visitId?: string;
  createdAt: string;
};

export type PrescriptionRecord = {
  id: string;
  patientId: string;
  patientName: string;
  visitId?: string;
  issueDate: string;
  diagnosis: string;
  medications: Array<{ name: string; dose: string; frequency: string; duration: string; instructions: string }>;
  generalInstructions: string;
  status: 'Draft' | 'Issued' | 'Cancelled';
  createdAt: string;
};

export type RecallTask = {
  id: string;
  patientId: string;
  patientName: string;
  dueDate: string;
  reason: string;
  priority: 'Routine' | 'Soon' | 'Urgent';
  status: 'Due' | 'Contacted' | 'Booked' | 'Completed' | 'Dismissed';
  sourceVisitId?: string;
  notes?: string;
  createdAt: string;
};

export type LabCase = {
  id: string;
  patientId: string;
  patientName: string;
  visitId?: string;
  restoration: string;
  tooth: string;
  material: string;
  shade: string;
  labName: string;
  sentDate: string;
  dueDate: string;
  status: 'Planned' | 'Sent to lab' | 'Trial ready' | 'Adjustment' | 'Delivered' | 'Cancelled';
  cost: number;
  notes: string;
};

export type InventoryItem = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minimumQuantity: number;
  lotNumber: string;
  expiryDate: string;
  supplier: string;
  updatedAt: string;
};

export type InventoryMovement = {
  id: string;
  itemId: string;
  type: 'Stock in' | 'Used' | 'Waste' | 'Adjustment';
  quantity: number;
  reason: string;
  date: string;
};

export type SterilizationCycle = {
  id: string;
  dateTime: string;
  autoclave: string;
  cycleNumber: string;
  operator: string;
  loadDescription: string;
  chemicalIndicator: 'Passed' | 'Failed' | 'Pending';
  biologicalIndicator: 'Passed' | 'Failed' | 'Pending' | 'Not required';
  result: 'Passed' | 'Failed' | 'Pending';
  notes: string;
};

export function PatientFilesPanel({ patient, documents, visits = [], onUpload, onRemove, readOnly, canRemove = true }: {
  patient: PatientOption;
  visits?: VisitOption[];
  documents: ClinicStoredFile[];
  onUpload: (input: Omit<ClinicStoredFile, 'id' | 'uploadedAt'>, file: File) => Promise<void>;
  onRemove: (document: ClinicStoredFile) => void;
  readOnly?: boolean;
  canRemove?: boolean;
}) {
  const [category, setCategory] = useState<ClinicStoredFile['category']>('X-ray');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [visitId, setVisitId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const patientFiles = documents.filter((item) => item.patientId === patient.id).sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

  const handleFiles = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    if (file.size > 20 * 1024 * 1024) { setError('الحد الأقصى لحجم الملف 20 ميجابايت.'); event.target.value = ''; return; }
    if (!(file.type.startsWith('image/') || file.type === 'application/pdf')) { setError('ارفع ملف صورة أو PDF.'); event.target.value = ''; return; }
    setBusy(true);
    try {
      await onUpload({ patientId: patient.id, visitId: visitId || undefined, category, title: title.trim() || file.name, notes: notes.trim(), fileName: file.name, mimeType: file.type, size: file.size }, file);
      setTitle(''); setNotes(''); setVisitId('');
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'تعذر حفظ الملف.');
    } finally { setBusy(false); event.target.value = ''; }
  };

  const download = async (document: ClinicStoredFile) => {
    try {
      const blob = await getClinicFile(document.id);
      if (!blob) { setError('الملف غير موجود على الخادم.'); return; }
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement('a'); link.href = url; link.download = document.fileName; link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch { setError('تعذر فتح هذا الملف.'); }
  };

  return <section className="extension-panel patient-files-panel">
    <div className="extension-section-heading"><div><span className="extension-kicker">{tr('خزانة مستندات المريض')}</span><h3>{tr('الصور والأشعة والمستندات')}</h3><p>{tr('الملفات مرتبطة بهذا المريض ومنفصلة عن الملاحظة الطبية.')}</p></div><span className="extension-count"><FileImage size={14}/>{tr(patientFiles.length)}        {tr('ملفات')}</span></div>
    {!readOnly && <div className="file-upload-card"><div className="file-upload-symbol"><ImagePlus size={21}/></div><div className="file-upload-fields"><label>{tr('نوع المستند')}<select value={category} onChange={(e) => setCategory(e.target.value as ClinicStoredFile['category'])}><option value={tr('أشعة')}>{tr('أشعة')}</option><option value={tr('صورة إكلينيكية')}>{tr('صورة إكلينيكية')}</option><option value={tr('موافقة')}>{tr('موافقة')}</option><option value={tr('تحويل')}>{tr('تحويل')}</option><option value={tr('أخرى')}>{tr('أخرى')}</option></select></label><label>{tr('العنوان')}<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={tr('مثال: أشعة بانورامية قبل الخلع')}/></label><label className="file-notes-field">{tr('ملاحظات')}<input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={tr('السن أو الاتجاه أو التاريخ أو وصف مختصر')}/></label><label>{tr('زيارة مرتبطة')}<select value={visitId} onChange={(e) => setVisitId(e.target.value)}><option value="">{tr('مستند على مستوى المريض')}</option>{visits.map((visit) => <option key={visit.id} value={visit.id}>{tr(formatClinicDate(visit.date.slice(0,10)))} · {tr(visit.id)}</option>)}</select></label></div><label className="upload-file-button"><input type="file" accept="image/*,application/pdf" onChange={handleFiles} disabled={busy}/>{busy ? <Activity size={15}/> : <Upload size={15}/>}{tr(busy ? 'Saving…' : 'Choose file')}</label><small className="file-upload-hint">{tr('PDF أو صورة · الحد الأقصى 20 ميجابايت · البيانات الوصفية محفوظة على خادم العيادة')}</small>{error && <p className="extension-error">{tr(error)}</p>}</div>}
    <div className="patient-file-grid">{patientFiles.length ? patientFiles.map((item) => <article className="patient-file-card" key={item.id}><div className={`patient-file-icon ${item.category === 'X-ray' ? 'xray' : item.category === 'Clinical photo' ? 'photo' : 'document'}`}>{item.category === 'X-ray' ? <Activity size={19}/> : item.category === 'Clinical photo' ? <ImagePlus size={19}/> : <FileText size={19}/>}</div><div className="patient-file-copy"><strong>{tr(item.title)}</strong><span>{tr(item.category)} · {tr((item.size / 1024 / 1024).toFixed(2))} MB</span><small>{tr(formatClinicDateTime(item.uploadedAt))} · {tr(item.fileName)}</small>{item.notes && <small>{tr(item.notes)}</small>}</div><div className="patient-file-actions"><button className="icon-button" onClick={() => void download(item)} aria-label={tr('تنزيل الملف')}><Download size={15}/></button>{!readOnly && canRemove && <button className="icon-button danger-icon" onClick={() => onRemove(item)} aria-label={tr('حذف الملف')}><Trash2 size={15}/></button>}</div></article>) : <div className="extension-empty"><FileImage size={23}/><strong>{tr('لا توجد مستندات لهذا المريض بعد')}</strong><span>{tr('ارفع الأشعة أو الصور الإكلينيكية أو نماذج الموافقة الموقعة أو خطابات التحويل.')}</span></div>}</div>
  </section>;
}

export function PatientAccountPanel({ patient, entries, canEditCharges, canCollect, canRefund, visits = [], onAddCharge, onAddPayment, onAddRefund }: {
  patient: PatientOption;
  entries: PatientAccountEntry[];
  canEditCharges: boolean;
  canCollect: boolean;
  canRefund: boolean;
  visits?: VisitOption[];
  onAddCharge: (input: { patientId: string; category: PatientAccountEntry['category']; description: string; amount: number; visitId?: string }) => void;
  onAddPayment: (input: { patientId: string; category: PatientAccountEntry['category']; description: string; amount: number; method: NonNullable<PatientAccountEntry['method']>; visitId?: string }) => void;
  onAddRefund: (input: { patientId: string; category: PatientAccountEntry['category']; description: string; amount: number; method: NonNullable<PatientAccountEntry['method']>; visitId?: string; referenceReceiptId: string }) => void;
}) {
  const [mode, setMode] = useState<'Charge' | 'Payment' | 'Refund'>('Payment');
  const [category, setCategory] = useState<PatientAccountEntry['category']>('Treatment');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<NonNullable<PatientAccountEntry['method']>>('Cash');
  const [visitId, setVisitId] = useState('');
  const [referenceReceiptId, setReferenceReceiptId] = useState('');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PatientAccountEntry['category']>('All');
  const rows = entries.filter((item) => item.patientId === patient.id).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const charges = rows.filter((item) => item.type === 'Charge' || item.type === 'Adjustment').reduce((sum, item) => sum + item.amount, 0);
  const payments = rows.filter((item) => item.type === 'Payment').reduce((sum, item) => sum + item.amount, 0);
  const refunds = rows.filter((item) => item.type === 'Refund').reduce((sum, item) => sum + item.amount, 0);
  const balance = Math.max(0, charges - payments + refunds);
  const categoryPaid = rows.filter((item) => item.category === category).reduce((sum, item) => sum + (item.type === 'Payment' ? item.amount : item.type === 'Refund' ? -item.amount : 0), 0);
  const refundable = Math.max(0, categoryPaid);
  const categoryOutstanding = Math.max(0, rows.filter((item) => item.category === category).reduce((sum, item) => sum + (item.type === 'Charge' || item.type === 'Adjustment' ? item.amount : item.type === 'Payment' ? -item.amount : item.type === 'Refund' ? item.amount : 0), 0));
  const paymentReceipts = rows.filter((item) => item.type === 'Payment' && item.category === category && item.receiptId);
  const refundOptions = paymentReceipts.map((payment) => {
    const alreadyRefunded = rows.filter((item) => item.type === 'Refund' && item.referenceReceiptId === payment.receiptId).reduce((sum, item) => sum + item.amount, 0);
    return { ...payment, available: Math.max(0, payment.amount - alreadyRefunded) };
  }).filter((item) => item.available > 0.005);
  const selectedRefundReceipt = refundOptions.find((item) => item.receiptId === referenceReceiptId) ?? refundOptions[0];
  const receiptRefundable = selectedRefundReceipt?.available ?? 0;
  const canSubmitMode = (mode === 'Charge' && canEditCharges) || (mode === 'Payment' && canCollect) || (mode === 'Refund' && canRefund);
  const canShowEntryForm = canEditCharges || canCollect || canRefund;
  const visibleRows = rows.filter((item) => (categoryFilter === 'All' || item.category === categoryFilter) && `${item.description} ${item.receiptId ?? ''} ${item.visitId ?? ''} ${item.type}`.toLowerCase().includes(query.toLowerCase()));
  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const value = Math.round(Number(amount) * 100) / 100;
    if (!Number.isFinite(value) || value <= 0 || !description.trim()) return;
    if (mode === 'Payment' && value > categoryOutstanding) return;
    if (mode === 'Refund' && (!selectedRefundReceipt?.receiptId || value > receiptRefundable || value > refundable)) return;
    const input = { patientId: patient.id, category, description: description.trim(), amount: value, ...(visitId ? { visitId } : {}) };
    if (mode === 'Charge' && canEditCharges) onAddCharge(input);
    if (mode === 'Payment' && canCollect) onAddPayment({ ...input, method });
    if (mode === 'Refund' && canRefund && selectedRefundReceipt?.receiptId) onAddRefund({ ...input, method, referenceReceiptId: selectedRefundReceipt.receiptId });
    setAmount(''); setDescription('');
  };
  const modeLabel = mode === 'Charge' ? 'Add a charge' : mode === 'Payment' ? 'Record a payment' : 'Record a refund';
  return <section className="extension-panel patient-account-panel">
    <div className="extension-section-heading patient-ledger-toolbar"><div><span className="extension-kicker">{tr('الحساب المالي للمريض')}</span><h3>{tr('كشف الحساب')}</h3><p>{tr('كل رسوم وإيصال واسترداد يظهر كعملية مستقلة.')}</p></div><div className="patient-ledger-actions"><span className="extension-count"><Banknote size={14}/>{tr(rows.length)}        {tr('قيدة')}</span><button type="button" className="extension-secondary-button" onClick={() => window.print()}><Printer size={14}/>        {tr('طباعة كشف الحساب')}</button></div></div>
    <div className="patient-account-metrics"><article><small>{tr('إجمالي الرسوم')}</small><strong>{tr(money(charges))}</strong></article><article><small>{tr('المدفوعات المستلمة')}</small><strong className="amount-positive">{tr(money(payments))}</strong></article><article><small>{tr('الاسترداد')}</small><strong className="amount-negative">{tr(money(refunds))}</strong></article><article><small>{tr('المتبقي')}</small><strong className={balance > 0 ? 'amount-warning' : 'amount-positive'}>{tr(money(balance))}</strong></article></div>
    {canShowEntryForm && <form className="patient-account-entry-form" onSubmit={submit}>
      <div className="entry-form-title"><strong>{tr(modeLabel)}</strong><div className="entry-mode-switch"><button type="button" className={mode === 'Charge' ? 'active' : ''} onClick={() => setMode('Charge')} disabled={!canEditCharges}>{tr('رسوم')}</button><button type="button" className={mode === 'Payment' ? 'active' : ''} onClick={() => setMode('Payment')} disabled={!canCollect}>{tr('دفعة')}</button><button type="button" className={mode === 'Refund' ? 'active' : ''} onClick={() => setMode('Refund')} disabled={!canRefund}>{tr('استرداد')}</button></div></div>
      <div className="entry-form-grid"><label>{tr('الفئة')}<select value={category} onChange={(e) => setCategory(e.target.value as PatientAccountEntry['category'])}><option value={tr('استشارة')}>{tr('استشارة')}</option><option value={tr('علاج')}>{tr('علاج')}</option><option value={tr('أخرى')}>{tr('أخرى')}</option></select></label><label>{tr('الوصف')}<input value={description} onChange={(e) => setDescription(e.target.value)} placeholder={mode === 'Refund' ? 'سبب الاسترداد / الإيصال الأصلي' : 'قيمة الكشف، حشو، تاج…'} required/></label><label>{tr('المبلغ (جنيه)')}<input type="number" min="0.01" max={mode === 'Refund' ? Math.min(refundable, receiptRefundable) : mode === 'Payment' ? categoryOutstanding : undefined} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" required/></label>{mode !== 'Charge' && <label>{tr('الطريقة')}<select value={method} onChange={(e) => setMethod(e.target.value as NonNullable<PatientAccountEntry['method']>)}><option value={tr('نقدي')}>{tr('نقدي')}</option><option value={tr('بطاقة')}>{tr('بطاقة')}</option><option value="Instapay">Instapay</option><option value={tr('تحويل بنكي')}>{tr('تحويل بنكي')}</option><option value={tr('أخرى')}>{tr('أخرى')}</option></select></label>}<label className="field-wide">{tr('زيارة مرتبطة (اختياري)')}<select value={visitId} onChange={(e) => setVisitId(e.target.value)}><option value="">{tr('غير مرتبط بزيارة')}</option>{visits.map((visit) => <option key={visit.id} value={visit.id}>{tr(formatClinicDate(visit.date.slice(0,10)))} · {tr(visit.id)} · {tr(visit.diagnosis || visit.nextStep || 'Clinical visit')}</option>)}</select></label></div>
      {mode === 'Refund' && <label className="field-wide">{tr('إيصال الدفع الأصلي')}<select value={selectedRefundReceipt?.receiptId ?? ''} onChange={(e) => setReferenceReceiptId(e.target.value)} required><option value="">{tr('اختر الإيصال الأصلي')}</option>{refundOptions.map((item) => <option key={item.id} value={item.receiptId}>{tr(item.receiptId)} · {tr(formatClinicDate(item.date))} · {tr(money(item.available))}        {tr('قابل للاسترداد')}</option>)}</select></label>}
      {mode === 'Payment' && <div className="extension-note">Outstanding in {tr(category)}: <strong>{tr(money(categoryOutstanding))}</strong></div>}
      {mode === 'Refund' && <div className="extension-note warning-note"><AlertTriangle size={15}/>        {tr('المتبقي على الإيصال المختار:')} <strong>{tr(money(receiptRefundable))}</strong>{tr('. إجمالي المتبقي القابل للاسترداد في هذه الفئة:')} <strong>{tr(money(refundable))}</strong>{tr('. الاسترداد يتطلب موافقة الطبيب صاحب العيادة.')}</div>}
      <button className="extension-primary-button" type="submit" disabled={!canSubmitMode || !amount || Number(amount) <= 0 || (mode === 'Payment' && Number(amount) > categoryOutstanding) || (mode === 'Refund' && (!selectedRefundReceipt?.receiptId || Number(amount) > receiptRefundable || Number(amount) > refundable))}><Plus size={15}/>{tr(mode === 'Charge' ? 'Add a charge' : mode === 'Payment' ? 'Record payment & receipt' : 'Record refund')}</button>
    </form>}
    <div className="patient-ledger-controls"><label className="extension-search"><Search size={14}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr('ابحث في الوصف أو الإيصال أو الزيارة…')}/></label><select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}><option value={tr('الكل')}>{tr('الكل')}</option><option value={tr('استشارة')}>{tr('استشارة')}</option><option value={tr('علاج')}>{tr('علاج')}</option><option value={tr('أخرى')}>{tr('أخرى')}</option></select></div>
    <div className="patient-ledger-table"><div className="patient-ledger-head"><span>{tr('التاريخ')}</span><span>{tr('العملية')}</span><span>{tr('الفئة / الزيارة')}</span><span>{tr('الطريقة / الإيصال')}</span><span>{tr('المبلغ')}</span></div>{visibleRows.length ? visibleRows.map((item) => <div className={`patient-ledger-row transaction-${item.type.toLowerCase()}`} key={item.id}><span>{tr(formatClinicDate(item.date, { day: '2-digit', month: 'short', year: 'numeric' }))}</span><span><b>{tr(item.description)}</b><small>{tr(item.type)}{tr(item.receiptId ? ` · ${item.receiptId}` : '')}{tr(item.referenceReceiptId ? ` · against ${item.referenceReceiptId}` : '')}</small></span><span>{tr(item.category)}{item.visitId && <small>{tr(item.visitId)}</small>}</span><span>{tr(item.method || '—')}</span><strong className={item.type === 'Payment' ? 'amount-positive' : item.type === 'Refund' ? 'amount-negative' : ''}>{tr(item.type === 'Payment' ? '−' : item.type === 'Refund' ? '↺ ' : '+')}{tr(money(item.amount))}</strong></div>) : <div className="extension-empty"><ReceiptTextFallback/><strong>{tr('لا توجد حركات على الحساب')}</strong><span>{tr('ستظهر رسوم وإيصالات هذا المريض هنا.')}</span></div>}</div>
    <div className="account-policy-note"><ShieldCheck size={15}/><span>{tr('حافظ على قابلية مراجعة السجل المالي. صحّح الأخطاء بقيد استرداد أو تسوية، ولا تعدّل إيصالًا صادرًا بصمت. الخادم يفرض هذه القاعدة بسجل تدقيق للعمليات.')}</span></div>
  </section>;
}

function ReceiptTextFallback() { return <Banknote size={23}/>; }

export function PatientRecallPanel({ tasks, patients, visits, onChange, onOpenPatient, onBook }: {
  tasks: RecallTask[];
  patients: PatientOption[];
  visits: VisitOption[];
  onChange: (next: RecallTask[]) => void;
  onOpenPatient: (patientId: string) => void;
  onBook: (patientId: string, preferredDate: string, reason: string) => void;
}) {
  const [patientId, setPatientId] = useState(patients[0]?.id ?? '');
  const [dueDate, setDueDate] = useState(dateKey());
  const [reason, setReason] = useState('Routine review');
  const [priority, setPriority] = useState<RecallTask['priority']>('Routine');
  const [filter, setFilter] = useState<'All' | RecallTask['status']>('All');
  const active = tasks.filter((task) => !['Completed', 'Dismissed', 'Booked'].includes(task.status));
  const visible = tasks.filter((task) => filter === 'All' || task.status === filter).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const visitFollowUps = visits.filter((visit) => visit.outcome === 'Continue treatment');
  const add = (event: React.FormEvent) => { event.preventDefault(); const patient = patients.find((item) => item.id === patientId); if (!patient || !reason.trim()) return; onChange([{ id: `REC-${Date.now()}`, patientId, patientName: patient.name, dueDate, reason: reason.trim(), priority, status: 'Due', createdAt: new Date().toISOString() }, ...tasks]); setReason(''); };
  const setStatus = (task: RecallTask, status: RecallTask['status']) => onChange(tasks.map((item) => item.id === task.id ? { ...item, status } : item));
  return <section className="clinic-module extension-module recall-module">
    <div className="module-hero extension-hero"><div><span className="eyebrow">{tr('استدعاء المرضى واستمرارية الرعاية')}</span><h2>{tr('أعد الخطوة التالية إلى الواجهة.')}</h2><p>{tr('تابع متابعات العلاج والمراجعات الدورية والمواعيد الفائتة والمرضى الذين يحتاجون اتصالًا قبل زيارتهم القادمة.')}</p><div className="module-hero-tags"><span><BellRing size={13}/>        {tr('قائمة الاستدعاء')}</span><span><CalendarClock size={13}/>        {tr('تواريخ الاستحقاق')}</span><span><Phone size={13}/>        {tr('متابعة التواصل')}</span></div></div><div className="extension-hero-count"><strong>{tr(active.length)}</strong><small>{tr('متابعات نشطة')}</small></div></div>
    <div className="extension-stat-row"><div><small>{tr('مستحق / متأخر')}</small><strong>{tr(tasks.filter((item) => item.status === 'Due' && item.dueDate <= dateKey()).length)}</strong></div><div><small>{tr('تم التواصل')}</small><strong>{tr(tasks.filter((item) => item.status === 'Contacted').length)}</strong></div><div><small>{tr('محجوز')}</small><strong>{tr(tasks.filter((item) => item.status === 'Booked').length)}</strong></div><div><small>{tr('حالات استمرار العلاج')}</small><strong>{tr(visitFollowUps.length)}</strong></div></div>
    <div className="extension-two-column"><section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('إنشاء متابعة')}</span><h3>{tr('إضافة مهمة استدعاء')}</h3></div><Plus size={18}/></div><form className="extension-form-grid" onSubmit={add}><label>{tr('المريض')}<select value={patientId} onChange={(e) => setPatientId(e.target.value)}>{patients.map((p) => <option value={p.id} key={p.id}>{tr(p.name)}</option>)}</select></label><label>{tr('تاريخ الاستحقاق')}<input type="date" min={dateKey()} value={dueDate} onChange={(e) => setDueDate(e.target.value)}/></label><label className="field-wide">{tr('السبب')}<input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={tr('مثال: مراجعة بعد 6 أشهر')} required/></label><label>{tr('الأولوية')}<select value={priority} onChange={(e) => setPriority(e.target.value as RecallTask['priority'])}><option value={tr('روتيني')}>{tr('روتيني')}</option><option value={tr('قريب')}>{tr('قريب')}</option><option value={tr('عاجل')}>{tr('عاجل')}</option></select></label><button className="extension-primary-button" type="submit"><Plus size={14}/>        {tr('أضف إلى الاستدعاء')}</button></form></section>
      <section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('متابعات مكتشفة تلقائيًا')}</span><h3>{tr('الخطوات الطبية التالية')}</h3><p>{tr('زيارات تحتاج جلسة علاج أخرى.')}</p></div><span className="extension-count">{tr(visitFollowUps.length)}</span></div>{visitFollowUps.length ? visitFollowUps.slice(0,5).map((visit) => <div className="extension-compact-row" key={visit.id}><span className="extension-row-icon amber"><CalendarClock size={15}/></span><div><strong>{tr(visit.patientName)}</strong><small>{tr(visit.nextStep || 'Continue treatment')} · {tr(formatClinicDate(visit.date.slice(0,10)))}</small></div><button onClick={() => onOpenPatient(visit.patientId)}>{tr('فتح ملف المريض')}</button></div>) : <div className="extension-empty compact"><CheckCircle2 size={21}/><span>{tr('لا توجد متابعات طبية مفتوحة.')}</span></div>}</section></div>
    <section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('مسار المتابعات')}</span><h3>{tr('قائمة استدعاء المرضى')}</h3></div><div className="extension-filter-pills">{(['All','Due','Contacted','Booked','Completed'] as const).map((item) => <button key={item} className={filter === item ? 'active' : ''} onClick={() => setFilter(item)}>{tr(item)}</button>)}</div></div><div className="extension-task-list">{visible.length ? visible.map((task) => { const patient = patients.find((p) => p.id === task.patientId); return <article className="extension-task-row" key={task.id}><span className={`extension-task-priority ${task.priority.toLowerCase()}`}><BellRing size={15}/></span><div className="extension-task-copy"><strong>{tr(task.patientName)}</strong><span>{tr(task.reason)}</span><small>{tr(patient?.phone || 'No phone')} · Due {tr(formatClinicDate(task.dueDate, { day: '2-digit', month: 'short', year: 'numeric' }))}</small></div><span className={`extension-status ${task.status.toLowerCase()}`}>{tr(task.status)}</span><div className="extension-task-actions">{patient?.phone && <a href={`tel:${patient.phone}`}><Phone size={13}/>        {tr('اتصال')}</a>}<button onClick={() => onOpenPatient(task.patientId)}>{tr('الملف')}</button>{task.status !== 'Booked' && task.status !== 'Completed' && <button onClick={() => onBook(task.patientId, task.dueDate, task.reason)}><CalendarDays size={13}/>        {tr('حجز')}</button>}{task.status === 'Due' && <button onClick={() => setStatus(task,'Contacted')}>{tr('تم التواصل')}</button>}{task.status === 'Contacted' && <button onClick={() => setStatus(task,'Completed')}>{tr('إكمال')}</button>}</div></article>; }) : <div className="extension-empty"><BellRing size={23}/><strong>{tr('لا توجد مهام استدعاء في هذا العرض')}</strong><span>{tr('ستظهر هنا المتابعات الجديدة ومهام الاستدعاء الدورية.')}</span></div>}</div></section>
  </section>;
}

export function PrescriptionsPanel({ patients, visits = [], selectedPatientId, prescriptions, role, onChange, onAction }: {
  patients: PatientOption[];
  selectedPatientId?: string;
  visits?: VisitOption[];
  prescriptions: PrescriptionRecord[];
  role: WorkspaceRole;
  onChange: (next: PrescriptionRecord[]) => void;
  onAction: (message: string) => void;
}) {
  const [patientId, setPatientId] = useState(selectedPatientId || patients[0]?.id || '');
  useEffect(() => { if (selectedPatientId && patients.some((patient) => patient.id === selectedPatientId)) setPatientId(selectedPatientId); }, [selectedPatientId, patients]);
  const [diagnosis, setDiagnosis] = useState('');
  const [visitId, setVisitId] = useState('');
  const patientVisits = visits.filter((visit) => visit.patientId === patientId);
  const [medName, setMedName] = useState('');
  const [dose, setDose] = useState('');
  const [frequency, setFrequency] = useState('');
  const [duration, setDuration] = useState('');
  const [instructions, setInstructions] = useState('');
  const [generalInstructions, setGeneralInstructions] = useState('');
  const [medications, setMedications] = useState<PrescriptionRecord['medications']>([]);
  const [query, setQuery] = useState('');
  const canIssue = role === 'doctor';
  const addMedication = () => { if (!medName.trim() || !dose.trim() || !frequency.trim() || !duration.trim()) { onAction('أكمل اسم الدواء والجرعة والتكرار والمدة قبل الإضافة.'); return; } setMedications((current) => [...current, { name: medName.trim(), dose: dose.trim(), frequency: frequency.trim(), duration: duration.trim(), instructions: instructions.trim() }]); setMedName(''); setDose(''); setFrequency(''); setDuration(''); setInstructions(''); };
  const savePrescription = (status: PrescriptionRecord['status']) => { const patient = patients.find((item) => item.id === patientId); if (!patient || !diagnosis.trim() || !medications.length) { onAction('اختر المريض وأدخل التشخيص وأضف دواءً واحدًا على الأقل.'); return; } const record: PrescriptionRecord = { id: `RX-${Date.now()}`, patientId, patientName: patient.name, visitId: visitId || undefined, issueDate: dateKey(), diagnosis: diagnosis.trim(), medications, generalInstructions: generalInstructions.trim(), status, createdAt: new Date().toISOString() }; onChange([record, ...prescriptions]); setDiagnosis(''); setVisitId(''); setMedications([]); setGeneralInstructions(''); onAction(status === 'Issued' ? 'تم إصدار الروشتة وإضافتها لسجل المريض.' : 'تم حفظ الروشتة كمسودة.'); };
  const filtered = prescriptions.filter((item) => `${item.patientName} ${item.id} ${item.diagnosis} ${item.medications.map((m) => m.name).join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="clinic-module extension-module prescription-module"><div className="module-hero extension-hero prescription-hero"><div><span className="eyebrow">{tr('مركز الروشتات')}</span><h2>{tr('تعليمات واضحة بمراجعة الطبيب.')}</h2><p>{tr('أنشئ الروشتات واحفظها في تاريخ المريض. البرنامج يسجل ما يدخله الطبيب فقط، ولا يقترح أدوية أو جرعات.')}</p><div className="module-hero-tags"><span><Pill size={13}/>        {tr('قائمة الأدوية')}</span><span><ShieldCheck size={13}/>        {tr('إصدار الطبيب فقط')}</span><span><Printer size={13}/> Print-ready</span></div></div><div className="extension-hero-count"><Pill size={30}/><strong>{tr(prescriptions.length)}</strong><small>{tr('روشتات')}</small></div></div>
    {canIssue && <section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('روشتة جديدة')}</span><h3>{tr('تجهيز روشتة')}</h3><p>{tr('راجع الحساسية والتاريخ المرضي قبل الإصدار.')}</p></div><span className="extension-count"><Stethoscope size={14}/>        {tr('اعتماد الطبيب')}</span></div><div className="extension-form-grid prescription-form"><label className="field-wide">{tr('المريض')}<select value={patientId} onChange={(e) => { setPatientId(e.target.value); setVisitId(''); }}>{patients.map((p) => <option key={p.id} value={p.id}>{tr(p.name)}</option>)}</select></label><label className="field-wide">{tr('زيارة مرتبطة')}<select value={visitId} onChange={(e) => setVisitId(e.target.value)}><option value="">{tr('غير مرتبط بزيارة')}</option>{patientVisits.map((visit) => <option key={visit.id} value={visit.id}>{tr(formatClinicDate(visit.date.slice(0,10)))} · {tr(visit.id)}</option>)}</select></label><label className="field-wide">{tr('التشخيص / الداعي')}<input value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)} placeholder={tr('التشخيص كما أدخله الطبيب')}/></label><div className="prescription-safety-warning"><AlertTriangle size={15}/><span>{tr(patients.find((p) => p.id === patientId)?.allergies || 'Check allergy record')}        {tr('· تأكد من الأدوية الحالية وموانع الاستعمال مباشرة مع المريض.')}</span></div><label>{tr('الدواء')}<input value={medName} onChange={(e) => setMedName(e.target.value)} placeholder={tr('اسم الدواء')}/></label><label>{tr('الجرعة')}<input value={dose} onChange={(e) => setDose(e.target.value)} placeholder={tr('حسب وصف الطبيب')}/></label><label>{tr('التكرار')}<input value={frequency} onChange={(e) => setFrequency(e.target.value)} placeholder={tr('التكرار كما أدخله الطبيب')}/></label><label>{tr('المدة')}<input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder={tr('المدة كما أدخلها الطبيب')}/></label><label className="field-wide">{tr('تعليمات هذا الدواء')}<input value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder={tr('تعليمات خاصة')}/></label><button className="extension-secondary-button" onClick={addMedication}><Plus size={14}/>        {tr('إضافة دواء إلى الروشتة')}</button></div>{medications.length > 0 && <div className="draft-medication-list">{medications.map((med,index) => <div key={`${med.name}-${index}`}><strong>{tr(med.name)}</strong><span>{tr(med.dose)} · {tr(med.frequency)} · {tr(med.duration)}</span><button onClick={() => setMedications((current) => current.filter((_,i) => i !== index))}><X size={14}/></button></div>)}</div>}<label className="prescription-general-instructions">{tr('تعليمات عامة')}<textarea rows={2} value={generalInstructions} onChange={(e) => setGeneralInstructions(e.target.value)} placeholder={tr('التعليمات والإرشادات كما أدخلها الطبيب')}/></label><div className="extension-form-actions"><button className="extension-secondary-button" onClick={() => savePrescription('Draft')}><SaveFallback/>{tr('حفظ كمسودة')}</button><button className="extension-primary-button" onClick={() => savePrescription('Issued')}><BadgeCheck size={15}/>        {tr('إصدار الروشتة')}</button></div></section>}
    <section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('سجل الروشتات')}</span><h3>{tr('الروشتات الصادرة والمسودات')}</h3></div><label className="extension-search"><Search size={14}/><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tr('ابحث عن مريض أو دواء')}/></label></div><div className="extension-record-list">{filtered.length ? filtered.map((item) => <article className="prescription-record" key={item.id}><div className="prescription-record-head"><span className="extension-row-icon teal"><Pill size={16}/></span><div><strong>{tr(item.patientName)}</strong><small>{tr(item.id)} · {tr(formatClinicDate(item.issueDate))} · {tr(item.diagnosis)}</small></div><span className={`extension-status ${item.status.toLowerCase()}`}>{tr(item.status)}</span><button className="extension-icon-button" onClick={() => { window.print(); onAction('استخدم نافذة الطباعة في المتصفح لطباعة الروشتة المحددة.'); }}><Printer size={15}/></button></div><div className="prescription-med-list">{item.medications.map((med,index) => <div key={`${item.id}-${index}`}><strong>{tr(med.name)}</strong><span>{tr(med.dose)} · {tr(med.frequency)} · {tr(med.duration)}</span>{med.instructions && <small>{tr(med.instructions)}</small>}</div>)}</div>{item.generalInstructions && <p className="prescription-instructions">{tr(item.generalInstructions)}</p>}</article>) : <div className="extension-empty"><Pill size={23}/><strong>{tr('لا توجد روشتات')}</strong><span>{tr('ستظهر الروشتات الجديدة هنا بعد حفظ الطبيب لها.')}</span></div>}</div></section>
  </section>;
}

function SaveFallback() { return <CheckCircle2 size={15}/>; }

export function LabManagementPanel({ patients, visits = [], selectedPatientId, cases, role, onChange }: { patients: PatientOption[]; visits?: VisitOption[]; selectedPatientId?: string; cases: LabCase[]; role: WorkspaceRole; onChange: (next: LabCase[]) => void }) {
  const [patientId, setPatientId] = useState(selectedPatientId || patients[0]?.id || '');
  useEffect(() => { if (selectedPatientId && patients.some((patient) => patient.id === selectedPatientId)) setPatientId(selectedPatientId); }, [selectedPatientId, patients]);
  const [visitId, setVisitId] = useState('');
  const patientVisits = visits.filter((visit) => visit.patientId === patientId);
  const [restoration, setRestoration] = useState('Crown');
  const [tooth, setTooth] = useState('');
  const [material, setMaterial] = useState('Zirconia');
  const [shade, setShade] = useState('A2');
  const [labName, setLabName] = useState('');
  const [dueDate, setDueDate] = useState(dateKey());
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');
  const [filter, setFilter] = useState('All');
  const canCreate = role === 'doctor';
  const add = (event: React.FormEvent) => { event.preventDefault(); const patient = patients.find((item) => item.id === patientId); if (!patient || !tooth.trim() || !labName.trim()) return; const record: LabCase = { id: `LAB-${Date.now()}`, patientId, patientName: patient.name, visitId: visitId || undefined, restoration, tooth: tooth.trim(), material, shade, labName: labName.trim(), sentDate: dateKey(), dueDate, status: 'Planned', cost: Math.max(0, Number(cost) || 0), notes: notes.trim() }; onChange([record, ...cases]); setTooth(''); setNotes(''); setCost(''); };
  const changeStatus = (record: LabCase, status: LabCase['status']) => onChange(cases.map((item) => item.id === record.id ? { ...item, status } : item));
  const visible = cases.filter((item) => filter === 'All' || item.status === filter);
  const overdue = cases.filter((item) => !['Delivered','Cancelled'].includes(item.status) && item.dueDate < dateKey()).length;
  return <section className="clinic-module extension-module lab-module"><div className="module-hero extension-hero lab-hero"><div><span className="eyebrow">{tr('متابعة معمل الأسنان')}</span><h2>{tr('تابع كل تركيب من الطلب حتى التسليم.')}</h2><p>{tr('سجّل المعمل ونوع التركيب والسن والمادة واللون وتاريخ التسليم والتكلفة وحالة التجربة.')}</p><div className="module-hero-tags"><span><FlaskConical size={13}/>        {tr('متابعة حالات المعمل')}</span><span><CalendarDays size={13}/>        {tr('ضبط المواعيد')}</span><span><PackageCheck size={13}/>        {tr('حالة التسليم')}</span></div></div><div className="extension-hero-count"><strong>{tr(overdue)}</strong><small>{tr('حالات متأخرة')}</small></div></div>
    {canCreate && <section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('حالة معمل جديدة')}</span><h3>{tr('إرسال حالة إلى المعمل')}</h3></div><Plus size={18}/></div><form className="extension-form-grid" onSubmit={add}><label className="field-wide">{tr('المريض')}<select value={patientId} onChange={(e) => { setPatientId(e.target.value); setVisitId(''); }}>{patients.map((p) => <option key={p.id} value={p.id}>{tr(p.name)}</option>)}</select></label><label className="field-wide">{tr('زيارة مرتبطة')}<select value={visitId} onChange={(e) => setVisitId(e.target.value)}><option value="">{tr('غير مرتبط بزيارة')}</option>{patientVisits.map((visit) => <option key={visit.id} value={visit.id}>{tr(formatClinicDate(visit.date.slice(0,10)))} · {tr(visit.id)}</option>)}</select></label><label>{tr('التركيب')}<select value={restoration} onChange={(e) => setRestoration(e.target.value)}><option value={tr('تاج')}>{tr('تاج')}</option><option value={tr('جسر')}>{tr('جسر')}</option><option value={tr('عدسات')}>{tr('عدسات')}</option><option value={tr('طقم أسنان')}>{tr('طقم أسنان')}</option><option value={tr('تاج زرعة')}>{tr('تاج زرعة')}</option><option value={tr('مثبت / جهاز')}>{tr('مثبت / جهاز')}</option><option value={tr('أخرى')}>{tr('أخرى')}</option></select></label><label>{tr('السن / المنطقة')}<input value={tooth} onChange={(e) => setTooth(e.target.value)} placeholder={tr('مثال: 16 أو الفك العلوي')} required/></label><label>{tr('المادة')}<input value={material} onChange={(e) => setMaterial(e.target.value)} /></label><label>{tr('اللون')}<input value={shade} onChange={(e) => setShade(e.target.value)} /></label><label>{tr('المعمل')}<input value={labName} onChange={(e) => setLabName(e.target.value)} placeholder={tr('اسم المعمل الخارجي')} required/></label><label>{tr('التسليم المتوقع')}<input type="date" min={dateKey()} value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></label><label>{tr('تكلفة المعمل (جنيه)')}<input type="number" min="0" step="0.01" value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0.00"/></label><label className="field-wide">{tr('تعليمات الحالة')}<textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={tr('الحواف، نقاط التلامس، الإطباق، الصور، أو تعليمات خاصة')}/></label><button className="extension-primary-button" type="submit"><Plus size={14}/>        {tr('إنشاء حالة معمل')}</button></form></section>}
    <section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('سير عمل المعمل')}</span><h3>{tr('الحالات الجارية')}</h3></div><div className="extension-filter-pills">{['All','Planned','Sent to lab','Trial ready','Adjustment','Delivered'].map((value) => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{tr(value)}</button>)}</div></div><div className="lab-case-list">{visible.length ? visible.map((item) => <article className="lab-case-row" key={item.id}><div className="extension-row-icon violet"><FlaskConical size={17}/></div><div className="lab-case-main"><div><strong>{tr(item.patientName)} · {tr(item.restoration)}</strong><small>{tr(item.id)} · Tooth {tr(item.tooth)} · {tr(item.material)} · Shade {tr(item.shade)}</small><small>{tr(item.labName)} · Due {tr(formatClinicDate(item.dueDate))}</small>{item.notes && <p>{tr(item.notes)}</p>}</div></div><div className="lab-case-cost"><small>{tr('تكلفة المعمل')}</small><strong>{tr(money(item.cost))}</strong></div><select value={item.status} onChange={(e) => changeStatus(item, e.target.value as LabCase['status'])} disabled={role === 'reception' && item.status === 'Delivered'}>{(['Planned','Sent to lab','Trial ready','Adjustment','Delivered','Cancelled'] as const).map((s) => <option key={s}>{tr(s)}</option>)}</select></article>) : <div className="extension-empty"><FlaskConical size={23}/><strong>{tr('لا توجد حالات معمل بعد')}</strong><span>{tr('أنشئ طلب معمل عند إرسال التركيب خارج العيادة.')}</span></div>}</div></section>
  </section>;
}

export function InventorySterilizationPanel({ initialTab = 'Inventory', items, movements, cycles, role, onItemsChange, onMovementsChange, onCyclesChange }: {
  initialTab?: 'Inventory' | 'Sterilization';
  items: InventoryItem[]; movements: InventoryMovement[]; cycles: SterilizationCycle[]; role: WorkspaceRole;
  onItemsChange: (next: InventoryItem[]) => void; onMovementsChange: (next: InventoryMovement[]) => void; onCyclesChange: (next: SterilizationCycle[]) => void;
}) {
  const [tab, setTab] = useState<'Inventory' | 'Sterilization'>(initialTab);
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('Consumables');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('pcs');
  const [minimum, setMinimum] = useState('5');
  const [expiry, setExpiry] = useState('');
  const [lot, setLot] = useState('');
  const [supplier, setSupplier] = useState('');
  const [movementItem, setMovementItem] = useState('');
  const [movementType, setMovementType] = useState<InventoryMovement['type']>('Stock in');
  const [movementQty, setMovementQty] = useState('');
  const [movementReason, setMovementReason] = useState('');
  const [movementError, setMovementError] = useState('');
  const [autoclave, setAutoclave] = useState('Autoclave 1');
  const [cycleNumber, setCycleNumber] = useState('');
  const [operator, setOperator] = useState('Reception');
  const [loadDescription, setLoadDescription] = useState('');
  const [chemical, setChemical] = useState<SterilizationCycle['chemicalIndicator']>('Pending');
  const [biological, setBiological] = useState<SterilizationCycle['biologicalIndicator']>('Not required');
  const [cycleResult, setCycleResult] = useState<SterilizationCycle['result']>('Pending');
  const [cycleNotes, setCycleNotes] = useState('');
  const canManageStock = role === 'doctor';
  const lowStock = items.filter((item) => item.quantity <= item.minimumQuantity).length;
  const expiring = items.filter((item) => item.expiryDate && item.expiryDate <= addDaysToDateKey(dateKey(), 30) && item.expiryDate >= dateKey()).length;
  const expired = items.filter((item) => item.expiryDate && item.expiryDate < dateKey()).length;
  const addItem = (event: React.FormEvent) => { event.preventDefault(); const qty = Number(quantity); if (!itemName.trim() || !Number.isFinite(qty) || qty < 0) return; const item: InventoryItem = { id: `INV-${Date.now()}`, name: itemName.trim(), category, quantity: qty, unit, minimumQuantity: Math.max(0, Number(minimum) || 0), lotNumber: lot.trim(), expiryDate: expiry, supplier: supplier.trim(), updatedAt: new Date().toISOString() }; onItemsChange([item, ...items]); setMovementItem(item.id); setItemName(''); setQuantity(''); setLot(''); setSupplier(''); };
  const addMovement = (event: React.FormEvent) => { event.preventDefault(); const item = items.find((it) => it.id === movementItem); const qty = Number(movementQty); if (!item || !Number.isFinite(qty) || qty <= 0) return; if (movementType === 'Used' && item.expiryDate && item.expiryDate < dateKey()) { setMovementError('This batch is expired. Do not use it; record disposal or quarantine instead.'); return; } setMovementError(''); const delta = movementType === 'Stock in' ? qty : movementType === 'Adjustment' ? qty - item.quantity : -qty; const nextQty = item.quantity + delta; if (nextQty < 0) return; onItemsChange(items.map((it) => it.id === item.id ? { ...it, quantity: nextQty, updatedAt: new Date().toISOString() } : it)); onMovementsChange([{ id: `MOV-${Date.now()}`, itemId: item.id, type: movementType, quantity: qty, reason: movementReason.trim(), date: new Date().toISOString() }, ...movements]); setMovementQty(''); setMovementReason(''); };
  const addCycle = (event: React.FormEvent) => { event.preventDefault(); if (!cycleNumber.trim() || !loadDescription.trim() || !operator.trim()) return; const verifiedResult: SterilizationCycle['result'] = chemical === 'Failed' || biological === 'Failed' ? 'Failed' : chemical === 'Pending' || (biological !== 'Not required' && biological === 'Pending') ? 'Pending' : cycleResult; const record: SterilizationCycle = { id: `ST-${Date.now()}`, dateTime: new Date().toISOString(), autoclave, cycleNumber: cycleNumber.trim(), operator: operator.trim(), loadDescription: loadDescription.trim(), chemicalIndicator: chemical, biologicalIndicator: biological, result: verifiedResult, notes: cycleNotes.trim() }; onCyclesChange([record, ...cycles]); setCycleNumber(''); setLoadDescription(''); setCycleNotes(''); };
  return <section className="clinic-module extension-module inventory-module"><div className="module-hero extension-hero inventory-hero"><div><span className="eyebrow">{tr('مستلزمات العيادة ومكافحة العدوى')}</span><h2>{tr('اعرف ما هو متاح في المخزون وما تم تعقيمه.')}</h2><p>{tr('تابع الكميات والتشغيلات وتواريخ الانتهاء والاستخدام وسجلات جهاز التعقيم في سجل تشغيلي واحد.')}</p><div className="module-hero-tags"><span><PackageCheck size={13}/>        {tr('ضبط المخزون')}</span><span><ShieldCheck size={13}/>        {tr('سجل التعقيم')}</span><span><AlertTriangle size={13}/>        {tr('تنبيهات الانتهاء')}</span></div></div><div className="extension-hero-count"><strong>{tr(lowStock + expiring + expired)}</strong><small>{tr('تنبيهات المخزون / الانتهاء')}</small></div></div>
    <div className="extension-stat-row"><div><small>{tr('أصناف المخزون')}</small><strong>{tr(items.length)}</strong></div><div><small>{tr('مخزون منخفض')}</small><strong className={lowStock ? 'amount-warning' : ''}>{tr(lowStock)}</strong></div><div><small>{tr('قارب على الانتهاء / منتهي')}</small><strong className={expired ? 'amount-negative' : ''}>{tr(expiring + expired)}</strong></div><div><small>{tr('دورات التعقيم')}</small><strong>{tr(cycles.length)}</strong></div></div>
    <div className="extension-tabbar">{(['Inventory','Sterilization'] as const).map((value) => <button key={value} className={tab === value ? 'active' : ''} onClick={() => setTab(value)}>{value === 'Inventory' ? <Package size={15}/> : <ShieldCheck size={15}/>} {tr(value)}</button>)}</div>
    {tab === 'Inventory' ? <div className="extension-two-column"><section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('تسجيل صنف')}</span><h3>{tr('إضافة صنف مخزون')}</h3></div><Plus size={18}/></div>{canManageStock ? <form className="extension-form-grid" onSubmit={addItem}><label className="field-wide">{tr('اسم الصنف')}<input value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder={tr('راتنج حشو، جوانتي…')} required/></label><label>{tr('الفئة')}<select value={category} onChange={(e) => setCategory(e.target.value)}><option value={tr('مستهلكات')}>{tr('مستهلكات')}</option><option value={tr('مواد الحشو')}>{tr('مواد الحشو')}</option><option value={tr('علاج الجذور')}>{tr('علاج الجذور')}</option><option value={tr('مواد الطبع')}>{tr('مواد الطبع')}</option><option value={tr('أحادي الاستخدام')}>{tr('أحادي الاستخدام')}</option><option value={tr('تعقيم')}>{tr('تعقيم')}</option><option value={tr('أجهزة')}>{tr('أجهزة')}</option></select></label><label>{tr('الكمية')}<input type="number" min="0" step="0.01" value={quantity} onChange={(e) => setQuantity(e.target.value)} required/></label><label>{tr('الوحدة')}<input value={unit} onChange={(e) => setUnit(e.target.value)}/></label><label>{tr('حد إعادة الطلب')}<input type="number" min="0" value={minimum} onChange={(e) => setMinimum(e.target.value)}/></label><label>{tr('التشغيلة / الدفعة')}<input value={lot} onChange={(e) => setLot(e.target.value)}/></label><label>{tr('تاريخ الانتهاء')}<input type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)}/></label><label className="field-wide">{tr('المورد')}<input value={supplier} onChange={(e) => setSupplier(e.target.value)}/></label><button className="extension-primary-button" type="submit" disabled={!itemName.trim() || quantity === ''}><Plus size={14}/>        {tr('إضافة صنف للمخزون')}</button></form> : <div className="extension-note"><ShieldCheck size={16}/>        {tr('الاستقبال يستطيع تسجيل الاستخدام وحركات المخزون. الطبيب المالك يتحكم في تسجيل الأصناف وبيانات المورد وإعدادات إعادة الطلب.')}</div>}</section>
      <section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('سجل المخزون')}</span><h3>{tr('المخزون الحالي')}</h3></div><span className="extension-count">{tr(items.length)}        {tr('أصناف')}</span></div><div className="inventory-list">{items.length ? items.map((item) => <article className="inventory-item-row" key={item.id}><span className="extension-row-icon teal"><Package size={16}/></span><div><strong>{tr(item.name)}</strong><small>{tr(item.category)} · Lot {tr(item.lotNumber || '—')} · Expiry {tr(item.expiryDate ? formatClinicDate(item.expiryDate) : 'Not recorded')}</small></div><div className="inventory-quantity"><strong className={item.quantity <= item.minimumQuantity ? 'amount-warning' : ''}>{tr(item.quantity)} {tr(item.unit)}</strong><small>{tr('الحد الأدنى')} {tr(item.minimumQuantity)}</small></div><span className={`extension-status ${item.expiryDate && item.expiryDate < dateKey() ? 'failed' : item.quantity <= item.minimumQuantity ? 'pending' : 'passed'}`}>{tr(item.expiryDate && item.expiryDate < dateKey() ? 'Expired' : item.quantity <= item.minimumQuantity ? 'Low stock' : 'In stock')}</span></article>) : <div className="extension-empty"><Package size={22}/><strong>{tr('لا توجد أصناف في المخزون بعد')}</strong><span>{tr('أضف مواد ومستلزمات العيادة لبدء ضبط المخزون.')}</span></div>}</div><form className="inventory-movement-form" onSubmit={addMovement}><div className="extension-section-heading"><div><span className="extension-kicker">{tr('حركة مخزون')}</span><h3>{tr('تسجيل حركة مخزون')}</h3></div><ArrowDownToLine size={17}/></div><label>{tr('الصنف')}<select value={movementItem} onChange={(e) => setMovementItem(e.target.value)}>{items.map((item) => <option key={item.id} value={item.id}>{tr(item.name)} · {tr(item.quantity)} {tr(item.unit)}</option>)}</select></label><label>{tr('الحركة')}<select value={movementType} onChange={(e) => setMovementType(e.target.value as InventoryMovement['type'])}><option value={tr('وارد')}>{tr('وارد')}</option><option value={tr('مستخدم')}>{tr('مستخدم')}</option><option value={tr('تالف')}>{tr('تالف')}</option><option value={tr('تسوية')}>{tr('تسوية')}</option></select></label><label>{tr('الكمية')}<input type="number" min="0.01" step="0.01" value={movementQty} onChange={(e) => setMovementQty(e.target.value)}/></label><label>{tr('السبب')}<input value={movementReason} onChange={(e) => setMovementReason(e.target.value)} placeholder={tr('الزيارة / الشراء / الانتهاء')}/></label>{movementError && <p className="extension-error">{tr(movementError)}</p>}<button className="extension-primary-button" type="submit" disabled={!items.length || !movementItem || !movementQty}>{tr('حفظ حركة المخزون')}</button></form></section></div> : <div className="extension-two-column"><section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('سجل تعقيم')}</span><h3>{tr('تسجيل دورة جهاز التعقيم')}</h3><p>{tr('سجّل المشغل والحِمل وحالة المؤشر الكيميائي والمؤشر البيولوجي.')}</p></div><ShieldCheck size={19}/></div><form className="extension-form-grid" onSubmit={addCycle}><label>{tr('جهاز التعقيم')}<select value={autoclave} onChange={(e) => setAutoclave(e.target.value)}><option value={tr('جهاز التعقيم 1')}>{tr('جهاز التعقيم 1')}</option><option value={tr('جهاز التعقيم 2')}>{tr('جهاز التعقيم 2')}</option></select></label><label>{tr('رقم الدورة')}<input value={cycleNumber} onChange={(e) => setCycleNumber(e.target.value)} required/></label><label>{tr('المشغل')}<input value={operator} onChange={(e) => setOperator(e.target.value)} required/></label><label>{tr('وصف الحِمل')}<input value={loadDescription} onChange={(e) => setLoadDescription(e.target.value)} placeholder={tr('Instrument packs / trays')} required/></label><label>{tr('المؤشر الكيميائي')}<select value={chemical} onChange={(e) => setChemical(e.target.value as SterilizationCycle['chemicalIndicator'])}><option value={tr('معلق')}>{tr('معلق')}</option><option value={tr('ناجح')}>{tr('ناجح')}</option><option value={tr('فاشل')}>{tr('فاشل')}</option></select></label><label>{tr('المؤشر البيولوجي')}<select value={biological} onChange={(e) => setBiological(e.target.value as SterilizationCycle['biologicalIndicator'])}><option value={tr('غير مطلوب')}>{tr('غير مطلوب')}</option><option value={tr('معلق')}>{tr('معلق')}</option><option value={tr('ناجح')}>{tr('ناجح')}</option><option value={tr('فاشل')}>{tr('فاشل')}</option></select></label><label>{tr('النتيجة الإجمالية')}<select value={cycleResult} onChange={(e) => setCycleResult(e.target.value as SterilizationCycle['result'])}><option value={tr('معلق')}>{tr('معلق')}</option><option value={tr('ناجح')}>{tr('ناجح')}</option><option value={tr('فاشل')}>{tr('فاشل')}</option></select></label><label className="field-wide">{tr('ملاحظات')}<input value={cycleNotes} onChange={(e) => setCycleNotes(e.target.value)}/></label><button className="extension-primary-button" type="submit"><Plus size={14}/>        {tr('حفظ سجل التعقيم')}</button></form><p className="extension-note warning-note">{tr('أي مؤشر فاشل أو معلق يجب أن يوقف الاستخدام ويبدأ تحقيقًا. هذا السجل أداة توثيق فقط وليس بديلًا عن بروتوكول مكافحة العدوى المعتمد في العيادة.')}</p></section><section className="panel extension-panel"><div className="extension-section-heading"><div><span className="extension-kicker">{tr('سجل الدورات')}</span><h3>{tr('دورات التعقيم الأخيرة')}</h3></div><span className="extension-count">{tr(cycles.length)}</span></div><div className="sterilization-list">{cycles.length ? cycles.map((cycle) => <article className="sterilization-row" key={cycle.id}><span className={`extension-row-icon ${cycle.result === 'Passed' ? 'teal' : cycle.result === 'Failed' ? 'coral' : 'amber'}`}>{cycle.result === 'Passed' ? <CheckCircle2 size={16}/> : <AlertTriangle size={16}/>}</span><div><strong>{tr(cycle.autoclave)} · Cycle {tr(cycle.cycleNumber)}</strong><small>{tr(formatClinicDateTime(cycle.dateTime))} · Operator {tr(cycle.operator)}</small><small>{tr(cycle.loadDescription)} · Chemical {tr(cycle.chemicalIndicator)} · Biological {tr(cycle.biologicalIndicator)}</small>{cycle.notes && <small>{tr(cycle.notes)}</small>}</div><span className={`extension-status ${cycle.result.toLowerCase()}`}>{tr(cycle.result)}</span></article>) : <div className="extension-empty"><ShieldCheck size={23}/><strong>{tr('لا توجد دورات تعقيم مسجلة')}</strong><span>{tr('سجّل الدورات المعتمدة واحتفظ بالمؤشرات والسجلات الداعمة وفق سياسة العيادة.')}</span></div>}</div></section></div>}
  </section>;
}


export function ClinicInsightsPanel({ appointments, recallTasks, labCases, inventoryItems, cycles, onNavigate }: {
  appointments: AppointmentOption[];
  recallTasks: RecallTask[];
  labCases: LabCase[];
  inventoryItems: InventoryItem[];
  cycles: SterilizationCycle[];
  onNavigate: (label: string) => void;
}) {
  const today = dateKey();
  const activeAppointments = appointments.filter((item) => !['Cancelled', 'Rescheduled', 'Completed'].includes(item.status));
  const overdueRecall = recallTasks.filter((item) => !['Completed', 'Dismissed', 'Booked'].includes(item.status) && item.dueDate < today);
  const dueRecall = recallTasks.filter((item) => item.status === 'Due' && item.dueDate <= today);
  const overdueLab = labCases.filter((item) => !['Delivered', 'Cancelled'].includes(item.status) && item.dueDate < today);
  const lowStock = inventoryItems.filter((item) => item.quantity <= item.minimumQuantity);
  const expiredStock = inventoryItems.filter((item) => item.expiryDate && item.expiryDate < today);
  const failedCycles = cycles.filter((item) => item.result === 'Failed');
  const pendingCycles = cycles.filter((item) => item.result === 'Pending');
  const cards = [
    { id: 'recall', title: 'Overdue patient follow-ups', count: overdueRecall.length + dueRecall.length, detail: 'Patients who should be contacted or booked.', action: 'Patient Recall', critical: overdueRecall.length > 0 },
    { id: 'lab', title: 'Overdue laboratory cases', count: overdueLab.length, detail: 'Cases past their expected delivery date.', action: 'Lab Cases', critical: overdueLab.length > 0 },
    { id: 'stock', title: 'Low stock items', count: lowStock.length, detail: 'Materials at or below the reorder threshold.', action: 'Inventory & Sterilization', critical: lowStock.length > 0 },
    { id: 'expiry', title: 'Expired inventory', count: expiredStock.length, detail: 'Remove expired items from clinical use and record disposal.', action: 'Inventory & Sterilization', critical: expiredStock.length > 0 },
    { id: 'sterilization', title: 'Sterilization holds', count: failedCycles.length + pendingCycles.length, detail: 'Review failed or pending indicators before releasing instrument loads.', action: 'Inventory & Sterilization', critical: failedCycles.length > 0 },
    { id: 'appointments', title: 'Active appointments', count: activeAppointments.length, detail: 'Appointments requiring coordination.', action: 'Appointments', critical: false },
  ];
  const totalAlerts = cards.filter((item) => item.critical && item.count > 0).length;
  return <section className="clinic-module clinic-insights-module">
    <div className="module-hero extension-hero"><div><span className="eyebrow">{tr('نبض العيادة · رؤى تشغيلية')}</span><h2>{tr('اعرف ما يحتاج انتباه اليوم.')}</h2><p>{tr('إشارات تشغيلية مبنية على قواعد من جدول العيادة واستدعاء المرضى ومتابعة المعمل وسجل المخزون والتعقيم. هذه تنبيهات لسير العمل وليست قرارات طبية.')}</p><div className="module-hero-tags"><span><Sparkles size={13}/>        {tr('فحوص تشغيلية ذكية')}</span><span><ShieldCheck size={13}/>        {tr('نظرة الطبيب المالك')}</span><span><Activity size={13}/>        {tr('بيانات العيادة المباشرة')}</span></div></div><div className="extension-hero-count"><strong>{tr(totalAlerts)}</strong><small>{tr('تنبيهات ذات أولوية')}</small></div></div>
    <div className="clinic-insights-grid">{cards.map((item) => <article className={`clinic-insight-card ${item.critical && item.count ? 'critical' : ''}`} key={item.id}><div className="clinic-insight-top"><span className="extension-row-icon teal">{item.id === 'recall' ? <BellRing size={17}/> : item.id === 'lab' ? <FlaskConical size={17}/> : item.id === 'stock' || item.id === 'expiry' ? <Package size={17}/> : item.id === 'sterilization' ? <ShieldCheck size={17}/> : <CalendarDays size={17}/>}</span><strong>{tr(item.count)}</strong></div><h3>{tr(item.title)}</h3><p>{tr(item.detail)}</p><button className="extension-secondary-button" onClick={() => onNavigate(item.action)}>{tr('مراجعة')} <ArrowUpRight size={14}/></button></article>)}</div>
    <div className="extension-note"><Sparkles size={16}/><span>{tr('تُحسب الرؤى من السجلات المحفوظة على خادم العيادة.')}</span></div>
  </section>;
}
