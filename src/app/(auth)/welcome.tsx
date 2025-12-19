import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { Button } from '@/components/ui/Button';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function WelcomeScreen() {
  const text = useThemeColor({}, 'text');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: text }]}>Welcome</Text>
        <Text style={[styles.subtitle, { color: text, opacity: 0.8 }]}>
          Create a new wallet or import an existing seed phrase. Seed phrases are stored securely
          on-device.
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title="Create new wallet" onPress={() => router.push('/(auth)/create-wallet')} />
        <Button
          title="Import seed phrase"
          variant="secondary"
          onPress={() => router.push('/(auth)/import-wallet')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', gap: 24 },
  header: { gap: 10 },
  title: { fontSize: 34, fontWeight: '800' },
  subtitle: { fontSize: 16, lineHeight: 22 },
  actions: { gap: 12 },
});

