import { useState, type SetStateAction } from 'react';
import { CheckCircle2, ClipboardList, Plus, Users } from 'lucide-react';
import { tr, useLanguage } from '../lib/i18n';
import { money } from '../lib/clinic-format';
import type { Appointment, ConsultationCharge, Patient, ReceptionPlan, TreatmentOption } from '../lib/clinic-data';
import type { DrawerPreview } from '../lib/dentalpro-api';
import { emptyTreatmentOptions, type TreatmentOptionsDraft } from '../lib/workspace-state';

type Option = TreatmentOption;
type Method = 'Cash' | 'Card' | 'Instapay' | 'Bank transfer' | 'Other';

export function DailyDrawer({ drawer, onWithdraw }: {
  drawer: DrawerPreview; onWithdraw: (amount: number, method: 'cash' | 'instapay', notes: string) => Promise<void>;
}) {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<'cash' | 'instapay'>('cash');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const cash = Number(drawer.cash_collected_net);
  const instapay = Number(drawer.instapay_total);
  const other = Number(drawer.card_total) + Number(drawer.other_total);
  const withdrawn = drawer.withdrawals.reduce((sum, row) => sum + Number(row.amount), 0);
  const remaining = cash - Number(drawer.authorized_cash_expenses) - Number(drawer.owner_cash_withdrawals);
  const submit = async () => {
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) { setError(tr('Enter a positive withdrawal amount.')); return; }
    setBusy(true); setError('');
    try { await onWithdraw(Number(amount), method, notes); setAmount(''); setNotes(''); }
    catch (err) { setError(err instanceof Error ? err.message : tr('Could not complete the request.')); }
    finally { setBusy(false); }
  };
  return <section className="flow-card daily-drawer">
    <div className="flow-title"><ClipboardList size={21}/><div><h2>{tr('Today’s drawer')}</h2><p>{tr('Collections, transfers and doctor withdrawals for today.')}</p></div></div>
    <div className="drawer-metrics">
      {[[tr('Collected today'), cash + instapay + other], [tr('Cash'), cash], ['Instapay', instapay], [tr('Card and other'), other], [tr('Doctor withdrawals'), withdrawn], [tr('Cash remaining today'), remaining]].map(([label, value]) =>
        <article key={String(label)}><small>{label}</small><strong>{money(Number(value))}</strong></article>)}
    </div>
    {!drawer.already_closed && <div className="flow-actions">
      <label>{tr('Withdrawal amount')}<input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)}/></label>
      <label>{tr('Payment method')}<select value={method} onChange={(e) => setMethod(e.target.value as 'cash' | 'instapay')}><option value="cash">{tr('Cash')}</option><option value="instapay">Instapay</option></select></label>
      <label>{tr('Notes')}<input value={notes} onChange={(e) => setNotes(e.target.value)}/></label>
      <button className="primary-button" disabled={busy} onClick={() => void submit()}>{tr('Record doctor withdrawal')}</button>
    </div>}
    {drawer.withdrawals.map((row) => <div className="drawer-withdrawal" key={row.id}><span>{tr('Doctor withdrawal')} · {row.method === 'cash' ? tr('Cash') : 'Instapay'} {row.notes && `· ${row.notes}`}</span><strong>{money(Number(row.amount))}</strong></div>)}
    {error && <p className="flow-error" role="alert">{error}</p>}
  </section>;
}

