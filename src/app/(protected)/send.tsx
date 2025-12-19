import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { toast } from '@/components/ui/Toast';
import { FeeSelector } from '@/components/wallet/FeeSelector';
import { useThemeColor } from '@/hooks/use-theme-color';
import { estimateFees, sendTransaction } from '@/services/wdk/signing';
import { useSessionStore } from '@/state/sessionStore';
import { getActiveWallet, useWalletStore } from '@/state/walletStore';
import { isValidEvmAddress } from '@/utils/validation';

export default function SendScreen() {
  const params = useLocalSearchParams<{ to?: string }>();
  const text = useThemeColor({}, 'text');

  const unlocked = useSessionStore((s) => s.unlocked);
  const activeWallet = useWalletStore((s) => getActiveWallet(s));

  const [to, setTo] = useState((params.to ?? '').toString());
  const [amount, setAmount] = useState('');
  const [fee, setFee] = useState('—');
  const [estimating, setEstimating] = useState(false);
  const [sending, setSending] = useState(false);

  const validTo = useMemo(() => (to.trim().length ? isValidEvmAddress(to) : false), [to]);
  const validAmount = useMemo(() => Number(amount) > 0, [amount]);

  useEffect(() => {
    if (!unlocked) router.replace('/(protected)/unlock');
  }, [unlocked]);

  useEffect(() => {
    if (!activeWallet || !validTo || !validAmount) {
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

  if (!unlocked || !activeWallet) return null;

  const onSend = async () => {
    if (!validTo) return toast('Invalid address', 'Please enter a valid destination address.');
    if (!validAmount) return toast('Invalid amount', 'Please enter an amount greater than 0.');

    Alert.alert('Confirm send', `Send ${amount} to ${to.trim()}?`, [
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
            toast('Submitted', res.txHash);
            router.back();
          } catch (e) {
            toast('Send failed', e instanceof Error ? e.message : 'Unknown error');
          } finally {
            setSending(false);
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: text }]}>Send</Text>

        <Card style={{ gap: 10 }}>
          <Text style={{ color: text, fontWeight: '700' }}>To</Text>
          <Input
            value={to}
            onChangeText={setTo}
            placeholder="0x… or scan QR"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Button title="Scan QR" onPress={() => router.push('/(protected)/scanner')} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="My address" variant="secondary" onPress={() => router.push('/(protected)/receive')} />
            </View>
          </View>
          <Text style={{ color: text, opacity: 0.75 }}>
            Status: {to.trim().length === 0 ? '—' : validTo ? 'Valid' : 'Invalid'}
          </Text>
        </Card>

        <Card style={{ gap: 10 }}>
          <Text style={{ color: text, fontWeight: '700' }}>Amount</Text>
          <Input value={amount} onChangeText={setAmount} placeholder="0.0" keyboardType="decimal-pad" />
        </Card>

        <FeeSelector fee={fee} loading={estimating} />

        <Text style={{ color: text, opacity: 0.65 }}>
          Fee estimation + broadcasting should be wired via Tether WDK in `src/services/wdk/*`.
        </Text>

        <Button title={sending ? 'Sending…' : 'Send'} disabled={sending || !validTo || !validAmount} onPress={onSend} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 16, paddingBottom: 24 },
  title: { fontSize: 28, fontWeight: '800' },
});

