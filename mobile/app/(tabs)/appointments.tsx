import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { listAppointments, updateAppointment, type Appointment } from '../../src/api';
import { statusLabel, visitTypeLabel } from '../../src/labels';
import { sendOrQueue } from '../../src/outbox';
import { Button, Card, Loading, Notice, Screen, colors } from '../../src/ui';

function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function timeOf(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function AppointmentsScreen() {
  const [date, setDate] = useState(todayKey());
  const [rows, setRows] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async (day: string) => {
    setError('');
    setLoading(true);
    try {
      const response = await listAppointments({ date: day });
      setRows(response.data);
    } catch (err) {
      setError(typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : 'تعذر تحميل المواعيد.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(date); }, [load, date]));

  const shiftDay = (days: number) => {
    const next = new Date(`${date}T12:00:00`);
    next.setDate(next.getDate() + days);
    const key = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
    setDate(key);
    void load(key);
  };

  const changeStatus = async (appointment: Appointment, status: string) => {
    setMessage('');
    setError('');
    const outcome = await sendOrQueue(
      `${appointment.patient_name}: ${statusLabel(status)}`,
      'PATCH',
      `/api/v1/appointments/${appointment.id}`,
      { status },
    );
    if (outcome.queued) setMessage('تم الحفظ بدون إنترنت. ستتم المزامنة عند توفر السيرفر.');
    else if (outcome.error) setError(outcome.error);
    else setMessage(`تم تحديث موعد ${appointment.patient_name}: ${statusLabel(status)}.`);
    void load(date);
  };

  return (
    <ScrollView style={{ flex: 1 }} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => load(date)} />}>
      <Screen title="المواعيد" subtitle={`اليوم: ${date}`}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}><Button label="اليوم السابق" variant="ghost" onPress={() => shiftDay(-1)} /></View>
          <View style={{ flex: 1 }}><Button label="اليوم" variant="ghost" onPress={() => { setDate(todayKey()); void load(todayKey()); }} /></View>
          <View style={{ flex: 1 }}><Button label="اليوم التالي" variant="ghost" onPress={() => shiftDay(1)} /></View>
        </View>
        {error ? <Notice text={error} tone="danger" /> : null}
        {message ? <Notice text={message} tone="ok" /> : null}
        {loading && rows.length === 0 ? <Loading /> : null}
        {!loading && rows.length === 0 ? <Card><Text style={{ color: colors.muted }}>لا توجد مواعيد في هذا اليوم.</Text></Card> : null}
        {rows.map((appointment) => (
          <Card key={appointment.id}>
            <Text style={{ fontWeight: '800', fontSize: 16 }}>{timeOf(appointment.starts_at)} · {appointment.patient_name}</Text>
            <Text style={{ color: colors.muted, marginTop: 2 }}>{appointment.appointment_code} · {visitTypeLabel(appointment.visit_type)} · {statusLabel(appointment.status)}</Text>
            <Text style={{ color: colors.muted }}>{appointment.patient_phone}</Text>
            {!['completed', 'cancelled', 'rescheduled'].includes(appointment.status) ? (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                <View style={{ flex: 1 }}><Button label="تسجيل الحضور" onPress={() => changeStatus(appointment, 'checked_in')} /></View>
                <View style={{ flex: 1 }}><Button label="لم يحضر" variant="ghost" onPress={() => changeStatus(appointment, 'no_show')} /></View>
              </View>
            ) : null}
          </Card>
        ))}
      </Screen>
    </ScrollView>
  );
}
