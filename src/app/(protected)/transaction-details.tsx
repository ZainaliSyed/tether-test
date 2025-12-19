import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { Card } from '@/components/ui/Card';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function TransactionDetailsScreen() {
  const text = useThemeColor({}, 'text');
  const params = useLocalSearchParams<{ hash?: string }>();
  const hash = (params.hash ?? '').toString();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: text }]}>Transaction</Text>
      <Card style={{ gap: 8 }}>
        <Text style={{ color: text, fontWeight: '700' }}>Hash</Text>
        <Text selectable style={{ color: text, opacity: 0.85 }}>
          {hash || '—'}
        </Text>
        <Text style={{ color: text, opacity: 0.7 }}>
          Wire additional fields here once the Indexer “transaction by hash” endpoint is confirmed.
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '800' },
});

