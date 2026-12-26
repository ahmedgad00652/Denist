import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  Copy,
  Database,
  HardDrive,
  Link2,
  RefreshCw,
  ShieldCheck,
  Unlink2,
  UploadCloud,
} from 'lucide-react';
import {
  connectGoogleDrive,
  disconnectGoogleDrive,
  getBackupsStatus,
  listBackups,
  runFullBackup,
  updateGoogleDriveConfig,
  uploadBackupToDrive,
  verifyBackup,
  type BackupRun,
  type BackupsStatusResponse,
  type BackupVerificationReport,
} from '../lib/dentalpro-api';
import { useLanguage } from '../lib/i18n';
import './backup-drive.css';

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatStamp(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

function extractError(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'message' in error) {
    const msg = String((error as { message: unknown }).message).trim();
    if (msg) return msg;
  }
  return fallback;
}

export default function BackupAndDrivePanel({
  oauthNotice,
  onClearOauthNotice,
}: {
  oauthNotice?: { tone: 'ok' | 'error'; text: string } | null;
  onClearOauthNotice?: () => void;
}) {
  const lang = useLanguage();
  const t = (en: string, ar: string) => (lang === 'ar' ? ar : en);

  const [status, setStatus] = useState<BackupsStatusResponse | null>(null);
  const [backups, setBackups] = useState<BackupRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string>('');
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'error' | 'info'; text: string } | null>(null);
  const [lastVerification, setLastVerification] = useState<BackupVerificationReport | null>(null);

  const [showConfig, setShowConfig] = useState(false);
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [folderName, setFolderName] = useState('DentalPro Backups');
  const [autoUpload, setAutoUpload] = useState(true);
  const [copiedUri, setCopiedUri] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [statusRes, backupsRes] = await Promise.all([getBackupsStatus(), listBackups()]);
      setStatus(statusRes);
      setBackups(backupsRes.data ?? []);
      setFolderName(statusRes.google_drive.folder_name || 'DentalPro Backups');
      setAutoUpload(statusRes.google_drive.auto_backup_enabled);
      if (!statusRes.google_drive.oauth_configured) setShowConfig(true);
    } catch (error) {
      setFeedback({ tone: 'error', text: extractError(error, t('Could not load backup status.', 'تعذر تحميل حالة النسخ الاحتياطي.')) });
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    void load();
  }, [load]);

  const activeBanner = feedback ?? (oauthNotice ? { tone: oauthNotice.tone, text: oauthNotice.text } : null);

  const handleSaveConfig = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusyAction('config');
    setFeedback(null);
    onClearOauthNotice?.();
    try {
      await updateGoogleDriveConfig({
        client_id: clientId.trim() || undefined,
        client_secret: clientSecret.trim() || undefined,
        folder_name: folderName.trim() || 'DentalPro Backups',
        auto_backup_enabled: autoUpload,
      });
      setClientSecret('');
      setFeedback({
        tone: 'ok',
        text: t('Google Drive OAuth settings saved securely (secret encrypted at rest).', 'تم حفظ إعدادات Google Drive بأمان (السر مشفّر على السيرفر).'),
      });
      await load();
    } catch (error) {
      setFeedback({ tone: 'error', text: extractError(error, t('Could not save settings.', 'تعذر حفظ الإعدادات.')) });
    } finally {
      setBusyAction('');
    }
  };

  const handleConnect = async () => {
    setBusyAction('connect');
    setFeedback(null);
    onClearOauthNotice?.();
    try {
      const { auth_url } = await connectGoogleDrive(window.location.origin);
      window.location.assign(auth_url);
    } catch (error) {
      setBusyAction('');
      setShowConfig(true);
      setFeedback({
        tone: 'error',
        text: extractError(error, t('Could not start Google sign-in.', 'تعذر بدء تسجيل الدخول إلى جوجل.')),
      });
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm(t('Disconnect Google Drive? Local backups stay safe on the clinic server.', 'هل تريد فصل حساب Google Drive؟ النسخ المحلية ستظل محفوظة بأمان على سيرفر العيادة.'))) {
      return;
    }
    setBusyAction('disconnect');
    setFeedback(null);
    onClearOauthNotice?.();
    try {
      await disconnectGoogleDrive();
      setFeedback({
        tone: 'info',
        text: t('Google Drive disconnected. Local encrypted backups are unaffected.', 'تم فصل حساب Google Drive. النسخ المحلية المشفّرة لم تتأثر.'),
      });
      await load();
    } catch (error) {
      setFeedback({ tone: 'error', text: extractError(error, t('Could not disconnect Google Drive.', 'تعذر فصل حساب Google Drive.')) });
    } finally {
      setBusyAction('');
    }
  };

  const handleRunBackup = async () => {
    setBusyAction('run');
    setFeedback(null);
    setLastVerification(null);
    onClearOauthNotice?.();
    try {
      const res = await runFullBackup();
      const b = res.backup;
      const filesText = `${b.file_count} ${t('files', 'ملفات')}`;
      if (b.drive_status === 'uploaded') {
        setFeedback({
          tone: 'ok',
          text: t(
            `Full encrypted backup created (${filesText}) and uploaded to Google Drive.`,
            `تم إنشاء نسخة احتياطية كاملة مشفّرة (${filesText}) ورفعها إلى Google Drive بنجاح.`,
          ),
        });
      } else if (b.drive_status === 'failed') {
        setFeedback({
          tone: 'info',
          text: t(
            `Local encrypted backup saved (${filesText}), but Google Drive upload failed: ${b.drive_error ?? ''}`,
            `تم حفظ النسخة المشفّرة محليًا (${filesText})، لكن تعذر الرفع إلى Google Drive: ${b.drive_error ?? ''}`,
          ),
        });
      } else {
        setFeedback({
          tone: 'ok',
          text: t(
            `Full encrypted backup created locally (${filesText}). Connect Google Drive for automatic offsite copies.`,
            `تم إنشاء نسخة احتياطية كاملة مشفّرة محليًا (${filesText}). اربط حساب Google Drive للنسخ التلقائي الخارجي.`,
          ),
        });
      }
      await load();
    } catch (error) {
      setFeedback({ tone: 'error', text: extractError(error, t('Backup failed.', 'فشل إنشاء النسخة الاحتياطية.')) });
    } finally {
      setBusyAction('');
    }
  };

  const handleVerify = async (backupId: number) => {
    setBusyAction(`verify:${backupId}`);
    setFeedback(null);
    try {
      const res = await verifyBackup(backupId);
      setLastVerification(res.verification);
      setFeedback({
        tone: res.verification.restore_drill.passed ? 'ok' : 'error',
        text: res.verification.restore_drill.passed
          ? t(
              `Restore drill passed! ${res.verification.restore_drill.tables_restored} tables and ${res.verification.files_verified} patient files verified.`,
              `نجح اختبار الاستعادة! تم التحقق من ${res.verification.restore_drill.tables_restored} جدول و${res.verification.files_verified} من ملفات المرضى.`,
            )
          : t('Restore drill reported missing tables.', 'أظهر اختبار الاستعادة نقصًا في بعض الجداول.'),
      });
      await load();
    } catch (error) {
      setFeedback({ tone: 'error', text: extractError(error, t('Restore verification failed.', 'فشل اختبار التحقق من الاستعادة.')) });
    } finally {
      setBusyAction('');
    }
  };

  const handleUploadDrive = async (backupId: number) => {
    setBusyAction(`upload:${backupId}`);
    setFeedback(null);
    try {
      await uploadBackupToDrive(backupId);
      setFeedback({
        tone: 'ok',
        text: t('Encrypted backup uploaded to Google Drive.', 'تم رفع النسخة المشفّرة إلى Google Drive بنجاح.'),
      });
      await load();
    } catch (error) {
      setFeedback({ tone: 'error', text: extractError(error, t('Upload to Google Drive failed.', 'فشل الرفع إلى Google Drive.')) });
    } finally {
      setBusyAction('');
    }
  };

  const copyRedirectUri = async () => {
    const uri = status?.google_drive.redirect_uri;
    if (!uri) return;
    try {
      await navigator.clipboard.writeText(uri);
      setCopiedUri(true);
      window.setTimeout(() => setCopiedUri(false), 2000);
    } catch { /* ignore clipboard errors */ }
  };

  const drive = status?.google_drive;

  return (
    <div className="backup-drive-stack">
      {activeBanner && (
        <div className={`backup-banner ${activeBanner.tone}`} role="status">
          {activeBanner.tone === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{activeBanner.text}</span>
        </div>
      )}

      <div className="backup-drive-grid">
        {/* Local Full Backup Card */}
        <section className="panel backup-drive-card">
          <div className="module-panel-head">
            <div>
              <span className="eyebrow">{t('ENCRYPTED FULL BACKUP', 'النسخ الاحتياطي الكامل المشفّر')}</span>
              <h3>{t('Database + Patient Files', 'قاعدة البيانات + ملفات المرضى')}</h3>
              <p>{t('Bundles PostgreSQL with all X-rays, images, and PDF attachments in one AES-256-CBC + HMAC archive.', 'يجمع قاعدة البيانات مع كل صور الأشعة والمرفقات والـPDF في أرشيف واحد مشفّر بـ AES-256 + HMAC.')}</p>
            </div>
            <span className={`backup-pill ${status?.pg_tools_available ? 'ok' : 'warn'}`}>
              <Database size={12} />
              {status?.pg_tools_available ? t('Ready', 'جاهز') : t('pg_dump missing', 'pg_dump غير موجود')}
            </span>
          </div>

          <div className="backup-metric-row">
            <div className="backup-metric">
              <small>{t('Patient files', 'ملفات المرضى')}</small>
              <strong>{status ? `${status.private_file_count} · ${formatBytes(status.private_files_bytes)}` : '—'}</strong>
            </div>
            <div className="backup-metric">
              <small>{t('Encryption key', 'مفتاح التشفير')}</small>
              <strong>{status?.key_configured ? t('Active (DPBK1)', 'مفعّل (DPBK1)') : t('Auto-created on first run', 'يُنشأ بأول نسخة')}</strong>
            </div>
            <div className="backup-metric">
              <small>{t('Last backup', 'آخر نسخة')}</small>
              <strong>{status?.last_backup ? formatStamp(status.last_backup.created_at) : t('None yet', 'لا يوجد بعد')}</strong>
            </div>
          </div>

          <div className="drive-actions">
            <button
              className="primary-button"
              type="button"
              disabled={busyAction !== '' || loading}
              onClick={() => void handleRunBackup()}
            >
              <HardDrive size={15} />
              {busyAction === 'run'
                ? t('Creating backup...', 'جارٍ إنشاء النسخة...')
                : t('Create full backup now', 'إنشاء نسخة كاملة الآن (DB + ملفات)')}
            </button>
            <button
              className="secondary-button"
              type="button"
              disabled={busyAction !== '' || loading}
              onClick={() => void load()}
            >
              <RefreshCw size={14} />
              {t('Refresh', 'تحديث')}
            </button>
          </div>

          <div className="backup-banner info">
            <ShieldCheck size={16} />
            <span>
              {t(
                'Keep an offline copy of storage/app/backups/secrets/backup.key in a safe. Encrypted backups cannot be restored without it.',
                'احتفظ بنسخة آمنة خارج السيرفر من ملف storage/app/backups/secrets/backup.key — بدونه لا يمكن فك تشفير واستعادة النسخ.',
              )}
            </span>
          </div>
        </section>

        {/* Google Drive Connection Card */}
        <section className="panel backup-drive-card">
          <div className="module-panel-head">
            <div>
              <span className="eyebrow">{t('OFFSITE CLOUD BACKUP', 'النسخ السحابي الخارجي')}</span>
              <h3>{t('Doctor Google Drive', 'حساب Google Drive للدكتور')}</h3>
              <p>{t('Uses least-privilege drive.file access. DentalPro only sees encrypted backups it creates—never personal files.', 'يستخدم صلاحية drive.file المحدودة فقط: لا يطّلع أبدًا على ملفاتك الشخصية، فقط مجلد النسخ المشفّرة.')}</p>
            </div>
            <span className={`backup-pill ${drive?.connected ? 'ok' : 'muted'}`}>
              {drive?.connected ? <Cloud size={12} /> : <CloudOff size={12} />}
              {drive?.connected ? t('Connected', 'متصل') : t('Not linked', 'غير مربوط')}
            </span>
          </div>

          {drive?.connected ? (
            <div className="drive-account-box">
              <div className="drive-account-meta">
                <strong>{drive.google_email || drive.google_display_name || t('Google Account Connected', 'تم ربط حساب Google')}</strong>
                <small>
                  {t('Folder:', 'المجلد:')} <strong>{drive.folder_name}</strong> ·{' '}
                  {drive.last_sync_at
                    ? `${t('Last sync:', 'آخر رفع:')} ${formatStamp(drive.last_sync_at)}`
                    : t('Ready for first upload', 'جاهز لأول عملية رفع')}
                </small>
                {drive.last_sync_error && (
                  <small style={{ color: '#a12626' }}>{drive.last_sync_error}</small>
                )}
              </div>
              <button
                className="secondary-button"
                type="button"
                disabled={busyAction !== ''}
                onClick={() => void handleDisconnect()}
              >
                <Unlink2 size={14} />
                {t('Disconnect', 'فصل')}
              </button>
            </div>
          ) : (
            <div className="drive-actions">
              <button
                className="primary-button"
                type="button"
                disabled={busyAction !== '' || loading || !drive?.oauth_configured}
                onClick={() => void handleConnect()}
              >
                <Link2 size={15} />
                {busyAction === 'connect'
                  ? t('Opening Google...', 'جارٍ فتح جوجل...')
                  : t('Connect Google Drive', 'ربط حساب Google Drive')}
              </button>
              {!drive?.oauth_configured && (
                <small style={{ color: '#9b6511', fontWeight: 600 }}>
                  {t('Add OAuth Client ID & Secret below first.', 'أضف بيانات Google OAuth بالأسفل أولًا.')}
                </small>
              )}
            </div>
          )}

          <button
            className="drive-config-toggle"
            type="button"
            onClick={() => setShowConfig((open) => !open)}
          >
            {showConfig ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {t('Google OAuth setup & folder options', 'إعدادات ربط Google OAuth ومجلد النسخ')}
          </button>

          {showConfig && (
            <form className="drive-config-form" onSubmit={(e) => void handleSaveConfig(e)}>
              <ol className="drive-help-steps">
                <li>{t('Create an OAuth 2.0 Web Client in Google Cloud Console with Google Drive API enabled.', 'أنشئ OAuth 2.0 Web Client في Google Cloud Console مع تفعيل Google Drive API.')}</li>
                <li>{t('Add the Redirect URI below as an Authorized redirect URI.', 'أضف رابط التحويل (Redirect URI) أدناه في قائمة Authorized redirect URIs.')}</li>
                <li>{t('Paste Client ID & Client Secret, save, then click "Connect Google Drive".', 'الصق الـ Client ID وClient Secret واحفظ، ثم اضغط "ربط حساب Google Drive".')}</li>
              </ol>

              <label>
                <span>{t('Authorized Redirect URI', 'رابط التحويل (Redirect URI)')}</span>
                <div className="drive-redirect-row">
                  <code>{drive?.redirect_uri || `${window.location.origin}/api/v1/backups/google-drive/callback`}</code>
                  <button className="secondary-button" type="button" onClick={() => void copyRedirectUri()}>
                    <Copy size={13} />
                    {copiedUri ? t('Copied', 'تم النسخ') : t('Copy', 'نسخ')}
                  </button>
                </div>
              </label>

              <label>
                <span>
                  {t('OAuth Client ID', 'معرّف التطبيق (Client ID)')}{' '}
                  {drive?.client_id_hint ? `(${t('Current:', 'الحالي:')} ${drive.client_id_hint})` : ''}
                </span>
                <input
                  type="text"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder="1234567890-xxxx.apps.googleusercontent.com"
                  dir="ltr"
                />
              </label>

              <label>
                <span>
                  {t('OAuth Client Secret', 'السر (Client Secret)')}{' '}
                  {drive?.client_secret_configured ? `(${t('Saved & encrypted', 'محفوظ ومشفّر')})` : ''}
                </span>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={clientSecret}
                  onChange={(e) => setClientSecret(e.target.value)}
                  placeholder={drive?.client_secret_configured ? t('Leave blank to keep existing secret', 'اتركه فارغًا للإبقاء على السر الحالي') : 'GOCSPX-...'}
                  dir="ltr"
                />
              </label>

              <label>
                <span>{t('Drive folder name', 'اسم مجلد النسخ على Drive')}</span>
                <input
                  type="text"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  placeholder="DentalPro Backups"
                />
              </label>

              <label className="drive-checkbox">
                <input
                  type="checkbox"
                  checked={autoUpload}
                  onChange={(e) => setAutoUpload(e.target.checked)}
                />
                <span>{t('Upload encrypted backup automatically to Google Drive when created', 'رفع النسخة المشفّرة تلقائيًا إلى Google Drive فور إنشائها')}</span>
              </label>

              <div className="drive-actions">
                <button className="primary-button" type="submit" disabled={busyAction !== ''}>
                  {busyAction === 'config' ? t('Saving...', 'جارٍ الحفظ...') : t('Save Google Drive settings', 'حفظ إعدادات Google Drive')}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>

      {/* Verification Drill Report */}
      {lastVerification && (
        <section className="backup-verify-box" role="status">
          <strong>
            <CheckCircle2 size={14} style={{ verticalAlign: 'text-bottom' }} />{' '}
            {t('Restore verification report', 'تقرير التحقق من الاستعادة')} — {lastVerification.file_name}
          </strong>
          <span>
            {t('Format:', 'الصيغة:')} {lastVerification.format} ·{' '}
            {t('HMAC verified:', 'فحص HMAC:')} {lastVerification.hmac_verified ? 'OK' : 'FAIL'} ·{' '}
            {t('Files verified:', 'الملفات المتحقق منها:')} {lastVerification.files_verified} ({formatBytes(lastVerification.files_total_bytes)})
          </span>
          <span>
            {t('Temp DB restore:', 'استعادة قاعدة مؤقتة:')} {lastVerification.restore_drill.tables_restored} {t('tables', 'جدول')} ·{' '}
            {lastVerification.restore_drill.patients} {t('patients', 'مريض')} ·{' '}
            {lastVerification.restore_drill.visits} {t('visits', 'زيارة')} ·{' '}
            {lastVerification.restore_drill.payments} {t('payments', 'دفعة')} ·{' '}
            {lastVerification.restore_drill.constraints} {t('constraints', 'قيد سلامة')}
          </span>
        </section>
      )}

      {/* Backup History */}
      <section className="panel backup-drive-card">
        <div className="module-panel-head">
          <div>
            <span className="eyebrow">{t('BACKUP HISTORY', 'سجل النسخ الاحتياطية')}</span>
            <h3>{t('Encrypted Archives & Restore Verification', 'الأرشيفات المشفّرة والتحقق من الاستعادة')}</h3>
            <p>{t('Verify restores your backup into a temporary database (dropped immediately) and checks every patient file SHA-256.', 'زر "تحقق من الاستعادة" يفك التشفير ويختبر الاستعادة في قاعدة مؤقتة تُحذف فورًا ويفحص بصمة SHA-256 لكل ملف مريض.')}</p>
          </div>
          <span className="module-count-pill">{backups.length}</span>
        </div>

        <div className="backup-list">
          {backups.length === 0 ? (
            <p style={{ color: 'var(--muted, #697888)', fontSize: 13 }}>
              {loading
                ? t('Loading backup history...', 'جارٍ تحميل السجل...')
                : t('No backups yet. Click "Create full backup now" above to create your first encrypted archive.', 'لا توجد نسخ احتياطية بعد. اضغط "إنشاء نسخة كاملة الآن" لإنشاء أول أرشيف مشفّر.')}
            </p>
          ) : (
            backups.slice(0, 12).map((item) => (
              <article className="backup-row" key={item.id}>
                <div className="backup-row-main">
                  <strong>
                    {item.backup_code} · {item.file_name || t('Queued request', 'طلب منتظر')}
                  </strong>
                  <small>
                    {formatStamp(item.created_at)} · {formatBytes(item.size_bytes)}
                    {item.includes_files
                      ? ` · ${t('DB', 'قاعدة')} ${formatBytes(item.db_size_bytes)} + ${item.file_count} ${t('files', 'ملف')} (${formatBytes(item.files_size_bytes)})`
                      : ` · ${t('DB only', 'قاعدة فقط')}`}
                  </small>
                  {item.drive_error && <small style={{ color: '#a12626' }}>{item.drive_error}</small>}
                  {item.error_message && <small style={{ color: '#a12626' }}>{item.error_message}</small>}
                </div>

                <div className="backup-row-meta">
                  <span
                    className={`backup-pill ${
                      item.status === 'verified'
                        ? 'ok'
                        : item.status === 'completed'
                        ? 'ok'
                        : item.status === 'failed'
                        ? 'danger'
                        : 'warn'
                    }`}
                  >
                    {item.status === 'verified'
                      ? t('Verified', 'تم التحقق')
                      : item.status === 'completed'
                      ? t('Saved', 'محفوظة')
                      : item.status === 'failed'
                      ? t('Failed', 'فشلت')
                      : item.status}
                  </span>

                  <span
                    className={`backup-pill ${
                      item.drive_status === 'uploaded'
                        ? 'ok'
                        : item.drive_status === 'failed'
                        ? 'danger'
                        : 'muted'
                    }`}
                  >
                    <Cloud size={11} />
                    {item.drive_status === 'uploaded'
                      ? t('On Drive', 'على Drive')
                      : item.drive_status === 'failed'
                      ? t('Drive failed', 'فشل الرفع')
                      : item.drive_status === 'pending'
                      ? t('Pending Drive', 'بانتظار Drive')
                      : t('Local only', 'محلي فقط')}
                  </span>
                </div>

                <div className="backup-row-actions">
                  {item.file_name && (
                    <button
                      className="secondary-button"
                      type="button"
                      disabled={busyAction !== ''}
                      onClick={() => void handleVerify(item.id)}
                    >
                      <ShieldCheck size={14} />
                      {busyAction === `verify:${item.id}`
                        ? t('Testing...', 'جارٍ الفحص...')
                        : t('Verify restore', 'تحقق من الاستعادة')}
                    </button>
                  )}
                  {item.file_name && drive?.connected && item.drive_status !== 'uploaded' && (
                    <button
                      className="secondary-button"
                      type="button"
                      disabled={busyAction !== ''}
                      onClick={() => void handleUploadDrive(item.id)}
                    >
                      <UploadCloud size={14} />
                      {busyAction === `upload:${item.id}`
                        ? t('Uploading...', 'جارٍ الرفع...')
                        : t('Upload to Drive', 'رفع إلى Drive')}
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
