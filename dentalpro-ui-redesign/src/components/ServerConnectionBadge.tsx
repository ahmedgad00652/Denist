import { useEffect, useState } from 'react';
import { CloudOff, Server, Wifi } from 'lucide-react';
import { getDentalProHealth, usesDeviceLocalApi } from '../lib/dentalpro-api';
import { tr, useLanguage } from '../lib/i18n';

type Status = 'checking' | 'connected' | 'disconnected';

export default function ServerConnectionBadge() {
  useLanguage();
  const [status, setStatus] = useState<Status>('checking');

  useEffect(() => {
    let alive = true;
    let timer: number | undefined;

    const check = async () => {
      try {
        const health = await getDentalProHealth();
        if (alive) setStatus(health.status === 'ok' && health.database === 'ok' ? 'connected' : 'disconnected');
      } catch {
        if (alive) setStatus('disconnected');
      }
    };

    void check();
    timer = window.setInterval(() => void check(), 10000);
    const onFocus = () => void check();
    window.addEventListener('focus', onFocus);
    return () => {
      alive = false;
      if (timer) window.clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const view = {
    checking: { label: 'جارٍ فحص الخادم', className: 'checking', icon: Server },
    connected: { label: usesDeviceLocalApi ? 'قاعدة بيانات الجهاز متصلة' : 'خادم الشبكة متصل', className: 'connected', icon: Wifi },
    disconnected: { label: 'الخادم غير متاح', className: 'disconnected', icon: CloudOff },
  }[status];
  const Icon = view.icon;
  const localUrl = 'http://127.0.0.1:8080';
  const showLocalLink = status === 'disconnected' && window.location.origin !== localUrl;
  const badge = <span className={`server-connection-badge ${view.className}`} title={status === 'disconnected' ? 'شغّل RUN_DENTALPRO.bat وافتح http://127.0.0.1:8080' : view.label}>
    <Icon size={13} /> <span>{tr(view.label)}</span>
  </span>;
  return showLocalLink ? <a href={localUrl} title={tr('Open device version')}>{badge}</a> : badge;
}
