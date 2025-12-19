import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { Card } from '@/components/ui/Card';
import { useThemeColor } from '@/hooks/use-theme-color';
import { getTransactions, type TxItem } from '@/services/indexer/transactions';
import { TxRow } from '@/components/wallet/TxRow';
import { useSessionStore } from '@/state/sessionStore';
import { getActiveWallet, useWalletStore } from '@/state/walletStore';

export default function TransactionsScreen() {
  const text = useThemeColor({}, 'text');
  const unlocked = useSessionStore((s) => s.unlocked);
  const activeWallet = useWalletStore((s) => getActiveWallet(s));
  const address = activeWallet?.address;
  const chain = activeWallet?.chain;

  const [txs, setTxs] = useState<TxItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!unlocked) router.replace('/(protected)/unlock');
  }, [unlocked]);

  useEffect(() => {
    if (!address || !chain) return;
    void (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await getTransactions({
          chain,
          address,
          limit: 25,
        });
        setTxs(res.transactions ?? []);
      } catch (e) {
        setTxs([]);
        setError(e instanceof Error ? e.message : 'Failed to load transactions');
      } finally {
        setLoading(false);
      }
    })();
  }, [address, chain]);

  if (!unlocked || !activeWallet) return null;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Card style={{ gap: 8 }}>
          <Text style={{ color: text, fontWeight: '800', fontSize: 18 }}>Activity</Text>
          <Text style={{ color: text, opacity: 0.75 }}>
            Incoming / outgoing transactions (via Indexer API)
          </Text>
          {loading ? <Text style={{ color: text }}>Loading…</Text> : null}
          {error ? <Text style={{ color: text, opacity: 0.7 }}>{error}</Text> : null}
        </Card>

        <View style={{ gap: 10 }}>
          {txs.length === 0 && !loading ? (
            <Text style={{ color: text, opacity: 0.8 }}>No transactions found.</Text>
          ) : null}
          {txs.map((tx) => (
            <TxRow
              key={tx.hash}
              tx={tx}
              onPress={() =>
                router.push({ pathname: '/(protected)/transaction-details', params: { hash: tx.hash } })
              }
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 14, paddingBottom: 24 },
});

