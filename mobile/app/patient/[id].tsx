import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getLedger, getPatient, listVisits, type Patient, type Visit } from '../../src/api';
import { PAYMENT_METHODS, methodLabel, outcomeLabel, visitStatusLabel } from '../../src/labels';
import { pendingCount, sendOrQueue } from '../../src/outbox';
import { Button, Card, Field, Loading, Notice, Row, Screen, colors } from '../../src/ui';

export default function PatientFileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patientId = Number(id);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [balance, setBalance] = useState('0.00');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState<string>('cash');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(0);

  const load = useCallback(async () => {
    if (!patientId) return;
    setLoading(true);
    setError('');
    try {
      const [p, v, l] = await Promise.all([getPatient(patientId), listVisits(patientId), getLedger(patientId)]);
      setPatient(p.patient);
      setVisits(v.data);
      setBalance(l.balance);
      setPending(await pendingCount());
    } catch (err) {
      setError(typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : 'تعذر تحميل ملف المريض.');
    } finally {
      setLoading(false);
    }
  }, [patientId]);

  useEffect(() => { void load(); }, [load]);

  const submitPayment = async () => {
    setMessage('');
    setError('');
    const value = amount.trim();
    if (!/^\d+(\.\d{1,2})?$/.test(value) || Number(value) <= 0) {
      setError('اكتب مبلغًا صحيحًا موجبًا مثل 150 أو 150.00.');
      return;
    }
    const outcome = await sendOrQueue(
      `دفعة ${value} جنيه للمريض ${patient?.full_name ?? ''}`.trim(),
      'POST',
      `/api/v1/patients/${patientId}/payments`,
      { amount: value, method },
    );
    if (outcome.queued) {
      setMessage('تم الحفظ بدون إنترنت بمعرّف فريد. تتم المزامنة عند توفر السيرفر.');
      setAmount('');
    } else if (outcome.error) {
      setError(outcome.error);
    } else {
      const result = outcome.result as { payment: { receipt_number: string }; balance: string; idempotent_replay: boolean };
      setMessage(`${result.idempotent_replay ? 'مسجلة بالفعل' : 'إيصال'} ${result.payment.receipt_number}. الرصيد الجديد ${result.balance} جنيه.`);
      setAmount('');
      void load();
    }
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <Screen title={patient?.full_name ?? 'ملف المريض'} subtitle={patient ? `${patient.patient_code} · ${patient.phone}` : undefined}>
        {error ? <Notice text={error} tone="danger" /> : null}
        {message ? <Notice text={message} tone="ok" /> : null}
        {pending > 0 ? <Notice text={`${pending} عملية محفوظة بدون إنترنت في الانتظار.`} tone="warn" /> : null}
        {!patient && loading ? <Loading /> : null}
        {patient ? (
          <>
            {patient.alerts ? <Notice text={`تنبيه: ${patient.alerts}`} tone="danger" /> : null}
            <Card>
              <Row label="الرصيد المستحق (جنيه)" value={balance} tone={Number(balance) > 0 ? 'warn' : 'ok'} />
              {patient.email ? <Row label="البريد الإلكتروني" value={patient.email} /> : null}
            </Card>
            <Card>
              <Text style={{ fontWeight: '800', fontSize: 16, marginBottom: 6 }}>تحصيل دفعة</Text>
              <Field label="المبلغ (جنيه)" value={amount} onChangeText={setAmount} placeholder="150.00" keyboard="decimal-pad" />
              <Text style={{ color: colors.muted, marginBottom: 6 }}>طريقة الدفع</Text>
              <Button
                label={`الطريقة: ${methodLabel(method)}`}
                variant="ghost"
                onPress={() => setMethod(PAYMENT_METHODS[(PAYMENT_METHODS.indexOf(method as typeof PAYMENT_METHODS[number]) + 1) % PAYMENT_METHODS.length])}
              />
              <Button label="تسجيل الدفعة" onPress={submitPayment} />
              <Text style={{ color: colors.muted, lineHeight: 20 }}>
                كل دفعة تأخذ معرّفًا فريدًا، فضغطة متكررة أو إعادة محاولة لا تنشئ إيصالًا ثانيًا. المرتجعات للدكتور المالك فقط في تطبيق الويب.
              </Text>
            </Card>
            <Card>
              <Text style={{ fontWeight: '800', fontSize: 16, marginBottom: 6 }}>الزيارات السريرية</Text>
              {visits.length === 0 ? <Text style={{ color: colors.muted }}>لا توجد زيارات مسجلة.</Text> : null}
              {visits.map((visit) => (
                <Text key={visit.id} style={{ color: colors.ink, marginBottom: 8, lineHeight: 20 }}>
                  <Text style={{ fontWeight: '700' }}>{visit.visit_code}</Text> · {visitStatusLabel(visit.status)} · {outcomeLabel(visit.outcome)}
                  {'\n'}{visit.diagnosis || visit.chief_complaint || 'لا يوجد تشخيص مكتوب'}
                  {visit.recommendation ? `\nمتابعة: ${visit.recommendation}` : ''}
                </Text>
              ))}
            </Card>
          </>
        ) : null}
        <Button label="إعادة تحميل" variant="ghost" onPress={() => void load()} />
      </Screen>
    </ScrollView>
  );
}
