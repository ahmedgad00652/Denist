import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getDrawer, getFinanceSummary, me } from '../../src/api';
import { Button, Card, Loading, Notice, Row, Screen } from '../../src/ui';

type SummaryShape = {
  collected?: { total?: string; cash?: string; non_cash?: string; consultation?: string; treatment?: string };
  charged?: { consultation?: string; treatment?: string; other?: string };
  refunds?: string; expenses?: string; outstanding_total?: string;
};

export default function FinanceScreen() {
  const [isOwner, setIsOwner] = useState<boolean | null>(null);
  const [summary, setSummary] = useState<SummaryShape | null>(null);
  const [drawer, setDrawer] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const user = await me();
      if (user.user.role !== 'doctor_owner') {
        setIsOwner(false);
        setSummary(null);
        return;
      }
      setIsOwner(true);
      const [finance, drawerData] = await Promise.all([getFinanceSummary(), getDrawer()]);
      setSummary(finance as SummaryShape);
      setDrawer(drawerData);
    } catch (err) {
      setError(typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : 'تعذر تحميل بيانات المالية.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  return (
    <ScrollView style={{ flex: 1 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <Screen title="المالية" subtitle="نظرة عامة للدكتور المالك. المستحق والمحصّل يظهران منفصلين.">
        {error ? <Notice text={error} tone="danger" /> : null}
        {loading && isOwner === null ? <Loading /> : null}
        {isOwner === false ? (
          <Card>
            <Text style={{ fontWeight: '700', marginBottom: 6 }}>هذه الشاشة للدكتور المالك فقط</Text>
            <Text style={{ lineHeight: 20 }}>الاستقبال يسجّل الدفعات من ملف المريض. إجماليات العيادة والمصروفات والمرتجعات تبقى مع الدكتور المالك في تطبيق الويب.</Text>
          </Card>
        ) : null}
        {summary ? (
          <>
            <Card>
              <Text style={{ fontWeight: '800', fontSize: 16, marginBottom: 6 }}>المحصّل (جنيه)</Text>
              <Row label="كل الدفعات" value={summary.collected?.total ?? '0.00'} tone="ok" />
              <Row label="نقدي" value={summary.collected?.cash ?? '0.00'} />
              <Row label="بطاقة / إنستاباي / أخرى" value={summary.collected?.non_cash ?? '0.00'} />
              <Row label="استشارات" value={summary.collected?.consultation ?? '0.00'} />
              <Row label="علاج" value={summary.collected?.treatment ?? '0.00'} />
            </Card>
            <Card>
              <Text style={{ fontWeight: '800', fontSize: 16, marginBottom: 6 }}>المستحق والمرتجعات والمصروفات</Text>
              <Row label="مستحق الاستشارات" value={summary.charged?.consultation ?? '0.00'} />
              <Row label="مستحق العلاج" value={summary.charged?.treatment ?? '0.00'} />
              <Row label="مستحقات أخرى" value={summary.charged?.other ?? '0.00'} />
              <Row label="المرتجعات" value={summary.refunds ?? '0.00'} tone="danger" />
              <Row label="مصروفات التشغيل" value={summary.expenses ?? '0.00'} tone="danger" />
              <Row label="أرصدة المرضى المتبقية" value={summary.outstanding_total ?? '0.00'} tone="warn" />
            </Card>
          </>
        ) : null}
        {drawer ? (
          <Card>
            <Text style={{ fontWeight: '800', fontSize: 16, marginBottom: 6 }}>درج اليوم (جنيه)</Text>
            <Row label="النقدي المحصّل (بعد خصم مرتجعات النقدي)" value={String(drawer.cash_collected_net ?? '0')} />
            <Row label="بطاقة" value={String(drawer.card_total ?? '0')} />
            <Row label="إنستاباي" value={String(drawer.instapay_total ?? '0')} />
            <Row label="مصروفات نقدية" value={String(drawer.authorized_cash_expenses ?? '0')} />
            <Row label="الدرج مغلق" value={drawer.already_closed ? 'نعم' : 'لا'} tone={drawer.already_closed ? 'ok' : 'warn'} />
          </Card>
        ) : null}
        <Button label="تحديث" variant="ghost" onPress={() => void load()} />
      </Screen>
    </ScrollView>
  );
}
