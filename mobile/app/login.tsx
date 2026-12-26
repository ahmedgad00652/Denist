import { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { getBaseUrl, initApi, login, setBaseUrl, setupOwner, setupStatus } from '../src/api';
import { Button, Field, Notice, Screen } from '../src/ui';

export default function LoginScreen() {
  const params = useLocalSearchParams<{ setup?: string }>();
  const [serverUrl, setServerUrl] = useState('');
  const [needsSetup, setNeedsSetup] = useState(params.setup === '1');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    (async () => {
      const base = await initApi();
      setServerUrl(base);
      try {
        const status = await setupStatus();
        setNeedsSetup(status.needs_setup);
        if (status.clinic_name) setClinicName(status.clinic_name);
      } catch { /* offline: login will report it */ }
    })();
  }, []);

  const submit = async () => {
    setError('');
    if (!serverUrl.trim()) { setError('اكتب عنوان سيرفر العيادة.'); return; }
    setBusy(true);
    try {
      if (serverUrl.trim() !== getBaseUrl()) await setBaseUrl(serverUrl.trim());
      if (needsSetup) {
        if (password.length < 12) throw { message: 'كلمة مرور المالك يجب أن تكون 12 حرفًا على الأقل.', status: 422 };
        if (!clinicName.trim() || !ownerName.trim()) throw { message: 'اكتب اسم العيادة واسم الطبيب.', status: 422 };
        await setupOwner({
          name: ownerName.trim(),
          email: email.trim(),
          password,
          clinic_name: clinicName.trim(),
          doctor_name: ownerName.trim(),
          consultation_fee: '0',
        });
      } else {
        await login(email.trim(), password);
      }
      setDone(true);
    } catch (err) {
      setError(typeof err === 'object' && err && 'message' in err ? String((err as { message: unknown }).message) : 'تعذر تسجيل الدخول.');
    } finally {
      setBusy(false);
    }
  };

  if (done) return <Redirect href="/(tabs)" />;

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
      <Screen title={needsSetup ? 'الإعداد الأول' : 'DentalPro'} subtitle={needsSetup ? 'أنشئ حساب الدكتور المالك لهذه العيادة.' : 'سجّل الدخول بحساب العيادة.'}>
        {needsSetup ? (
          <>
            <Field label="اسم العيادة" value={clinicName} onChangeText={setClinicName} placeholder="اسم العيادة" />
            <Field label="اسم الطبيب / المالك" value={ownerName} onChangeText={setOwnerName} placeholder="د. الاسم بالكامل" />
          </>
        ) : null}
        <Field label="البريد الإلكتروني للعمل" value={email} onChangeText={setEmail} placeholder="you@clinic.com" keyboard="email-address" />
        <Field label={needsSetup ? 'كلمة المرور (12 حرفًا على الأقل)' : 'كلمة المرور'} value={password} onChangeText={setPassword} secure placeholder="كلمة المرور" />
        <Field label="سيرفر العيادة" value={serverUrl} onChangeText={setServerUrl} placeholder="http://172.168.0.165:8080" keyboard="email-address" />
        {error ? <Notice text={error} tone="danger" /> : null}
        <Button label={busy ? 'جاري الانتظار...' : needsSetup ? 'إنشاء حساب المالك' : 'تسجيل الدخول'} onPress={submit} disabled={busy} />
        <Text style={{ color: '#5b6470', marginTop: 8, lineHeight: 20 }}>
          التليفون لازم يكون على Wi-Fi العيادة. حسابات الموظفين ينشئها الدكتور المالك من صفحة الإعدادات في تطبيق الويب.
        </Text>
      </Screen>
    </ScrollView>
  );
}
