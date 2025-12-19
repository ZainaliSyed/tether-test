import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { PrimaryButton } from '@/components/ui/primary-button';

export default function OnboardingHome() {
  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Welcome</ThemedText>
        <ThemedText style={styles.subtitle}>
          Create a new wallet or import an existing seed phrase. Your seed phrase is stored securely
          on-device.
        </ThemedText>
      </View>

      <View style={styles.actions}>
        <PrimaryButton title="Create new wallet" onPress={() => router.push('/(onboarding)/create')} />
        <PrimaryButton title="Import seed phrase" onPress={() => router.push('/(onboarding)/import')} />
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    gap: 24,
  },
  header: {
    gap: 10,
  },
  subtitle: {
    opacity: 0.85,
  },
  actions: {
    gap: 12,
  },
});

