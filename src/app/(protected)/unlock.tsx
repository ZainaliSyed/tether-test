import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { toast } from '@/components/ui/Toast';
import { useThemeColor } from '@/hooks/use-theme-color';
import { authenticateBiometric, isBiometricSupported } from '@/security/biometric';
import { useSessionStore } from '@/state/sessionStore';
import { useWalletStore } from '@/state/walletStore';

export default function UnlockScreen() {
  const text = useThemeColor({}, 'text');
  const wallets = useWalletStore((s) => s.wallets);
  const biometricsEnabled = useSessionStore((s) => s.biometricsEnabled);
  const unlock = useSessionStore((s) => s.unlock);

  const [supported, setSupported] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => setSupported(await isBiometricSupported()))();
  }, []);

  const onUnlock = async () => {
    if (wallets.length === 0) {
      router.replace('/(auth)/welcome');
      return;
    }

    try {
      setBusy(true);

      if (biometricsEnabled) {
        if (supported === false) {
          toast('Biometrics unavailable', 'No enrolled biometrics found on this device.');
          return;
        }
        const ok = await authenticateBiometric('Unlock wallet');
        if (!ok) return;
      }

      unlock();
      router.replace('/(protected)/home');
    } catch (e) {
      toast('Unlock failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={{ gap: 10 }}>
        <Text style={[styles.title, { color: text }]}>Unlock</Text>
        <Text style={{ color: text, opacity: 0.8 }}>
          {biometricsEnabled
            ? supported === null
              ? 'Checking biometrics…'
              : 'Authenticate to access your wallet.'
            : 'Biometrics are disabled in Settings.'}
        </Text>
      </View>

      <View style={{ height: 14 }} />

      <Button title={busy ? 'Unlocking…' : 'Unlock'} disabled={busy} onPress={onUnlock} />
      {busy ? <ActivityIndicator style={{ marginTop: 12 }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 34, fontWeight: '800' },
});

