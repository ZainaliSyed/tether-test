import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextField } from '@/components/ui/text-field';
import { createNewMnemonic } from '@/lib/wallet/mnemonic';
import { useWalletStore } from '@/lib/wallet/store';

export default function CreateWalletScreen() {
  const createWalletFromMnemonic = useWalletStore((s) => s.createWalletFromMnemonic);
  const unlock = useWalletStore((s) => s.unlock);

  const [walletName, setWalletName] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMnemonic(createNewMnemonic(12));
  }, []);

  const onCopy = async () => {
    await Clipboard.setStringAsync(mnemonic);
    Alert.alert('Copied', 'Seed phrase copied to clipboard.');
  };

  const onCreate = async () => {
    if (!confirmed) {
      Alert.alert('Confirm backup', 'Please confirm you backed up your seed phrase.');
      return;
    }
    try {
      setBusy(true);
      await createWalletFromMnemonic({ mnemonic, name: walletName || undefined, chain: 'ethereum' });
      unlock();
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Create wallet failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedText type="title">Create wallet</ThemedText>
        <ThemedText style={styles.subtitle}>
          Write down your seed phrase and keep it offline. Anyone with this phrase can control your
          funds.
        </ThemedText>

        <View style={styles.block}>
          <ThemedText type="defaultSemiBold">Wallet name (optional)</ThemedText>
          <TextField value={walletName} onChangeText={setWalletName} placeholder="My wallet" />
        </View>

        <View style={styles.block}>
          <ThemedText type="defaultSemiBold">Seed phrase</ThemedText>
          <TextField
            value={mnemonic}
            editable={false}
            multiline
            style={{ minHeight: 84 }}
            textAlignVertical="top"
          />
          <PrimaryButton title="Copy seed phrase" onPress={onCopy} />
        </View>

        <View style={[styles.block, styles.row]}>
          <View style={{ flex: 1 }}>
            <ThemedText type="defaultSemiBold">I have securely backed up my seed phrase</ThemedText>
            <ThemedText style={{ opacity: 0.85 }}>
              You will need it to restore your wallet.
            </ThemedText>
          </View>
          <Switch value={confirmed} onValueChange={setConfirmed} />
        </View>

        <PrimaryButton title={busy ? 'Creating…' : 'Create wallet'} onPress={onCreate} disabled={busy} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 16, paddingBottom: 24 },
  subtitle: { opacity: 0.85 },
  block: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});

