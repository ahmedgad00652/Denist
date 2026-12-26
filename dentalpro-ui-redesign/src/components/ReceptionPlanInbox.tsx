import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, ClipboardList, ListChecks, WalletCards } from 'lucide-react';
import { type ReceptionPlan, errorMessage } from '../lib/clinic-data';
import { money } from '../lib/clinic-format';
import { useLanguage } from '../lib/i18n';
import './reception-plan-inbox.css';

type Method = 'Cash' | 'Instapay' | 'Card' | 'Bank transfer' | 'Other';
export default function ReceptionPlanInbox({ plans, focusedId, onOpenPatient, onCollect }: {
  plans: ReceptionPlan[]; focusedId?: string; onOpenPatient: (id: string) => void;
  onCollect: (id: string, amount: number, method: Method, itemId?: string) => Promise<void>;
}) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const [active, setActive] = useState('');
  const [activeItem, setActiveItem] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<Method>('Cash');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const focused = useRef<HTMLElement | null>(null);
  const pending = plans.filter((p) => p.paid < p.total);
  const hasFocusedPlan = pending.some((p) => p.id === focusedId);
  useEffect(() => { if (hasFocusedPlan) focused.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [focusedId, hasFocusedPlan]);
  async function collect(plan: ReceptionPlan) {
    const value = Number(amount);
    const item = plan.items.find((i) => i.id === activeItem);
    const itemPaid = item && plan.items.length === 1 ? Math.max(item.paid, plan.paid) : item?.paid ?? 0;
    if (!item || !Number.isFinite(value) || value <= 0 || value > Math.min(plan.total - plan.paid, item.price - itemPaid)) {
      setError(t('Enter an amount within the remaining balance.', 'أدخل مبلغًا لا يتجاوز المتبقي.')); return;
    }
    setBusy(true); setError(''); setMessage('');
    try { await onCollect(plan.id, value, method, activeItem); setActive(''); setMessage(`${t('Payment recorded', 'تم تسجيل الدفعة')} · ${plan.patient} · ${money(value)}`); }
    catch (err) { setError(errorMessage(err)); }
    finally { setBusy(false); }
  }
  return <section id="reception-plan-inbox" className="plan-inbox" dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-label={t('Plans from doctor', 'خطط الطبيب للاستقبال')}>
    <header><span className="plan-inbox-icon"><ClipboardList size={21}/></span><div><h2>{t('Plans from doctor', 'خطط الطبيب للاستقبال')}</h2>
      <p>{t('Review the selected treatment and collect the agreed payment.', 'راجع العلاج الذي اختاره الطبيب وسجّل الدفعة المطلوبة.')}</p></div><b>{pending.length}</b></header>
    {message && <p className="plan-inbox-success" role="status">{message}</p>}
    {pending.length ? <div className="plan-inbox-grid">{pending.map((plan) => <article key={plan.id} className={'plan-inbox-card' + (focusedId === plan.id ? ' focused' : '')}
      ref={focusedId === plan.id ? focused : undefined}>
      <div className="plan-inbox-name"><strong>{plan.patient}</strong><small>{plan.id}</small></div>
      <div className="plan-inbox-selected"><CheckCircle2 size={20}/><div><small>{t('Doctor’s selected treatment', 'العلاج الذي اختاره الطبيب')}</small>
        <strong>{plan.items[0]?.name ?? '—'}{plan.items[0]?.tooth && ` · ${t('Tooth', 'سن')} ${plan.items[0].tooth}`}</strong>
        {plan.items[0] && <span>{money(plan.items[0].price)}</span>}</div></div>
      {plan.notes.split('\n').some((line) => line.startsWith('Alternative: ')) && <div className="plan-inbox-alternatives">
        <strong><ListChecks size={16}/>{t('Other options proposed by doctor', 'البدائل التي اقترحها الطبيب')}</strong>
        {plan.notes.split('\n').filter((line) => line.startsWith('Alternative: ')).map((line, index) => {
          const [name, price] = line.slice(13).split(' — ');
          return <div key={index}><span>{name}</span>{price && <b dir="ltr">{price}</b>}</div>;
        })}
        <small>{t('Only the selected treatment is included in this invoice.', 'الفاتورة تشمل العلاج المختار فقط.')}</small></div>}
      <div className="plan-inbox-progress"><div><span>{t('Payment progress', 'نسبة السداد')}</span><b>{Math.round(plan.paid / plan.total * 100)}%</b></div>
        <progress max={plan.total} value={plan.paid} aria-label={t('Payment progress', 'نسبة السداد')}/></div>
      <div className="plan-inbox-items">{plan.items.map((item) => {
        const paid = plan.items.length === 1 ? Math.max(item.paid, plan.paid) : item.paid;
        const remaining = Math.max(0, Math.min(item.price - paid, plan.total - plan.paid));
        const collecting = active === plan.id && activeItem === item.id;
        return <div className="plan-inbox-item" key={item.id}><div><strong>{item.name}{item.tooth && ` · ${t('Tooth', 'سن')} ${item.tooth}`}</strong>
          <small>{t('Required', 'المطلوب')} {money(item.price)} · {t('Paid', 'المدفوع')} {money(paid)} · {t('Remaining', 'المتبقي')} {money(remaining)}</small>
          <small>{t('Paid', 'نسبة السداد')} {item.price > 0 ? Math.round(paid / item.price * 100) : 0}%</small></div>
          {remaining > 0 && !collecting && <button className="primary-button" disabled={busy} onClick={() => { setActive(plan.id); setActiveItem(item.id); setAmount(String(remaining)); setMethod('Cash'); setError(''); }}>
            <WalletCards size={15}/>{t('Collect payment', 'تحصيل دفعة')}</button>}
          {collecting && <form className="plan-inbox-form" onSubmit={(e) => { e.preventDefault(); void collect(plan); }}>
            <strong>{t('Payment for', 'دفعة مقابل')} {item.name} {item.tooth}</strong>
            <label>{t('Amount received', 'المبلغ المستلم')}<input autoFocus type="number" min="0.01" max={remaining} step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)}/></label>
            <label>{t('Payment method', 'طريقة الدفع')}<select value={method} onChange={(e) => setMethod(e.target.value as Method)}>
              {(['Cash','Instapay','Card','Bank transfer','Other'] as Method[]).map((m) => <option key={m} value={m}>{({ Cash: t('Cash','نقدي'), Instapay: 'InstaPay', Card: t('Card','بطاقة'), 'Bank transfer': t('Bank transfer','تحويل بنكي'), Other: t('Other','أخرى') })[m]}</option>)}
            </select></label>
            <small>{t('Balance after payment', 'المتبقي بعد الدفعة')} {money(Math.max(0, remaining - (Number(amount) || 0)))}</small>
            {error && <p role="alert">{error}</p>}
            <button className="primary-button" disabled={busy} type="submit">{busy ? t('Recording…', 'جاري التسجيل…') : t('Record payment', 'تسجيل الدفعة')}</button>
            <button className="secondary-button" type="button" disabled={busy} onClick={() => { setActive(''); setError(''); }}>{t('Cancel', 'إلغاء')}</button>
          </form>}
        </div>;
      })}</div>
      <div className="plan-inbox-money"><span>{t('Total', 'الإجمالي')} <b>{money(plan.total)}</b></span><span>{t('Minimum', 'الحد الأدنى')} <b>{money(plan.minimum)}</b></span>
        <span>{t('Paid', 'المدفوع')} <b>{money(plan.paid)}</b></span><span>{t('Remaining', 'المتبقي')} <b>{money(plan.total - plan.paid)}</b></span></div>
      <div className="plan-inbox-actions"><button className="secondary-button" onClick={() => onOpenPatient(plan.patientId)}>{t('Patient file', 'ملف المريض')} <ArrowUpRight size={15}/></button></div>
    </article>)}</div> : <p className="plan-inbox-empty">{t('No treatment plans awaiting payment.', 'لا توجد خطط تنتظر التحصيل حاليًا.')}</p>}
  </section>;
}
