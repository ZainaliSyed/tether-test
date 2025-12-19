import { StyleSheet, Text, View } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export function BalanceHeader(props: { title?: string; value: string; loading?: boolean; subtitle?: string }) {
  const text = useThemeColor({}, 'text');
  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: text }]}>{props.title ?? 'Balance'}</Text>
      <Text style={[styles.value, { color: text }]}>{props.loading ? 'Loading…' : props.value}</Text>
      {props.subtitle ? <Text style={{ color: text, opacity: 0.7 }}>{props.subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  title: { fontSize: 14, opacity: 0.8, fontWeight: '600' },
  value: { fontSize: 28, fontWeight: '800' },
});

