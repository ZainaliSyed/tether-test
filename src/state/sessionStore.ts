import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type SessionState = {
  hydrated: boolean;
  unlocked: boolean;
  biometricsEnabled: boolean;

  setHydrated: (hydrated: boolean) => void;
  setBiometricsEnabled: (enabled: boolean) => void;
  lock: () => void;
  unlock: () => void;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      hydrated: false,
      unlocked: false,
      biometricsEnabled: true,

      setHydrated: (hydrated) => set({ hydrated }),
      setBiometricsEnabled: (enabled) => set({ biometricsEnabled: enabled }),
      lock: () => set({ unlocked: false }),
      unlock: () => set({ unlocked: true }),
    }),
    {
      name: 'tether_wallet_session',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ biometricsEnabled: s.biometricsEnabled }),
      onRehydrateStorage: () => (state) => {
        state?.lock(); // always require unlock after cold start
        state?.setHydrated(true);
      },
    }
  )
);

