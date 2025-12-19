import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { WalletMeta } from '@/services/wdk/wallet';
import { useThemeColor } from '@/hooks/use-theme-color';
import { shortAddress } from '@/utils/format';

export function WalletSwitcher(props: {
  wallets: WalletMeta[];
  activeWalletId: string | null;
  onSelect: (walletId: string) => void;
  onManage?: () => void;
}) {
  const text = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');
  const border = useThemeColor({}, 'icon');

  const active = props.wallets.find((w) => w.id === props.activeWalletId) ?? props.wallets[0];
  if (!active) return null;

  return (
    <View style={[styles.container, { borderColor: border }]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.name, { color: text }]}>{active.name}</Text>
        <Text style={[styles.sub, { color: text, opacity: 0.75 }]}>
          {shortAddress(active.address)} • {active.chain}
        </Text>
      </View>
      <Pressable onPress={props.onManage} hitSlop={10}>
        <Text style={{ color: tint, fontWeight: '600' }}>Manage</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  name: { fontSize: 18, fontWeight: '700' },
  sub: { marginTop: 2 },
});

