import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Activity, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Smile, Stethoscope, UserRound, Users } from 'lucide-react';
import type { WorkspaceRole } from './lib/clinic-permissions';
import { toggleLanguage, tr, useLanguage } from './lib/i18n';
import { getSetupStatus, isApiError, login, setupOwner } from './lib/dentalpro-api';

const loginSchema = z.object({
  identifier: z.string().trim().email('أدخل بريدًا إلكترونيًا صحيحًا.'),
  password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل.'),
  remember: z.boolean(),
});
type LoginValues = z.infer<typeof loginSchema>;

const setupSchema = z.object({
  clinicName: z.string().trim().min(2, 'أدخل اسم العيادة.').max(160),
  doctorName: z.string().trim().max(160),
  ownerName: z.string().trim().min(2, 'أدخل اسم الطبيب.').max(120),
  email: z.string().trim().email('أدخل بريدًا إلكترونيًا صحيحًا.'),
  password: z.string().min(12, 'استخدم 12 حرفًا على الأقل.'),
  consultationFee: z.string().trim().regex(/^\d+(\.\d{1,2})?$/, 'استخدم رقمًا مثل 150 أو 150.00.'),
});
type SetupValues = z.infer<typeof setupSchema>;

export type LoginResult = { role: WorkspaceRole; identifier: string; remember: boolean };

