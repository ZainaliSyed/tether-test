import { Pressable, StyleSheet, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useThemeColor } from '@/hooks/use-theme-color';

type Props = PressableProps & {
  title: string;
};

export function PrimaryButton({ title, style, ...rest }: Props) {
  const backgroundColor = useThemeColor({}, 'tint');
  const textColor = '#fff';

  return (
    <Pressable
      {...rest}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor, opacity: pressed ? 0.85 : 1 },
        style as never,
      ]}>
      <ThemedText style={[styles.text, { color: textColor }]} type="defaultSemiBold">
        {title}
      </ThemedText>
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
  },
  text: {
    fontSize: 16,
  },
});

