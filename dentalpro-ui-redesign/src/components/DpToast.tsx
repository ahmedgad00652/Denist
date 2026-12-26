import { useCallback, useState, useRef, useEffect } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info } from 'lucide-react';

/**
 * DentalPro Design System — Toast Notification System
 * Consistent, accessible toast notifications with auto-dismiss and manual close.
 * Supports RTL layouts via [dir="rtl"] rules in index.css.
 */

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
  duration?: number; // milliseconds, 0 = no auto-dismiss
}

const VARIANT_ICONS: Record<ToastVariant, React.ElementType> = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const VARIANT_LABELS: Record<ToastVariant, string> = {
  success: 'تم بنجاح',
  error: 'خطأ',
  warning: 'تحذير',
  info: 'إشعار',
};

const DEFAULT_DURATION = 5000;

let toastId = 0;
const generateId = () => `toast-${++toastId}`;

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((variant: ToastVariant, title: string, message?: string, duration?: number) => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, variant, title, message, duration }]);
    return id;
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback((title: string, message?: string, duration?: number) =>
    show('success', title, message, duration), [show]);
  const error = useCallback((title: string, message?: string, duration?: number) =>
    show('error', title, message, duration), [show]);
  const warning = useCallback((title: string, message?: string, duration?: number) =>
    show('warning', title, message, duration), [show]);
  const info = useCallback((title: string, message?: string, duration?: number) =>
    show('info', title, message, duration), [show]);

  return { toasts, show, dismiss, success, error, warning, info };
}

export function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const Icon = VARIANT_ICONS[toast.variant];
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (toast.duration && toast.duration > 0) {
      timerRef.current = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    }
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [toast.id, toast.duration, onDismiss]);

  return (
    <div className={`dp-toast dp-toast-${toast.variant}`} role="alert" aria-label={VARIANT_LABELS[toast.variant]}>
      <Icon size={16} strokeWidth={2} />
      <div className="dp-toast-content">
        <div className="dp-toast-title">{toast.title}</div>
        {toast.message && <div className="dp-toast-message">{toast.message}</div>}
      </div>
      <button
        type="button"
        className="dp-toast-close"
        onClick={() => onDismiss(toast.id)}
        aria-label={toast.variant === 'success' ? 'إغلاق الإشعار الناجح' : toast.variant === 'error' ? 'إغلاق إشعار الخطأ' : toast.variant === 'warning' ? 'إغلاق التحذير' : 'إغلاق الإشعار'}
      >
        <span aria-hidden="true">×</span>
        <span className="sr-only">إغلاق</span>
      </button>
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="dp-toast-container" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
      ))}
    </div>
  );
}

// Provide a hook-based container that can be used inside App.tsx
export function useToastProvider() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((variant: ToastVariant, title: string, message?: string, duration?: number) => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, variant, title, message, duration }]);
    return id;
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const success = useCallback((title: string, message?: string, duration?: number) =>
    show('success', title, message, duration), [show]);
  const error = useCallback((title: string, message?: string, duration?: number) =>
    show('error', title, message, duration), [show]);
  const warning = useCallback((title: string, message?: string, duration?: number) =>
    show('warning', title, message, duration), [show]);
  const info = useCallback((title: string, message?: string, duration?: number) =>
    show('info', title, message, duration), [show]);

  const renderToast = (toast: Toast) => {
    const Icon = VARIANT_ICONS[toast.variant];
    return (
      <div key={toast.id} className={`dp-toast dp-toast-${toast.variant}`} role="alert" aria-label={VARIANT_LABELS[toast.variant]}>
        <Icon size={16} strokeWidth={2} />
        <div className="dp-toast-content">
          <div className="dp-toast-title">{toast.title}</div>
          {toast.message && <div className="dp-toast-message">{toast.message}</div>}
        </div>
        <button
          type="button"
          className="dp-toast-close"
          onClick={() => dismiss(toast.id)}
          aria-label="إغلاق الإشعار"
        >
          <span aria-hidden="true">×</span>
          <span className="sr-only">إغلاق</span>
        </button>
      </div>
    );
  };

  return {
    toasts,
    show,
    dismiss,
    success,
    error,
    warning,
    info,
    renderToast,
  };
}