export function TreatmentOptionsEditor({ appointmentId, onSend, draft, onDraftChange }: {
  appointmentId: string;
  onSend: (id: string, options: Option[], selected: number, minimum: number, additional?: Option[]) => Promise<void>;
  draft?: TreatmentOptionsDraft | null;
  onDraftChange?: (draft: TreatmentOptionsDraft | null) => void;
}) {
  const lang = useLanguage();
  const [localDraft, setLocalDraft] = useState(emptyTreatmentOptions);
  const current = draft ?? localDraft;
  const { options, additional, selected, minimum } = current;
  function setField<K extends keyof TreatmentOptionsDraft>(key: K, value: SetStateAction<TreatmentOptionsDraft[K]>) {
    const next = { ...current, [key]: typeof value === 'function' ? (value as (previous: TreatmentOptionsDraft[K]) => TreatmentOptionsDraft[K])(current[key]) : value };
    setLocalDraft(next);
    onDraftChange?.(next);
  }
  const setOptions = (value: SetStateAction<TreatmentOptionsDraft['options']>) => setField('options', value);
  const setAdditional = (value: SetStateAction<TreatmentOptionsDraft['additional']>) => setField('additional', value);
  const setSelected = (value: SetStateAction<number>) => setField('selected', value);
  const setMinimum = (value: SetStateAction<string>) => setField('minimum', value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const update = (index: number, field: 'name' | 'price' | 'tooth', value: string) => setOptions((rows) => rows.map((row, i) => i === index ? { ...row, [field]: value } : row));
  const extras = additional.map((row) => ({ name: row.name.trim(), price: Number(row.price), tooth: row.tooth.trim() }));
  const total = Number(options[selected]?.price || 0) + extras.reduce((sum, item) => sum + (item.price || 0), 0);
  const submit = async () => {
    const parsed = options.map((row) => ({ name: row.name.trim(), price: Number(row.price), tooth: row.tooth.trim() }));
    const deposit = Number(minimum || 0);
    if ([...parsed, ...extras].some((row) => !row.name || !Number.isFinite(row.price) || row.price <= 0) || !Number.isFinite(deposit) || deposit < 0 || deposit > total) {
      setError(tr('Enter treatment names, prices and a valid minimum payment.')); return;
    }
    setBusy(true); setError('');
    try { await onSend(appointmentId, parsed, selected, deposit, extras); setLocalDraft(emptyTreatmentOptions()); onDraftChange?.(null); }
    catch (err) { setError(err instanceof Error ? err.message : tr('Could not send treatment plan.')); }
    finally { setBusy(false); }
  };
  return <section className="flow-card" aria-label={tr('Treatment options')}>
    <div className="flow-title"><ClipboardList size={19}/><div><h3>{tr('Treatment options')}</h3><p>{tr('Enter alternatives and select the treatment to send to reception.')}</p></div></div>
    {options.map((row, index) => <div className={'flow-option' + (selected === index ? ' flow-option-selected' : '')} key={index}>
      <label className="flow-option-choice"><input type="radio" name="selected-treatment" checked={selected === index} onChange={() => setSelected(index)}
        aria-label={`${tr('Select treatment')} ${index + 1}`}/>{selected === index ? (lang === 'ar' ? 'المختار للإرسال' : 'Selected to send') : (lang === 'ar' ? 'اختيار هذا البديل' : 'Select this option')}</label>
      <label>{tr('Treatment name')}<input value={row.name} onChange={(e) => update(index, 'name', e.target.value)} placeholder={tr('e.g. Filling or extraction')}/></label>
      <label>{tr('Price in EGP')}<input type="number" min="0.01" step="0.01" value={row.price} onChange={(e) => update(index, 'price', e.target.value)}/></label>
      <label>{lang === 'ar' ? 'رقم السن' : 'Tooth number'}<input value={row.tooth} onChange={(e) => update(index, 'tooth', e.target.value)} placeholder="11"/></label>
      {options.length > 1 && <button type="button" onClick={() => {
        const next = { ...current, options: options.filter((_, i) => i !== index), selected: selected === index ? 0 : selected > index ? selected - 1 : selected };
        setLocalDraft(next); onDraftChange?.(next);
      }}>{tr('Remove')}</button>}
    </div>)}
    {additional.map((row, index) => <div className="flow-option" key={index}>
      {(['name', 'price', 'tooth'] as const).map((field) => <label key={field}>{field === 'name' ? tr('Treatment name') : field === 'price' ? tr('Price in EGP') : lang === 'ar' ? 'رقم السن' : 'Tooth number'}
        <input type={field === 'price' ? 'number' : 'text'} min={field === 'price' ? '0.01' : undefined} step={field === 'price' ? '0.01' : undefined} value={row[field]}
          onChange={(e) => setAdditional((rows) => rows.map((item, i) => i === index ? { ...item, [field]: e.target.value } : item))}/></label>)}
      <button type="button" onClick={() => setAdditional((rows) => rows.filter((_, i) => i !== index))}>{tr('Remove')}</button>
    </div>)}
    <p className="flow-selected-summary" role="status">{lang === 'ar' ? 'اختيار الطبيب' : 'Doctor’s selection'} · {options[selected]?.name || tr('Treatment name')} · {money(Number(options[selected]?.price) || 0)} · {lang === 'ar' ? 'إجمالي الفاتورة' : 'Invoice total'} {money(total)}</p>
    <label className="flow-deposit">{tr('Minimum payment in EGP')}<input type="number" min="0" step="0.01" value={minimum} onChange={(e) => setMinimum(e.target.value)} placeholder="0.00"/></label>
    {error && <p role="alert" className="flow-error">{error}</p>}
    <div className="flow-actions"><button className="secondary-button" type="button" onClick={() => setOptions([...options, { name: '', price: '', tooth: '' }])}><Plus size={15}/>{tr('Add alternative')}</button>
      <button className="secondary-button" type="button" onClick={() => setAdditional((rows) => [...rows, { name: '', price: '', tooth: '' }])}><Plus size={15}/>{lang === 'ar' ? 'إضافة إجراء للفاتورة' : 'Add billable procedure'}</button>
      <button className="primary-button" type="button" disabled={busy} onClick={() => void submit()}><CheckCircle2 size={15}/>{tr('Send to reception')}</button></div>
  </section>;
}

export function ReceptionFlow({ patients, appointments, plans, charges, onCheckIn, onRegister, onOpenPlan, onCollectCharge }: {
  patients: Patient[]; appointments: Appointment[]; plans: ReceptionPlan[]; charges: ConsultationCharge[];
  onCheckIn: (id: string) => Promise<void>; onRegister: () => void;
  onOpenPlan: (id: string) => void;
  onCollectCharge: (charge: ConsultationCharge, amount: number, method: Method) => Promise<void>;
}) {
  const [patient, setPatient] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<Method>('Cash');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const queue = appointments.filter((a) => ['Checked in', 'Waiting', 'In consultation', 'Plan sent', 'Payment pending', 'In treatment'].includes(a.status))
    .sort((a, b) => (a.queueNumber ?? 999999) - (b.queueNumber ?? 999999));
  const perform = async (action: () => Promise<void>) => {
    setBusy(true); setError('');
    try { await action(); } catch (err) { setError(err instanceof Error ? err.message : tr('Could not complete the request.')); }
    finally { setBusy(false); }
  };
  const paymentForm = (action: () => Promise<void>) => <div className="flow-actions">
    <label>{tr('Amount')}<input type="number" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)}/></label>
    <label>{tr('Payment method')}<select value={method} onChange={(e) => setMethod(e.target.value as Method)}>{(['Cash', 'Instapay', 'Card', 'Bank transfer', 'Other'] as Method[]).map((m) => <option key={m} value={m}>{tr(m)}</option>)}</select></label>
    <button className="primary-button" disabled={busy} onClick={() => void perform(async () => { await action(); setSelectedPlan(''); setAmount(''); })}>{tr('Record payment')}</button>
    <button className="secondary-button" onClick={() => setSelectedPlan('')}>{tr('Cancel')}</button>
  </div>;
  return <section className="flow-card reception-flow">
    <div className="flow-title"><Users size={21}/><div><h2>{tr('Today’s reception queue')}</h2><p>{tr('Daily numbers follow arrival order. Changes appear as the team works.')}</p></div></div>
    <div className="flow-actions"><label className="flow-patient">{tr('Existing patient')}<select value={patient} onChange={(e) => setPatient(e.target.value)}><option value="">{tr('Select patient')}</option>{patients.map((p) => <option key={p.id} value={p.id}>{p.name} · {p.phone}</option>)}</select></label>
      <button className="primary-button" disabled={!patient || busy} onClick={() => void perform(async () => { await onCheckIn(patient); setPatient(''); })}>{tr('Check in')}</button>
      <button className="secondary-button" onClick={onRegister}><Plus size={15}/>{tr('Register patient')}</button></div>
    <div className="flow-queue">{queue.length ? queue.map((a) => {
      const charge = charges.find((c) => c.appointmentId === a.id);
      return <article key={a.id}><strong className="flow-number">{a.queueNumber ? `#${a.queueNumber}` : '—'}</strong>
        <div><b>{a.patient}</b><small>{a.id} · {tr(a.status)}</small>
          {charge && <><small>{tr('Consultation fee')}: {money(charge.total)} · {tr('Paid')}: {money(charge.paid)}</small>
            {selectedPlan === `charge:${charge.id}` ? paymentForm(() => onCollectCharge(charge, Number(amount), method))
              : charge.paid < charge.total && <button className="secondary-button" disabled={busy} onClick={() => { setSelectedPlan(`charge:${charge.id}`); setAmount(''); }}>{tr('Collect payment')}</button>}</>}
        </div></article>;
    }) : <p>{tr('No patients checked in today.')}</p>}</div>
    <h3>{tr('Plans from doctor')}</h3>
    {plans.length ? plans.map((plan) => <article className="flow-plan" key={plan.id}>
      <div><strong>{plan.patient}</strong><small>{plan.items.map((item) => `${item.name} · ${money(item.price)}`).join(' / ')}</small></div>
      <div className="flow-plan-amounts"><span>{tr('Total')}: {money(plan.total)}</span><span>{tr('Minimum payment')}: {money(plan.minimum)}</span><span>{tr('Paid')}: {money(plan.paid)}</span></div>
      {plan.notes && <small className="flow-notes">{plan.notes.split('\n').map((line, index) =>
        <span key={index}>{line.startsWith('Selected: ') ? tr('Selected') + ': ' + line.slice(10)
          : line.startsWith('Alternative: ') ? tr('Alternative') + ': ' + line.slice(13) : line}</span>)}</small>}
      <button className="secondary-button" disabled={plan.paid >= plan.total} onClick={() => onOpenPlan(plan.id)}>{tr('Collect payment')}</button>
    </article>) : <p>{tr('No treatment plans from the doctor yet.')}</p>}
    {error && <p role="alert" className="flow-error">{error}</p>}
  </section>;
}
