import { Stack } from 'expo-router';

export default function ProtectedLayout() {
  return (
    <Stack>
      <Stack.Screen name="unlock" options={{ headerShown: false }} />
      <Stack.Screen name="home" options={{ title: 'Wallet' }} />
      <Stack.Screen name="receive" options={{ title: 'Receive' }} />
      <Stack.Screen name="send" options={{ title: 'Send' }} />
      <Stack.Screen name="scanner" options={{ title: 'Scan' }} />
      <Stack.Screen name="transactions" options={{ title: 'Transactions' }} />
      <Stack.Screen name="transaction-details" options={{ title: 'Transaction' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
    </Stack>
  );
}

