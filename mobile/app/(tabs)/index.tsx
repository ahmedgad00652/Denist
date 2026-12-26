import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getDashboard, getSettings, me, type ApiUser, type DashboardSummary } from '../../src/api';
import { pendingCount } from '../../src/outbox';
import { Button, Card, Loading, Notice, Row, Screen } from '../../src/ui';

export default function TodayScreen() {
  const router = useRouter();
  const [user, setUser] = useState<ApiUser | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [clinicName, setClinicName] = useState('DentalPro');
  const [pending, setPending] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const [meRes, dash, settings] = await Promise.all([me(), getDashboard(), getSettings()]);
      setUser(meRes.user);
      setSummary(dash);
      setClinicName(settings.settings.clinic_name || 'DentalPro');
      setPending(await pendingCount());
    } catch (err) {
      const message = typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : 'تعذر تحميل لوحة اليوم.';
      if (message.includes('انتهت الجلسة')) {
        router.replace('/login');
        return;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [router]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));
  useEffect(() => { void load(); }, [load]);

  return (
    <ScrollView style={{ flex: 1 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <Screen title={clinicName} subtitle={user ? `${user.name} · ${user.role === 'doctor_owner' ? 'الدكتور / المالك' : 'الاستقبال'}` : 'اليوم'}>
        {error ? <Notice text={error} tone="danger" /> : null}
        {pending > 0 ? <Notice text={`${pending} عملية محفوظة بدون إنترنت في انتظار المزامنة. افتح "المزيد" للمزامنة الآن.`} tone="warn" /> : null}
        {!summary && loading ? <Loading /> : null}
        {summary ? (
          <>
            <Card>
              <Text style={{ fontWeight: '700', fontSize: 16, marginBottom: 6 }}>اليوم · {summary.today}</Text>
              <Row label="مواعيد اليوم" value={String(summary.appointments_today)} />
              <Row label="قائمة الانتظار" value={String(summary.waiting_list)} />
              <Row label="متابعات مطلوبة" value={String(summary.pending_follow_ups)} tone={summary.pending_follow_ups > 0 ? 'warn' : undefined} />
              <Row label="حالات غياب تحتاج إعادة حجز" value={String(summary.absence_cases_open)} tone={summary.absence_cases_open > 0 ? 'warn' : undefined} />
              <Row label="مراجعات مستحقة" value={String(summary.recalls_due)} />
              <Row label="زيارات سريرية مفتوحة" value={String(summary.open_visits)} />
            </Card>
            <Card>
              <Text style={{ fontWeight: '700', fontSize: 16, marginBottom: 6 }}>النقدية والمخزون</Text>
              <Row label="المحصّل اليوم (جنيه)" value={summary.today_collected} tone="ok" />
              <Row label="تم إغلاق الدرج اليوم" value={summary.today_closed ? 'نعم' : 'لا'} tone={summary.today_closed ? 'ok' : 'warn'} />
              <Row label="أصناف مخزونها منخفض" value={String(summary.low_stock_items)} tone={summary.low_stock_items > 0 ? 'warn' : undefined} />
            </Card>
          </>
        ) : null}
        <Button label="تحديث" onPress={() => { setLoading(true); void load(); }} variant="ghost" />
      </Screen>
    </ScrollView>
  );
}
