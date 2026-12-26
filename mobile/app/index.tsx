import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { Text, View } from 'react-native';
import { initApi, me, setupStatus } from '../src/api';
import { flushOutbox } from '../src/outbox';
import { Loading, colors } from '../src/ui';

/**
 * Boot screen: loads the saved session from SecureStore, checks the server
 * session, flushes the offline outbox when the LAN is back, then routes to
 * the tabs or to sign-in.
 */
export default function BootScreen() {
  const [target, setTarget] = useState<'loading' | 'tabs' | 'login'>('loading');
  const [setupNeeded, setSetupNeeded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await initApi();
      try {
        const status = await setupStatus();
        if (cancelled) return;
        if (status.needs_setup) {
          setSetupNeeded(true);
          setTarget('login');
          return;
        }
        await me();
        if (cancelled) return;
        void flushOutbox().catch(() => undefined);
        setTarget('tabs');
      } catch {
        if (!cancelled) setTarget('login');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  if (target === 'tabs') return <Redirect href="/(tabs)" />;
  if (target === 'login') return <Redirect href={{ pathname: '/login', params: setupNeeded ? { setup: '1' } : {} }} />;
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg, padding: 24 }}>
      <Loading text="جاري الاتصال بسيرفر العيادة..." />
      <Text style={{ color: colors.muted, textAlign: 'center' }}>DentalPro يعمل فقط على شبكة العيادة (Wi-Fi) أو الكابل.</Text>
    </View>
  );
}
