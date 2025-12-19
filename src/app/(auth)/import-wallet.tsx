import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { toast } from '@/components/ui/Toast';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useSessionStore } from '@/state/sessionStore';
import { useWalletStore } from '@/state/walletStore';
import { isValidMnemonic } from '@/utils/validation';

export default function ImportWalletScreen() {
  const text = useThemeColor({}, 'text');
  const createWalletFromMnemonic = useWalletStore((s) => s.createWalletFromMnemonic);
  const unlock = useSessionStore((s) => s.unlock);

  const [walletName, setWalletName] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [busy, setBusy] = useState(false);

  const valid = useMemo(() => (mnemonic.trim().length ? isValidMnemonic(mnemonic) : false), [mnemonic]);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: text }]}>Import wallet</Text>
        <Text style={{ color: text, opacity: 0.8 }}>
          Paste your existing seed phrase below. It will be stored securely on-device.
        </Text>

        <Card style={{ gap: 10 }}>
          <Text style={{ color: text, fontWeight: '700' }}>Wallet name (optional)</Text>
          <Input value={walletName} onChangeText={setWalletName} placeholder="Imported wallet" />
        </Card>

        <Card style={{ gap: 10 }}>
          <Text style={{ color: text, fontWeight: '700' }}>Seed phrase</Text>
          <Input
            value={mnemonic}
            onChangeText={setMnemonic}
            placeholder="twelve words separated by spaces…"
            multiline
            autoCapitalize="none"
            autoCorrect={false}
            textAlignVertical="top"
            style={{ minHeight: 120 }}
          />
          <Text style={{ color: text, opacity: 0.75 }}>
            Status: {mnemonic.trim().length === 0 ? '—' : valid ? 'Valid' : 'Invalid'}
          </Text>
        </Card>

        <Button
          title={busy ? 'Importing…' : 'Import'}
          disabled={busy || !valid}
          onPress={async () => {
            if (!valid) return;
            try {
              setBusy(true);
              await createWalletFromMnemonic({ mnemonic, name: walletName || undefined, chain: 'ethereum' });
              unlock();
              router.replace('/(protected)/home');
            } catch (e) {
              toast('Import failed', e instanceof Error ? e.message : 'Unknown error');
            } finally {
              setBusy(false);
            }
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 16, paddingBottom: 24 },
  title: { fontSize: 32, fontWeight: '800' },
});

