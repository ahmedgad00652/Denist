import { useEffect, useRef, useState } from 'react';
import { Bell, CalendarDays, CheckCheck, ClipboardList, Phone, Stethoscope, WalletCards, X } from 'lucide-react';
import { useLanguage } from '../lib/i18n';
import './clinic-notifications.css';

export type ClinicNotice = {
  id: string; title: string; detail: string; kind: 'arrival' | 'booking' | 'payment' | 'contact' | 'record'; onOpen: () => void;
};

export default function ClinicNotifications({ items, accountKey }: { items: ClinicNotice[]; accountKey: string }) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => lang === 'ar' ? ar : en;
  const storageKey = `dentalpro.notifications.read.${accountKey}`;
  const [read, setRead] = useState<string[]>(() => {
    try { const value = JSON.parse(localStorage.getItem(storageKey) ?? '[]'); return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []; }
    catch { return []; }
  });
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const unread = items.filter((item) => !read.includes(item.id)).length;
  const icons = { arrival: Stethoscope, booking: CalendarDays, payment: WalletCards, contact: Phone, record: ClipboardList };
  function mark(ids: string[]) {
    setRead((previous) => {
      const next = [...new Set([...previous, ...ids])].slice(-2000);
      try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* storage may be disabled */ }
      return next;
    });
  }
  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', escape); };
  }, [open]);
  return <div className="clinic-notifications" ref={root} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
    <button ref={trigger} className="icon-button notification-button" aria-label={t('Notifications', 'الإشعارات')}
      aria-expanded={open} aria-controls="clinic-notification-panel" onClick={() => setOpen(!open)}>
      <Bell size={19}/>{unread > 0 && <span className="notice-count">{unread > 99 ? '99+' : unread}</span>}
    </button>
    {open && <section id="clinic-notification-panel" className="clinic-notification-panel" aria-label={t('Clinic notifications', 'إشعارات العيادة')}>
      <header><div><strong>{t('Notifications', 'الإشعارات')}</strong><small>{unread} {t('unread', 'غير مقروءة')}</small></div>
        <button ref={closeButton} className="notice-icon" aria-label={t('Close notifications', 'إغلاق الإشعارات')} onClick={() => { setOpen(false); trigger.current?.focus(); }}><X size={18}/></button></header>
      <button className="notice-mark-all" disabled={!unread} onClick={() => mark(items.map((item) => item.id))}><CheckCheck size={16}/>{t('Mark all as read', 'تحديد الكل كمقروء')}</button>
      <div className="notice-list">{items.length ? items.map((item) => {
        const Icon = icons[item.kind];
        return <button className={'notice-item' + (read.includes(item.id) ? '' : ' unread')} key={item.id}
          onClick={() => { mark([item.id]); setOpen(false); item.onOpen(); }}>
          <span className="notice-item-icon"><Icon size={17}/></span><span><strong>{item.title}</strong><small>{item.detail}</small></span>
        </button>;
      }) : <p className="notice-empty">{t('No items need attention right now.', 'لا توجد إشعارات تحتاج متابعة حاليًا.')}</p>}</div>
    </section>}
  </div>;
}
