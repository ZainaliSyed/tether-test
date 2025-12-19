import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export function TextField(props: TextInputProps) {
  const borderColor = useThemeColor({}, 'icon');
  const textColor = useThemeColor({}, 'text');
  const placeholderTextColor = useThemeColor({}, 'icon');

  return (
    <View style={[styles.container, { borderColor }]}>
      <TextInput
        {...props}
        style={[styles.input, { color: textColor }, props.style]}
        placeholderTextColor={placeholderTextColor}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: {
    fontSize: 16,
    minHeight: 22,
  },
});

