import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { useWalletStore } from '@/lib/wallet/store';
import { shortAddress } from '@/lib/utils/format';

export default function WalletsScreen() {
  const wallets = useWalletStore((s) => s.wallets);
  const activeWalletId = useWalletStore((s) => s.activeWalletId);
  const selectWallet = useWalletStore((s) => s.selectWallet);
  const deleteWallet = useWalletStore((s) => s.deleteWallet);

  const onDelete = (walletId: string) => {
    Alert.alert('Delete wallet', 'This removes the wallet from this device. Make sure you have your seed phrase backed up.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteWallet(walletId);
        },
      },
    ]);
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <ThemedText type="title">Wallets</ThemedText>
          <ThemedText style={{ opacity: 0.85 }}>Switch between wallets or add a new one.</ThemedText>
        </View>

        <View style={styles.list}>
          {wallets.map((w) => {
            const active = w.id === activeWalletId;
            return (
              <Pressable
                key={w.id}
                onPress={() => selectWallet(w.id)}
                style={[styles.row, active ? styles.rowActive : null]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <ThemedText type="defaultSemiBold">{w.name}</ThemedText>
                  <ThemedText style={{ opacity: 0.8 }}>
                    {w.chain} • {shortAddress(w.address)}
                  </ThemedText>
                </View>
                <Pressable onPress={() => onDelete(w.id)} hitSlop={10}>
                  <ThemedText type="link">Delete</ThemedText>
                </Pressable>
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton title="Add wallet" onPress={() => router.push('/(onboarding)')} />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  content: { gap: 16, paddingBottom: 24 },
  header: { gap: 8 },
  list: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(120,120,120,0.35)',
  },
  rowActive: {
    borderColor: 'rgba(10,126,164,0.9)',
  },
});

