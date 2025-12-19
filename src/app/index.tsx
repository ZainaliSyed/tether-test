import { Redirect } from 'expo-router';

import { useSessionStore } from '@/state/sessionStore';
import { useWalletStore } from '@/state/walletStore';

export default function Index() {
  const hydrated = useSessionStore((s) => s.hydrated);
  const wallets = useWalletStore((s) => s.wallets);
  const unlocked = useSessionStore((s) => s.unlocked);

  if (!hydrated) return null;

  if (wallets.length === 0) return <Redirect href="/(auth)/welcome" />;
  if (!unlocked) return <Redirect href="/(protected)/unlock" />;
  return <Redirect href="/(protected)/home" />;
}

