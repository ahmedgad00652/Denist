import { forwardRef, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';

/**
 * DentalPro Design System — Form Components
 * Consistent form fields with visual feedback, error states, and accessibility.
 * Supports RTL layouts via [dir="rtl"] rules in index.css.
 */

/**
 * Base form field wrapper with label, helper text, and error message.
 */
export interface DpFieldProps {
  label?: string;
  helper?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export const DpField = forwardRef<HTMLDivElement, DpFieldProps>(({ label, helper, error, children, className }, ref) => {
  return (
    <div className={`dp-field ${className ?? ''}`} ref={ref as React.Ref<HTMLDivElement>}>
      {label && <label htmlFor="" className="dp-field-label">{label}</label>}
      {children}
      {helper && <p className="dp-field-helper">{helper}</p>}
      {error && (
        <p className="dp-field-error" role="alert">
          <span aria-hidden="true">⚠</span>
          <span className="sr-only">خطأ:</span> {error}
        </p>
      )}
    </div>
  );
});

DpField.displayName = 'DpField';

/**
 * Styled input with design system tokens and focus/error states.
 */
export interface DpInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix' | 'suffix'> {
  label?: string;
  helper?: string;
  error?: string;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}

export const DpInput = forwardRef<HTMLInputElement, DpInputProps>(({ label, helper, error, prefix, suffix, className, ...props }, ref) => {
  const hasError = !!error;
  return (
    <DpField label={label} helper={helper} error={error} className={className}>
      <div className="dp-input-wrapper" style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {prefix && <span className="dp-input-affix dp-input-prefix">{prefix}</span>}
        <input
          ref={ref}
          className={`dp-input ${hasError ? 'error' : ''} ${className ?? ''}`.trim()}
          {...props}
        />
        {suffix && <span className="dp-input-affix dp-input-suffix">{suffix}</span>}
      </div>
    </DpField>
  );
});

DpInput.displayName = 'DpInput';

/**
 * Styled textarea with design system tokens.
 */
export interface DpTextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'size'> {
  label?: string;
  helper?: string;
  error?: string;
}

export const DpTextarea = forwardRef<HTMLTextAreaElement, DpTextareaProps>(({ label, helper, error, className, ...props }, ref) => {
  const hasError = !!error;
  return (
    <DpField label={label} helper={helper} error={error} className={className}>
      <textarea
        ref={ref}
        className={`dp-input ${hasError ? 'error' : ''} ${className ?? ''}`.trim()}
        {...props}
      />
    </DpField>
  );
});

DpTextarea.displayName = 'DpTextarea';

/**
 * Styled select with design system tokens.
 */
export interface DpSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: string;
  helper?: string;
  error?: string;
  placeholder?: string;
}

export const DpSelect = forwardRef<HTMLSelectElement, DpSelectProps>(({ label, helper, error, placeholder, className, children, ...props }, ref) => {
  const hasError = !!error;
  return (
    <DpField label={label} helper={helper} error={error} className={className}>
      <select
        ref={ref}
        className={`dp-input ${hasError ? 'error' : ''} ${className ?? ''}`.trim()}
        {...props}
      >
        {placeholder && <option value="" disabled hidden>{placeholder}</option>}
        {children}
      </select>
    </DpField>
  );
});

DpSelect.displayName = 'DpSelect';

/**
 * Checkbox field with label.
 */
export interface DpCheckboxProps {
  label: string;
  helper?: string;
  error?: string;
  name?: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
}

export const DpCheckbox = forwardRef<HTMLInputElement, DpCheckboxProps>(({ label, helper, error, name, checked, onChange, className }, ref) => {
  const hasError = !!error;
  return (
    <DpField label={label} helper={helper} error={error} className={className}>
      <div className="dp-checkbox-wrapper" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          ref={ref}
          type="checkbox"
          name={name}
          checked={checked}
          onChange={(e) => onChange?.(e.target.checked)}
          className="dp-checkbox"
          style={{ width: 16, height: 16, accentColor: '#0f6b8a', cursor: 'pointer' }}
        />
        <label style={{ cursor: 'pointer', fontSize: 14, color: '#475569', userSelect: 'none', margin: 0 }}>
          {label}
        </label>
      </div>
    </DpField>
  );
});

