import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { toast } from '@/components/ui/Toast';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useSessionStore } from '@/state/sessionStore';
import { useWalletStore } from '@/state/walletStore';
import { createMnemonic } from '@/utils/validation';

export default function CreateWalletScreen() {
  const text = useThemeColor({}, 'text');
  const createWalletFromMnemonic = useWalletStore((s) => s.createWalletFromMnemonic);
  const unlock = useSessionStore((s) => s.unlock);

  const [walletName, setWalletName] = useState('');
  const [mnemonic, setMnemonic] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMnemonic(createMnemonic(12));
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: text }]}>Create wallet</Text>
        <Text style={{ color: text, opacity: 0.8 }}>
          Write down your seed phrase and keep it offline. Anyone with this phrase can control your
          funds.
        </Text>

        <Card style={{ gap: 10 }}>
          <Text style={{ color: text, fontWeight: '700' }}>Wallet name (optional)</Text>
          <Input value={walletName} onChangeText={setWalletName} placeholder="My wallet" />
        </Card>

        <Card style={{ gap: 10 }}>
          <Text style={{ color: text, fontWeight: '700' }}>Seed phrase</Text>
          <Input
            value={mnemonic}
            editable={false}
            multiline
            textAlignVertical="top"
            style={{ minHeight: 96 }}
          />
          <Button
            title="Copy seed phrase"
            onPress={async () => {
              await Clipboard.setStringAsync(mnemonic);
              toast('Copied', 'Seed phrase copied to clipboard.');
            }}
          />
        </Card>

        <Card style={[styles.row, { gap: 12 }]}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: text, fontWeight: '700' }}>I have backed up my seed phrase</Text>
            <Text style={{ color: text, opacity: 0.8 }}>
              You will need it to restore your wallet.
            </Text>
          </View>
          <Switch value={confirmed} onValueChange={setConfirmed} />
        </Card>

        <Button
          title={busy ? 'Creating…' : 'Create wallet'}
          disabled={busy || !confirmed}
          onPress={async () => {
            try {
              setBusy(true);
              await createWalletFromMnemonic({ mnemonic, name: walletName || undefined, chain: 'ethereum' });
              unlock();
              router.replace('/(protected)/home');
            } catch (e) {
              toast('Create failed', e instanceof Error ? e.message : 'Unknown error');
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
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});

