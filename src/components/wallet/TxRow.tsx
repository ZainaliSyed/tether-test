import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';
import { shortAddress } from '@/utils/format';
import type { TxItem } from '@/services/indexer/transactions';

export function TxRow(props: { tx: TxItem; onPress?: () => void }) {
  const text = useThemeColor({}, 'text');
  const border = useThemeColor({}, 'icon');

  return (
    <Pressable onPress={props.onPress}>
      <View style={[styles.row, { borderColor: border }]}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: text, fontWeight: '700' }}>
            {props.tx.direction ?? 'tx'} • {props.tx.amount ?? '—'} {props.tx.asset ?? ''}
          </Text>
          <Text style={{ color: text, opacity: 0.75 }}>{shortAddress(props.tx.hash, 10, 8)}</Text>
        </View>
        <Text style={{ color: text, opacity: 0.7 }}>{props.tx.status ?? ''}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
});

