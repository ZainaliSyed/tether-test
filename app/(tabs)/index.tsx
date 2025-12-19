import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { fetchBalances } from '@/lib/indexer/api';
import { shortAddress } from '@/lib/utils/format';
import { getActiveWalletMeta, useWalletStore } from '@/lib/wallet/store';

export default function HomeScreen() {
  const activeWallet = useWalletStore((s) => getActiveWalletMeta(s));
  const address = activeWallet?.address;
  const chain = activeWallet?.chain;
  const lock = useWalletStore((s) => s.lock);

  const [balanceLine, setBalanceLine] = useState<string>('—');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!address || !chain) return;
    void (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetchBalances({ chain, address });
        const first = res.balances?.[0];
        setBalanceLine(first ? `${first.amount} ${first.symbol ?? first.asset}` : '0');
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load balances');
        setBalanceLine('—');
      } finally {
        setLoading(false);
      }
    })();
  }, [address, chain]);

  if (!activeWallet) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>No wallet found.</ThemedText>
        <View style={{ height: 12 }} />
        <PrimaryButton title="Get started" onPress={() => router.replace('/(onboarding)')} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <ThemedText type="title">{activeWallet.name}</ThemedText>
          <ThemedText style={{ opacity: 0.85 }}>{shortAddress(activeWallet.address)}</ThemedText>
        </View>

        <View style={styles.card}>
          <ThemedText type="defaultSemiBold">Balances</ThemedText>
          <ThemedText style={{ opacity: 0.9 }}>
            {loading ? 'Loading…' : balanceLine}
          </ThemedText>
          {error ? <ThemedText style={{ opacity: 0.7 }}>{error}</ThemedText> : null}
        </View>

        <View style={styles.actions}>
          <PrimaryButton title="Receive (QR)" onPress={() => router.push('/receive')} />
          <PrimaryButton title="Send" onPress={() => router.push('/send')} />
          <PrimaryButton title="Scan QR" onPress={() => router.push('/scan')} />
          <PrimaryButton title="Wallets" onPress={() => router.push('/wallets')} />
          <PrimaryButton
            title="Lock"
            onPress={() => {
              lock();
              router.replace('/(auth)/unlock');
            }}
          />
        </View>

        <ThemedText style={{ opacity: 0.7 }}>
          Tip: Configure the Indexer base URL in `.env` using `EXPO_PUBLIC_TETHER_INDEXER_BASE_URL`.
        </ThemedText>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 16, paddingBottom: 24 },
  header: { gap: 4 },
  card: {
    gap: 8,
    padding: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(120,120,120,0.35)',
  },
  actions: { gap: 10 },
});