DpCheckbox.displayName = 'DpCheckbox';

/**
 * Radio group with options.
 */
export interface DpRadioOption {
  value: string;
  label: string;
}

export interface DpRadioGroupProps {
  label: string;
  name: string;
  options: DpRadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  helper?: string;
  error?: string;
  className?: string;
}

export const DpRadioGroup = forwardRef<HTMLDivElement, DpRadioGroupProps>(({ label, name, options, value, onChange, helper, error, className }, ref) => {
  const hasError = !!error;
  return (
    <DpField label={label} helper={helper} error={error} className={className}>
      <div className="dp-radio-group" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {options.map((option) => (
          <div key={option.value} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange?.(option.value)}
              className="dp-radio"
              style={{ width: 16, height: 16, accentColor: '#0f6b8a', cursor: 'pointer' }}
            />
            <label style={{ cursor: 'pointer', fontSize: 14, color: '#475569', userSelect: 'none', margin: 0 }}>
              {option.label}
            </label>
          </div>
        ))}
      </div>
    </DpField>
  );
});

DpRadioGroup.displayName = 'DpRadioGroup';

/**
 * Button variants using design system tokens.
 */
export interface DpButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export const DpButton = forwardRef<HTMLButtonElement, DpButtonProps>(({ variant = 'primary', size = 'md', loading, children, className, disabled, ...props }, ref) => {
  const base = 'dp-btn';
  const variantClass = `dp-btn-${variant}`;
  const sizeClasses: Record<string, string> = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };
  return (
    <button
      ref={ref}
      className={`${base} ${variantClass} ${sizeClasses[size]} ${className ?? ''}`.trim()}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="dp-loading-spinner" style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderRadius: '50%', borderTopColor: 'white', animation: 'dp-spin 0.8s linear infinite' }}></span>}
      {children}
    </button>
  );
});

DpButton.displayName = 'DpButton';

/**
 * Badge for status indicators.
 */
export interface DpBadgeProps {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  children: React.ReactNode;
  className?: string;
}

export const DpBadge = ({ variant = 'neutral', children, className }: DpBadgeProps) => {
  return (
    <span className={`dp-badge dp-badge-${variant} ${className ?? ''}`}>
      {children}
    </span>
  );
};

/**
 * Status dot indicator.
 */
export interface DpDotProps {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  className?: string;
}

export const DpDot = ({ variant = 'neutral', className }: DpDotProps) => {
  return (
    <span className={`dp-dot dp-dot-${variant} ${className ?? ''}`} aria-hidden="true" />
  );
};

/**
 * Empty state component.
 */
export interface DpEmptyProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const DpEmpty = ({ icon, title, description, action, className }: DpEmptyProps) => {
  return (
    <div className={`dp-empty ${className ?? ''}`}>
      {icon && <div className="dp-empty-icon">{icon}</div>}
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action && action}
    </div>
  );
};

/**
 * Loading skeleton variants.
 */
export interface DpSkeletonProps {
  variant?: 'text' | 'avatar' | 'button' | 'card';
  width?: string | number;
  height?: string | number;
  className?: string;
}

export const DpSkeleton = ({ variant = 'text', width, height, className }: DpSkeletonProps) => {
  const style: React.CSSProperties = {};
  if (width) style.width = typeof width === 'number' ? `${width}px` : width;
  if (height) style.height = typeof height === 'number' ? `${height}px` : height;

  let classNames = 'dp-skeleton';
  if (variant === 'avatar') classNames += ' dp-skeleton-avatar';
  else if (variant === 'button') classNames += ' dp-skeleton-button';
  else if (variant === 'text') classNames += ' dp-skeleton-text';
  if (className) classNames += ` ${className}`;

  return <div className={classNames} style={style} aria-hidden="true" />;
};
