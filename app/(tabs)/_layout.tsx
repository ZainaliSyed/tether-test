import { Redirect, Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useWalletStore } from '@/lib/wallet/store';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const hydrated = useWalletStore((s) => s.hydrated);
  const wallets = useWalletStore((s) => s.wallets);
  const isUnlocked = useWalletStore((s) => s.isUnlocked);

  if (!hydrated) return null;
  if (wallets.length === 0) return <Redirect href="/(onboarding)" />;
  if (!isUnlocked) return <Redirect href="/(auth)/unlock" />;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Activity',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="list.bullet" color={color} />,
        }}
      />
    </Tabs>
  );
}
