import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { WalletSwitcher } from '@/components/wallet/WalletSwitcher';
import { BalanceHeader } from '@/components/wallet/BalanceHeader';
import { AddressPill } from '@/components/wallet/AddressPill';
import { useThemeColor } from '@/hooks/use-theme-color';
import { getBalances } from '@/services/indexer/balances';
import { useSessionStore } from '@/state/sessionStore';
import { getActiveWallet, useWalletStore } from '@/state/walletStore';

export default function HomeScreen() {
  const text = useThemeColor({}, 'text');
  const wallets = useWalletStore((s) => s.wallets);
  const activeWallet = useWalletStore((s) => getActiveWallet(s));
  const unlocked = useSessionStore((s) => s.unlocked);

  const [balanceLine, setBalanceLine] = useState('—');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const address = activeWallet?.address;
  const chain = activeWallet?.chain;

  const canShow = useMemo(() => unlocked && !!activeWallet, [unlocked, activeWallet]);

  useEffect(() => {
    if (!unlocked) {
      router.replace('/(protected)/unlock');
    }
  }, [unlocked]);

  useEffect(() => {
    if (!address || !chain) return;
    void (async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await getBalances({ chain, address });
        const first = res.balances?.[0];
        setBalanceLine(first ? `${first.amount} ${first.symbol ?? first.asset}` : '0');
      } catch (e) {
        setBalanceLine('—');
        setError(e instanceof Error ? e.message : 'Failed to load balances');
      } finally {
        setLoading(false);
      }
    })();
  }, [address, chain]);

  if (!canShow) return null;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <WalletSwitcher
          wallets={wallets}
          activeWalletId={activeWallet?.id ?? null}
          onSelect={() => {}}
          onManage={() => router.push('/(protected)/settings')}
        />

        {address ? <AddressPill address={address} /> : null}

        <Card style={{ gap: 8 }}>
          <BalanceHeader value={balanceLine} loading={loading} subtitle={error ?? undefined} />
          <Text style={{ color: text, opacity: 0.65 }}>
            Balances are loaded via the Indexer API (configure env vars).
          </Text>
        </Card>

        <View style={styles.actions}>
          <Button title="Receive" onPress={() => router.push('/(protected)/receive')} />
          <Button title="Send" onPress={() => router.push('/(protected)/send')} />
          <Button title="Scan QR" onPress={() => router.push('/(protected)/scanner')} />
          <Button title="Transactions" onPress={() => router.push('/(protected)/transactions')} />
          <Button title="Settings" variant="secondary" onPress={() => router.push('/(protected)/settings')} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 14, paddingBottom: 24 },
  actions: { gap: 10, marginTop: 4 },
});

