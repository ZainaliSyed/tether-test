import { StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import * as Clipboard from 'expo-clipboard';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';
import { useThemeColor } from '@/hooks/use-theme-color';
import { useSessionStore } from '@/state/sessionStore';
import { getActiveWallet, useWalletStore } from '@/state/walletStore';

export default function ReceiveScreen() {
  const text = useThemeColor({}, 'text');
  const unlocked = useSessionStore((s) => s.unlocked);
  const activeWallet = useWalletStore((s) => getActiveWallet(s));

  if (!unlocked || !activeWallet) return null;

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: text }]}>Receive</Text>

      <Card style={{ gap: 12 }}>
        <Text style={{ color: text, fontWeight: '700' }}>Address</Text>
        <View style={{ alignItems: 'center', paddingVertical: 6 }}>
          <QRCode value={activeWallet.address} size={230} />
        </View>
        <Text selectable style={{ color: text, opacity: 0.9 }}>
          {activeWallet.address}
        </Text>
        <Button
          title="Copy address"
          onPress={async () => {
            await Clipboard.setStringAsync(activeWallet.address);
            toast('Copied', 'Address copied to clipboard.');
          }}
        />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 14 },
  title: { fontSize: 28, fontWeight: '800' },
});

