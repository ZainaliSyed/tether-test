import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { authenticateBiometric, isBiometricsSupported } from '@/lib/security/biometrics';
import { useWalletStore } from '@/lib/wallet/store';

export default function UnlockScreen() {
  const wallets = useWalletStore((s) => s.wallets);
  const biometricsEnabled = useWalletStore((s) => s.biometricsEnabled);
  const unlock = useWalletStore((s) => s.unlock);

  const [supported, setSupported] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  const canUnlock = useMemo(() => wallets.length > 0, [wallets.length]);

  useEffect(() => {
    void (async () => {
      const ok = await isBiometricsSupported();
      setSupported(ok);
    })();
  }, []);

  const onUnlock = async () => {
    if (!canUnlock) return;
    if (!biometricsEnabled) {
      Alert.alert('Biometrics disabled', 'Enable biometrics to unlock this wallet app.');
      return;
    }
    if (supported === false) {
      Alert.alert('Biometrics unavailable', 'No enrolled biometrics found on this device.');
      return;
    }

    try {
      setBusy(true);
      const ok = await authenticateBiometric('Unlock wallet');
      if (!ok) return;
      unlock();
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Unlock failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.card}>
        <ThemedText type="title" style={styles.title}>
          Tether Wallet
        </ThemedText>
        <ThemedText style={styles.subtitle}>
          {supported === null
            ? 'Checking biometrics…'
            : supported
              ? 'Authenticate to unlock.'
              : 'Biometrics not available on this device.'}
        </ThemedText>

        <View style={styles.spacer} />

        <PrimaryButton
          title={busy ? 'Unlocking…' : 'Unlock'}
          onPress={onUnlock}
          disabled={busy || !canUnlock}
        />

        {busy ? <ActivityIndicator style={{ marginTop: 12 }} /> : null}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  card: {
    gap: 8,
  },
  title: {
    fontSize: 30,
    lineHeight: 34,
  },
  subtitle: {
    opacity: 0.85,
  },
  spacer: {
    height: 12,
  },
});

