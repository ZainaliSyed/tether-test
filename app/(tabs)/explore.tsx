import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { fetchTransactions, type TxItem } from '@/lib/indexer/api';
import { shortAddress } from '@/lib/utils/format';
import { getActiveWalletMeta, useWalletStore } from '@/lib/wallet/store';

export default function ActivityScreen() {
  const activeWallet = useWalletStore((s) => getActiveWalletMeta(s));
  const address = activeWallet?.address;
  const chain = activeWallet?.chain;

  const [txs, setTxs] = useState<TxItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!address || !chain) return;
    void (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetchTransactions({
          chain,
          address,
          limit: 25,
        });
        setTxs(res.transactions ?? []);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load transactions');
        setTxs([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [address, chain]);

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ThemedText type="title">Activity</ThemedText>
          <ThemedText style={{ opacity: 0.85 }}>
            Incoming / outgoing transactions (via Indexer API)
          </ThemedText>
        </View>

        {loading ? <ThemedText>Loading…</ThemedText> : null}
        {error ? <ThemedText style={{ opacity: 0.7 }}>{error}</ThemedText> : null}

        <View style={styles.list}>
          {txs.length === 0 && !loading ? (
            <ThemedText style={{ opacity: 0.85 }}>No transactions found.</ThemedText>
          ) : null}

          {txs.map((tx) => (
            <Pressable key={tx.hash} style={styles.row}>
              <View style={{ flex: 1, gap: 2 }}>
                <ThemedText type="defaultSemiBold">
                  {tx.direction ?? 'tx'} • {tx.amount ?? '—'} {tx.asset ?? ''}
                </ThemedText>
                <ThemedText style={{ opacity: 0.8 }}>
                  {shortAddress(tx.hash, 10, 8)}
                </ThemedText>
              </View>
              <ThemedText style={{ opacity: 0.75 }}>{tx.status ?? ''}</ThemedText>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 16, paddingBottom: 24 },
  header: { gap: 6 },
  list: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(120,120,120,0.35)',
  },
});
