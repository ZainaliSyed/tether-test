import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { TextField } from '@/components/ui/text-field';
import { isValidMnemonic } from '@/lib/wallet/mnemonic';
import { useWalletStore } from '@/lib/wallet/store';

export default function ImportWalletScreen() {
  const createWalletFromMnemonic = useWalletStore((s) => s.createWalletFromMnemonic);
  const unlock = useWalletStore((s) => s.unlock);

  const [walletName, setWalletName] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [busy, setBusy] = useState(false);

  const valid = useMemo(() => (mnemonic.trim().length ? isValidMnemonic(mnemonic) : false), [mnemonic]);

  const onImport = async () => {
    if (!valid) {
      Alert.alert('Invalid seed phrase', 'Please enter a valid BIP-39 seed phrase.');
      return;
    }
    try {
      setBusy(true);
      await createWalletFromMnemonic({ mnemonic, name: walletName || undefined, chain: 'ethereum' });
      unlock();
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Import failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ThemedText type="title">Import wallet</ThemedText>
        <ThemedText style={styles.subtitle}>
          Paste your existing seed phrase below. It will be stored securely on-device.
        </ThemedText>

        <View style={styles.block}>
          <ThemedText type="defaultSemiBold">Wallet name (optional)</ThemedText>
          <TextField value={walletName} onChangeText={setWalletName} placeholder="Imported wallet" />
        </View>

        <View style={styles.block}>
          <ThemedText type="defaultSemiBold">Seed phrase</ThemedText>
          <TextField
            value={mnemonic}
            onChangeText={setMnemonic}
            placeholder="twelve words separated by spaces…"
            multiline
            autoCapitalize="none"
            autoCorrect={false}
            textAlignVertical="top"
            style={{ minHeight: 110 }}
          />
          <ThemedText style={{ opacity: 0.8 }}>
            Status: {mnemonic.trim().length === 0 ? '—' : valid ? 'Valid' : 'Invalid'}
          </ThemedText>
        </View>

        <PrimaryButton title={busy ? 'Importing…' : 'Import'} onPress={onImport} disabled={busy || !valid} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 16, paddingBottom: 24 },
  subtitle: { opacity: 0.85 },
  block: { gap: 8 },
});

