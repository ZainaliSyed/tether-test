import { StyleSheet, Text, View } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export function FeeSelector(props: { fee: string; loading?: boolean }) {
  const text = useThemeColor({}, 'text');
  const border = useThemeColor({}, 'icon');
  return (
    <View style={[styles.container, { borderColor: border }]}>
      <Text style={{ color: text, fontWeight: '600' }}>Estimated fee</Text>
      <Text style={{ color: text, opacity: 0.85 }}>{props.loading ? 'Estimating…' : props.fee}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
});

