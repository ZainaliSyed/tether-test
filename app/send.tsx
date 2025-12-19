import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { isAddress } from 'ethers';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextField } from '@/components/ui/text-field';
import { estimateFees, sendTransaction } from '@/lib/wdk';
import { getActiveWalletMeta, useWalletStore } from '@/lib/wallet/store';

export default function SendScreen() {
  const params = useLocalSearchParams<{ to?: string }>();
  const activeWallet = useWalletStore((s) => getActiveWalletMeta(s));

  const [to, setTo] = useState((params.to ?? '').toString());
  const [amount, setAmount] = useState('');
  const [fee, setFee] = useState<string>('—');
  const [estimating, setEstimating] = useState(false);
  const [sending, setSending] = useState(false);

  const validTo = useMemo(() => (to.trim().length ? isAddress(to.trim()) : false), [to]);
  const validAmount = useMemo(() => Number(amount) > 0, [amount]);

  useEffect(() => {
    if (!activeWallet) return;
    if (!validTo || !validAmount) {
      setFee('—');
      return;
    }
    void (async () => {
      try {
        setEstimating(true);
        const res = await estimateFees({
          chain: activeWallet.chain,
          from: activeWallet.address,
          to: to.trim(),
          amount,
        });
        setFee(res.networkFee);
      } catch {
        setFee('—');
      } finally {
        setEstimating(false);
      }
    })();
  }, [activeWallet, amount, to, validAmount, validTo]);

  const onSend = async () => {
    if (!activeWallet) return;
    if (!validTo) {
      Alert.alert('Invalid address', 'Please enter a valid destination address.');
      return;
    }
    if (!validAmount) {
      Alert.alert('Invalid amount', 'Please enter an amount greater than 0.');
      return;
    }

    Alert.alert('Confirm send', `Send ${amount} from ${activeWallet.address} to ${to.trim()}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Send',
        style: 'destructive',
        onPress: async () => {
          try {
            setSending(true);
            const res = await sendTransaction({
              chain: activeWallet.chain,
              from: activeWallet.address,
              to: to.trim(),
              amount,
            });
            Alert.alert('Sent', `Transaction submitted: ${res.txHash}`);
            router.back();
          } catch (e) {
            Alert.alert('Send failed', e instanceof Error ? e.message : 'Unknown error');
          } finally {
            setSending(false);
          }
        },
      },
    ]);
  };

  if (!activeWallet) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>No active wallet.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedText type="title">Send</ThemedText>

        <View style={styles.block}>
          <ThemedText type="defaultSemiBold">To</ThemedText>
          <TextField
            value={to}
            onChangeText={setTo}
            placeholder="0x… or scan QR"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <PrimaryButton title="Scan QR" onPress={() => router.push('/scan')} />
            </View>
            <View style={{ flex: 1 }}>
              <PrimaryButton title="Receive (my address)" onPress={() => router.push('/receive')} />
            </View>
          </View>
          <ThemedText style={{ opacity: 0.8 }}>Status: {to.trim().length === 0 ? '—' : validTo ? 'Valid' : 'Invalid'}</ThemedText>
        </View>

        <View style={styles.block}>
          <ThemedText type="defaultSemiBold">Amount</ThemedText>
          <TextField
            value={amount}
            onChangeText={setAmount}
            placeholder="0.0"
            keyboardType="decimal-pad"
          />
        </View>

        <View style={styles.block}>
          <ThemedText type="defaultSemiBold">Estimated network fee</ThemedText>
          <ThemedText style={{ opacity: 0.9 }}>{estimating ? 'Estimating…' : fee}</ThemedText>
          <ThemedText style={{ opacity: 0.7 }}>
            Fee estimation + broadcasting should be wired via Tether WDK in `lib/wdk/index.ts`.
          </ThemedText>
        </View>

        <PrimaryButton title={sending ? 'Sending…' : 'Send'} onPress={onSend} disabled={sending || !validTo || !validAmount} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 16, paddingBottom: 24 },
  block: { gap: 8 },
});

