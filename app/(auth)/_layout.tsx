import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen name="unlock" options={{ title: 'Unlock', headerShown: false }} />
    </Stack>
  );
}

