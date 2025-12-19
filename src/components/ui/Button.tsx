import { Pressable, StyleSheet, Text, type PressableProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

type Props = PressableProps & {
  title: string;
  variant?: 'primary' | 'secondary';
};

export function Button({ title, variant = 'primary', style, ...rest }: Props) {
  const tint = useThemeColor({}, 'tint');
  const text = useThemeColor({}, 'text');
  const bg = variant === 'primary' ? tint : 'transparent';
  const border = variant === 'primary' ? 'transparent' : tint;
  const fg = variant === 'primary' ? '#fff' : text;

  return (
    <Pressable
      {...rest}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, borderColor: border, opacity: pressed ? 0.85 : 1 },
        style as never,
      ]}>
      <Text style={[styles.text, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
  },
});

