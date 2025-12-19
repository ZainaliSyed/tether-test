import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Get started', headerShown: false }} />
      <Stack.Screen name="create" options={{ title: 'Create wallet', headerShown: false }} />
      <Stack.Screen name="import" options={{ title: 'Import wallet', headerShown: false }} />
    </Stack>
  );
}

