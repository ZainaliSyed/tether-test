import { Redirect } from 'expo-router';

import { useWalletStore } from '@/lib/wallet/store';

export default function Index() {
  const hydrated = useWalletStore((s) => s.hydrated);
  const wallets = useWalletStore((s) => s.wallets);
  const isUnlocked = useWalletStore((s) => s.isUnlocked);

  if (!hydrated) return null;

  if (wallets.length === 0) return <Redirect href="/(onboarding)" />;

  if (!isUnlocked) return <Redirect href="/(auth)/unlock" />;

  return <Redirect href="/(tabs)" />;
}

