import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useThemeColor } from '@/hooks/use-theme-color';
import { CHAINS } from '@/services/wdk/chains';
import { useSessionStore } from '@/state/sessionStore';
import { useWalletStore } from '@/state/walletStore';
import { shortAddress } from '@/utils/format';

export default function SettingsScreen() {
  const text = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');
  const wallets = useWalletStore((s) => s.wallets);
  const activeWalletId = useWalletStore((s) => s.activeWalletId);
  const selectWallet = useWalletStore((s) => s.selectWallet);
  const deleteWallet = useWalletStore((s) => s.deleteWallet);

  const biometricsEnabled = useSessionStore((s) => s.biometricsEnabled);
  const setBiometricsEnabled = useSessionStore((s) => s.setBiometricsEnabled);
  const lock = useSessionStore((s) => s.lock);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, { color: text }]}>Settings</Text>

        <Card style={[styles.row, { gap: 12 }]}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ color: text, fontWeight: '800' }}>Biometric unlock</Text>
            <Text style={{ color: text, opacity: 0.75 }}>
              Require FaceID / TouchID / device biometrics to unlock.
            </Text>
          </View>
          <Switch value={biometricsEnabled} onValueChange={setBiometricsEnabled} />
        </Card>

        <Card style={{ gap: 10 }}>
          <Text style={{ color: text, fontWeight: '800' }}>Wallets</Text>
          <Text style={{ color: text, opacity: 0.75 }}>
            Select the active wallet, delete, or add another wallet.
          </Text>

          <View style={{ gap: 10 }}>
            {wallets.map((w) => {
              const active = w.id === activeWalletId;
              return (
                <Pressable
                  key={w.id}
                  onPress={() => selectWallet(w.id)}
                  style={[
                    styles.walletRow,
                    { borderColor: active ? tint : 'rgba(120,120,120,0.35)' },
                  ]}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ color: text, fontWeight: '700' }}>{w.name}</Text>
                    <Text style={{ color: text, opacity: 0.75 }}>
                      {CHAINS[w.chain].label} • {shortAddress(w.address)}
                    </Text>
                  </View>
                  <Pressable
                    hitSlop={10}
                    onPress={() => {
                      Alert.alert(
                        'Delete wallet',
                        'This removes the wallet from this device. Make sure you have your seed phrase backed up.',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          {
                            text: 'Delete',
                            style: 'destructive',
                            onPress: async () => {
                              await deleteWallet(w.id);
                            },
                          },
                        ]
                      );
                    }}>
                    <Text style={{ color: tint, fontWeight: '700' }}>Delete</Text>
                  </Pressable>
                </Pressable>
              );
            })}
          </View>

          <Button title="Add wallet" onPress={() => router.push('/(auth)/welcome')} />
        </Card>

        <Button
          title="Lock"
          variant="secondary"
          onPress={() => {
            lock();
            router.replace('/(protected)/unlock');
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 14, paddingBottom: 24 },
  title: { fontSize: 28, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
});

