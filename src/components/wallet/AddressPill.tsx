import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';

import { useThemeColor } from '@/hooks/use-theme-color';
import { shortAddress } from '@/utils/format';
import { toast } from '@/components/ui/Toast';

export function AddressPill(props: { address: string }) {
  const border = useThemeColor({}, 'icon');
  const text = useThemeColor({}, 'text');
  const tint = useThemeColor({}, 'tint');

  return (
    <Pressable
      onPress={async () => {
        await Clipboard.setStringAsync(props.address);
        toast('Copied', 'Address copied to clipboard.');
      }}>
      <View style={[styles.container, { borderColor: border }]}>
        <Text style={[styles.value, { color: text }]}>{shortAddress(props.address)}</Text>
        <Text style={{ color: tint, fontWeight: '600' }}>Copy</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  value: { fontWeight: '600' },
});

