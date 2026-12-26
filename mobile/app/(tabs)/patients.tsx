import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { listPatients, type Patient } from '../../src/api';
import { Button, Card, Field, Loading, Notice, Screen, colors } from '../../src/ui';

export default function PatientsScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [rows, setRows] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (text: string) => {
    setError('');
    setLoading(true);
    try {
      const response = await listPatients(text.trim());
      setRows(response.data);
    } catch (err) {
      setError(typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : 'تعذر تحميل المرضى.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(query); }, [load, query]));

  return (
    <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
      <Screen title="المرضى" subtitle="ابحث بالاسم أو الكود أو التليفون.">
        <Field label="بحث" value={query} onChangeText={setQuery} placeholder="اسم المريض أو التليفون" />
        <Button label="بحث" onPress={() => load(query)} />
        {error ? <Notice text={error} tone="danger" /> : null}
        {loading && rows.length === 0 ? <Loading /> : null}
        {!loading && rows.length === 0 ? <Card><Text style={{ color: colors.muted }}>لا يوجد مرضى.</Text></Card> : null}
        {rows.map((patient) => (
          <Pressable key={patient.id} onPress={() => router.push(`/patient/${patient.id}`)}>
            <Card>
              <Text style={{ fontWeight: '800', fontSize: 16 }}>{patient.full_name}</Text>
              <Text style={{ color: colors.muted }}>{patient.patient_code} · {patient.phone}</Text>
              <Text style={{ color: Number(patient.balance) > 0 ? colors.warn : colors.ok, marginTop: 4, fontWeight: '700' }}>
                الرصيد: {patient.balance} جنيه
              </Text>
              {patient.alerts ? <Text style={{ color: colors.danger, marginTop: 2 }}>تنبيه: {patient.alerts}</Text> : null}
            </Card>
          </Pressable>
        ))}
      </Screen>
    </ScrollView>
  );
}