export default function LoginPage({ onLogin, clinicName }: {
  onLogin: (result: LoginResult) => void;
  clinicName: string;
  doctorName: string;
}) {
  const language = useLanguage();
  const [phase, setPhase] = useState<'loading' | 'login' | 'setup' | 'offline'>('loading');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [serverClinicName, setServerClinicName] = useState(clinicName);

  useEffect(() => {
    let cancelled = false;
    getSetupStatus()
      .then((status) => {
        if (cancelled) return;
        if (status.clinic_name) setServerClinicName(status.clinic_name);
        setPhase(status.needs_setup ? 'setup' : 'login');
      })
      .catch(() => { if (!cancelled) setPhase('offline'); });
    return () => { cancelled = true; };
  }, []);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '', remember: true },
    mode: 'onTouched',
  });
  const setupForm = useForm<SetupValues>({
    resolver: zodResolver(setupSchema),
    defaultValues: { clinicName: '', doctorName: '', ownerName: '', email: '', password: '', consultationFee: '150.00' },
    mode: 'onTouched',
  });

  const submitLogin = async (values: LoginValues) => {
    setAuthError('');
    try {
      const result = await login(values.identifier, values.password);
      onLogin({
        role: result.user.role === 'doctor_owner' ? 'doctor' : 'reception',
        identifier: result.user.email,
        remember: values.remember,
      });
    } catch (error) {
      setAuthError(isApiError(error) ? error.message : 'تعذر تسجيل الدخول.');
    }
  };

  const submitSetup = async (values: SetupValues) => {
    setAuthError('');
    try {
      const result = await setupOwner({
        name: values.ownerName,
        email: values.email,
        password: values.password,
        clinic_name: values.clinicName,
        doctor_name: values.doctorName.trim() || values.ownerName,
        consultation_fee: values.consultationFee,
      });
      onLogin({ role: result.user.role === 'doctor_owner' ? 'doctor' : 'reception', identifier: result.user.email, remember: true });
    } catch (error) {
      setAuthError(isApiError(error) ? error.message : 'تعذر إنشاء الحساب.');
    }
  };

  return (
    <main className="login-shell">
      <div className="login-background-grid" aria-hidden="true" />
      <motion.section className="login-brand-panel" initial={{ opacity: 0, x: -22 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.55, ease: 'easeOut' }}>
        <div className="login-brand-lockup"><span className="login-brand-icon"><Smile size={25} /></span><span>Dental<strong>Pro</strong></span></div>
        <div className="login-brand-copy">
          <span className="login-overline"><i />  {tr('مساحة عمل لعيادة واحدة')}</span>
          <h1>{tr('رعاية أفضل.')}<br /><em>{tr('سير عمل واضح')}</em>  {tr('واحد.')}</h1>
          <p>{tr('رحلات المرضى والملاحظات الطبية والمواعيد وعمليات العيادة في مساحة عمل واحدة مترابطة.')}</p>
        </div>
        <div className="login-feature-stack">
          <div><span><Stethoscope size={17} /></span><div><strong>{tr('رعاية بقيادة الطبيب')}</strong><small>{tr('طبيب واحد · صاحب العيادة')}</small></div></div>
          <div><span><Users size={17} /></span><div><strong>{tr('الاستقبال على نفس الموجة')}</strong><small>{tr('المواعيد والوصول والمتابعة')}</small></div></div>
          <div><span><Activity size={17} /></span><div><strong>{tr('كل زيارة محفوظة')}</strong><small>{tr('سجل متصل لكل مريض')}</small></div></div>
        </div>
        <div className="login-panel-foot"><ShieldCheck size={14} />  {tr('مصمم لعيادة أسنان واحدة')}</div>
        <div className="login-glow login-glow-one" /><div className="login-glow login-glow-two" />
      </motion.section>

      <motion.section className="login-form-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.12, ease: 'easeOut' }}>
        <div className="login-form-top"><button type="button" className="lang-switch" onClick={toggleLanguage}>{language === 'ar' ? 'English' : 'العربية'}</button><span className="login-mobile-brand"><span className="login-brand-icon"><Smile size={21} /></span> Dental<strong>Pro</strong></span><span className="login-secure-tag"><LockKeyhole size={13} />  {tr('خادم العيادة')}</span></div>

        {phase === 'loading' && (
          <div className="login-form-heading"><span className="login-overline light">{tr('جارٍ الاتصال')}</span><h2>{tr('جارٍ التحقق من خادم العيادة')}</h2><p>{tr('انتظر لحظة حتى يستجيب الخادم المحلي.')}</p></div>
        )}

        {phase === 'offline' && (
          <>
            <div className="login-form-heading"><span className="login-overline light">{tr('الخادم غير متصل')}</span><h2>{tr('لا يمكن الوصول إلى خادم العيادة')}</h2><p>{tr('شغّل خادم العيادة على الحاسوب الرئيسي، وتأكد من كابل الشبكة أو الواي فاي، ثم حاول مرة أخرى.')}</p></div>
            <div className="login-auth-error" role="alert">{tr('لم يستجب الخادم المحلي. اطلب من صاحب العيادة التحقق من الخادم.')}</div>
            <button type="button" className="login-submit" onClick={() => window.location.reload()}>{tr('حاول مرة أخرى')} <ArrowRight size={17} /></button>
          </>
        )}

        {phase === 'login' && (
          <>
            <div className="login-form-heading"><span className="login-overline light">{tr('أهلًا بعودتك')}</span><h2>{tr('سجّل الدخول إلى عيادتك')}</h2><p>{tr('استخدم حساب العيادة الذي أعطاك إياه الطبيب صاحب العيادة.')}</p></div>
            <form className="login-form" onSubmit={loginForm.handleSubmit(submitLogin)} noValidate>
              <label className="login-field"><span>{tr('البريد الإلكتروني للعمل')}</span><div className={`login-input-wrap ${loginForm.formState.errors.identifier ? 'has-error' : ''}`}><Mail size={17} /><input type="email" autoComplete="username" placeholder="you@clinic.com" {...loginForm.register('identifier')} /></div>{loginForm.formState.errors.identifier && <small className="login-field-error">{tr(loginForm.formState.errors.identifier.message)}</small>}</label>
              <label className="login-field"><span>{tr('كلمة المرور')}</span><div className={`login-input-wrap ${loginForm.formState.errors.password ? 'has-error' : ''}`}><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder={tr('أدخل كلمة المرور')} {...loginForm.register('password')} /><button className="login-password-toggle" type="button" aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{loginForm.formState.errors.password && <small className="login-field-error">{tr(loginForm.formState.errors.password.message)}</small>}</label>
              <div className="login-form-options"><label className="login-remember"><input type="checkbox" {...loginForm.register('remember')} /><span>{tr('أبقني مسجلًا للدخول')}</span></label><span className="login-clinic-chip">{tr(serverClinicName || 'عيادة الأسنان')}</span></div>
              {authError && <div className="login-auth-error" role="alert">{tr(authError)}</div>}
              <button type="submit" className="login-submit" disabled={loginForm.formState.isSubmitting}>{tr('تسجيل الدخول')} <ArrowRight size={17} /></button>
            </form>
          </>
        )}

        {phase === 'setup' && (
          <>
            <div className="login-form-heading"><span className="login-overline light">{tr('إعداد أول تشغيل')}</span><h2>{tr('أنشئ حساب صاحب العيادة')}</h2><p>{tr('هذه الخطوة تُنفَّذ مرة واحدة وتُنشئ حساب الطبيب صاحب العيادة. حسابات الاستقبال تُضاف لاحقًا من الإعدادات.')}</p></div>
            <form className="login-form" onSubmit={setupForm.handleSubmit(submitSetup)} noValidate>
              <label className="login-field"><span>{tr('اسم العيادة')}</span><div className={`login-input-wrap ${setupForm.formState.errors.clinicName ? 'has-error' : ''}`}><Smile size={17} /><input type="text" autoComplete="organization" placeholder={tr('اسم العيادة')} {...setupForm.register('clinicName')} /></div>{setupForm.formState.errors.clinicName && <small className="login-field-error">{tr(setupForm.formState.errors.clinicName.message)}</small>}</label>
              <label className="login-field"><span>{tr('اسم الطبيب (الظاهر للمرضى)')}</span><div className="login-input-wrap"><Stethoscope size={17} /><input type="text" autoComplete="name" placeholder={tr('د. الاسم الكامل')} {...setupForm.register('doctorName')} /></div></label>
              <label className="login-field"><span>{tr('اسم حساب المالك')}</span><div className={`login-input-wrap ${setupForm.formState.errors.ownerName ? 'has-error' : ''}`}><UserRound size={17} /><input type="text" autoComplete="name" placeholder={tr('الاسم الكامل')} {...setupForm.register('ownerName')} /></div>{setupForm.formState.errors.ownerName && <small className="login-field-error">{tr(setupForm.formState.errors.ownerName.message)}</small>}</label>
              <label className="login-field"><span>{tr('البريد الإلكتروني للعمل')}</span><div className={`login-input-wrap ${setupForm.formState.errors.email ? 'has-error' : ''}`}><Mail size={17} /><input type="email" autoComplete="username" placeholder="you@clinic.com" {...setupForm.register('email')} /></div>{setupForm.formState.errors.email && <small className="login-field-error">{tr(setupForm.formState.errors.email.message)}</small>}</label>
              <label className="login-field"><span>{tr('كلمة المرور (12 حرفًا على الأقل)')}</span><div className={`login-input-wrap ${setupForm.formState.errors.password ? 'has-error' : ''}`}><LockKeyhole size={17} /><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder={tr('أنشئ كلمة مرور قوية')} {...setupForm.register('password')} /><button className="login-password-toggle" type="button" aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>{setupForm.formState.errors.password && <small className="login-field-error">{tr(setupForm.formState.errors.password.message)}</small>}</label>
              <label className="login-field"><span>{tr('سعر الكشف (جنيه)')}</span><div className={`login-input-wrap ${setupForm.formState.errors.consultationFee ? 'has-error' : ''}`}><Activity size={17} /><input type="text" inputMode="decimal" placeholder="150.00" {...setupForm.register('consultationFee')} /></div>{setupForm.formState.errors.consultationFee && <small className="login-field-error">{tr(setupForm.formState.errors.consultationFee.message)}</small>}</label>
              {authError && <div className="login-auth-error" role="alert">{tr(authError)}</div>}
              <button type="submit" className="login-submit" disabled={setupForm.formState.isSubmitting}>{tr('إنشاء حساب المالك')} <ArrowRight size={17} /></button>
            </form>
          </>
        )}

        <footer className="login-copyright">© {tr(new Date().getFullYear())} DentalPro · {tr(serverClinicName || 'عيادة واحدة')}</footer>
      </motion.section>
    </main>
  );
}
