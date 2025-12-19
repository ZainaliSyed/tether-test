import { Alert, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import QRCode from 'react-native-qrcode-svg';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';
import { getActiveWalletMeta, useWalletStore } from '@/lib/wallet/store';
import { shortAddress } from '@/lib/utils/format';

export default function ReceiveScreen() {
  const activeWallet = useWalletStore((s) => getActiveWalletMeta(s));

  if (!activeWallet) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>No active wallet.</ThemedText>
      </ThemedView>
    );
  }

  const onCopy = async () => {
    await Clipboard.setStringAsync(activeWallet.address);
    Alert.alert('Copied', 'Address copied to clipboard.');
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.card}>
        <ThemedText type="title">Receive</ThemedText>
        <ThemedText style={{ opacity: 0.85 }}>
          {activeWallet.name} • {shortAddress(activeWallet.address)}
        </ThemedText>

        <View style={styles.qrWrap}>
          <QRCode value={activeWallet.address} size={220} />
        </View>

        <ThemedText type="defaultSemiBold">Address</ThemedText>
        <ThemedText selectable style={styles.mono}>
          {activeWallet.address}
        </ThemedText>

        <PrimaryButton title="Copy address" onPress={onCopy} />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  card: { gap: 10 },
  qrWrap: { alignItems: 'center', paddingVertical: 10 },
  mono: { opacity: 0.9 },
});

