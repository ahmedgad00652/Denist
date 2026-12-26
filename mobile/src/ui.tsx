import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export const colors = {
  bg: '#f6f7f9',
  card: '#ffffff',
  ink: '#14181f',
  muted: '#5b6470',
  line: '#e2e6ec',
  primary: '#0f766e',
  danger: '#b42318',
  warn: '#b54708',
  ok: '#067647',
};

export function Screen({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Row({ label, value, tone }: { label: string; value: string; tone?: 'ok' | 'warn' | 'danger' }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, tone === 'ok' && { color: colors.ok }, tone === 'warn' && { color: colors.warn }, tone === 'danger' && { color: colors.danger }]}>
        {value}
      </Text>
    </View>
  );
}

export function Button({ label, onPress, disabled, variant = 'primary' }: { label: string; onPress: () => void; disabled?: boolean; variant?: 'primary' | 'ghost' | 'danger' }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'danger' && styles.buttonDanger,
        (disabled || pressed) && { opacity: 0.6 },
      ]}
    >
      <Text style={[styles.buttonText, variant === 'ghost' && { color: colors.primary }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, value, onChangeText, placeholder, secure, keyboard }: {
  label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; secure?: boolean; keyboard?: 'default' | 'email-address' | 'decimal-pad' | 'numeric';
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#98a2b3"
        secureTextEntry={secure}
        autoCapitalize={keyboard === 'email-address' ? 'none' : 'sentences'}
        keyboardType={keyboard ?? 'default'}
        style={styles.input}
      />
    </View>
  );
}

export function Notice({ text, tone = 'muted' }: { text: string; tone?: 'muted' | 'danger' | 'ok' | 'warn' }) {
  const color = tone === 'danger' ? colors.danger : tone === 'ok' ? colors.ok : tone === 'warn' ? colors.warn : colors.muted;
  return <Text style={{ color, marginBottom: 10, lineHeight: 20 }}>{text}</Text>;
}

export function Loading({ text = 'جاري التحميل...' }: { text?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 20 }}>
      <ActivityIndicator color={colors.primary} />
      <Text style={{ color: colors.muted }}>{text}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, padding: 18, paddingTop: 56 },
  title: { fontSize: 26, fontWeight: '800', color: colors.ink, marginBottom: 4 },
  subtitle: { color: colors.muted, marginBottom: 14 },
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: colors.line, marginBottom: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, gap: 12 },
  rowLabel: { color: colors.muted, flexShrink: 1 },
  rowValue: { color: colors.ink, fontWeight: '700' },
  button: { backgroundColor: colors.primary, borderRadius: 12, paddingVertical: 13, alignItems: 'center', marginTop: 6, marginBottom: 8 },
  buttonGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.line },
  buttonDanger: { backgroundColor: colors.danger },
  buttonText: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
  fieldLabel: { color: colors.muted, marginBottom: 4, fontSize: 13 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#fff', color: colors.ink },
});
