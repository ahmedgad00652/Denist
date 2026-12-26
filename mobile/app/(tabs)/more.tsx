import { useCallback, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getBaseUrl, logout, me, type ApiUser } from '../../src/api';
import { flushOutbox, listPending, pendingCount } from '../../src/outbox';
import { Button, Card, Notice, Row, Screen } from '../../src/ui';

export default function MoreScreen() {
  const router = useRouter();
  const [user, setUser] = useState<ApiUser | null>(null);
  const [server, setServer] = useState('');
  const [pending, setPending] = useState(0);
  const [labels, setLabels] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setServer(getBaseUrl());
    setPending(await pendingCount());
    setLabels((await listPending(5)).map((row) => `${row.label} (${row.created_at.slice(0, 16).replace('T', ' ')})`));
    try { setUser((await me()).user); } catch { /* boot screen handles expired sessions */ }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const sync = async () => {
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const before = await pendingCount();
      if (before === 0) { setMessage('لا يوجد ما يُزامن.'); return; }
      const result = await flushOutbox();
      setMessage(`تمت مزامنة ${result.synced}، ومرفوض ${result.failed}، ومتبقٍ ${result.remaining}.`);
      await load();
    } catch (err) {
      setError(typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : 'فشلت المزامنة.');
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    try { await logout(); } finally {
      setBusy(false);
      router.replace('/login');
    }
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <Screen title="المزيد" subtitle="الحساب والسيرفر وقائمة الانتظار بدون إنترنت.">
        {error ? <Notice text={error} tone="danger" /> : null}
        {message ? <Notice text={message} tone="ok" /> : null}
        <Card>
          {user ? (
            <>
              <Row label="مسجل الدخول باسم" value={user.name} />
              <Row label="الدور" value={user.role === 'doctor_owner' ? 'الدكتور / المالك' : 'الاستقبال'} />
              <Row label="البريد الإلكتروني" value={user.email} />
            </>
          ) : <Text>غير مسجل الدخول.</Text>}
          <Row label="سيرفر العيادة" value={server} />
        </Card>
        <Card>
          <Text style={{ fontWeight: '800', fontSize: 16, marginBottom: 4 }}>قائمة الانتظار بدون إنترنت</Text>
          <Text style={{ marginBottom: 8 }}>{pending} عملية في الانتظار.</Text>
          {labels.map((label) => <Text key={label} style={{ marginBottom: 4 }}>• {label}</Text>)}
          <Text style={{ marginBottom: 8, lineHeight: 20 }}>
            العمليات المحفوظة تحتفظ بمعرّف فريد. الدفعة التي تُعاد بعد انقطاع الشبكة لا يمكن أن تنشئ إيصالًا ثانيًا.
          </Text>
          <Button label={busy ? 'جاري الانتظار...' : 'مزامنة الآن'} onPress={sync} disabled={busy} />
        </Card>
        <Button label="تسجيل الخروج" variant="danger" onPress={signOut} disabled={busy} />
        <Text style={{ marginTop: 12, marginBottom: 8, lineHeight: 20 }}>
          مستندات المرضى والروشتات وتعديل مخطط الأسنان وخطط العلاج والمرتجعات والإغلاق والمخزون والإعدادات موجودة في تطبيق الويب للعيادة.
        </Text>
        <Button label="العودة إلى اليوم" variant="ghost" onPress={() => router.replace('/(tabs)')} />
      </Screen>
    </ScrollView>
  );
}
