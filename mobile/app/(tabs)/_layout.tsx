import { Tabs } from 'expo-router';

/** Bottom tabs: Today, Appointments, Patients, Finance (owner), More. */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0f766e',
        tabBarInactiveTintColor: '#5b6470',
        tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 6 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'اليوم' }} />
      <Tabs.Screen name="appointments" options={{ title: 'المواعيد' }} />
      <Tabs.Screen name="patients" options={{ title: 'المرضى' }} />
      <Tabs.Screen name="finance" options={{ title: 'المالية' }} />
      <Tabs.Screen name="more" options={{ title: 'المزيد' }} />
    </Tabs>
  );
}
