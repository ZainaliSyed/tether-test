import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import { AsyncStorage } from '@/lib/storage/async';
import { secureDelete, secureSet } from '@/lib/storage/secure';
import { createId } from '@/lib/utils/id';
import { deriveEthereumAddressFromMnemonic } from '@/lib/wallet/derive';
import type { SupportedChain, WalletMeta } from '@/lib/wallet/types';

const MNEMONIC_KEY_PREFIX = 'wallet_mnemonic_';

function mnemonicKey(walletId: string) {
  return `${MNEMONIC_KEY_PREFIX}${walletId}`;
}

type PersistedState = {
  wallets: WalletMeta[];
  activeWalletId: string | null;
  biometricsEnabled: boolean;
};

type WalletStore = PersistedState & {
  hydrated: boolean;
  isUnlocked: boolean;

  setHydrated: (hydrated: boolean) => void;
  setBiometricsEnabled: (enabled: boolean) => void;
  lock: () => void;
  unlock: () => void;

  selectWallet: (walletId: string) => void;
  deleteWallet: (walletId: string) => Promise<void>;

  createWalletFromMnemonic: (args: {
    mnemonic: string;
    name?: string;
    chain?: SupportedChain;
  }) => Promise<WalletMeta>;
};

export const useWalletStore = create<WalletStore>()(
  persist(
    (set, get) => ({
      hydrated: false,
      isUnlocked: false,

      wallets: [],
      activeWalletId: null,
      biometricsEnabled: true,

      setHydrated: (hydrated) => set({ hydrated }),
      setBiometricsEnabled: (enabled) => set({ biometricsEnabled: enabled }),
      lock: () => set({ isUnlocked: false }),
      unlock: () => set({ isUnlocked: true }),

      selectWallet: (walletId) => set({ activeWalletId: walletId }),

      deleteWallet: async (walletId) => {
        const { wallets, activeWalletId } = get();
        const nextWallets = wallets.filter((w) => w.id !== walletId);
        await secureDelete(mnemonicKey(walletId));
        set({
          wallets: nextWallets,
          activeWalletId:
            activeWalletId === walletId ? (nextWallets[0]?.id ?? null) : activeWalletId,
        });
      },

      createWalletFromMnemonic: async ({ mnemonic, name, chain = 'ethereum' }) => {
        const id = createId('wallet');
        const createdAt = new Date().toISOString();

        let address: string;
        switch (chain) {
          case 'ethereum':
            address = deriveEthereumAddressFromMnemonic(mnemonic);
            break;
          default:
            // Exhaustive guard for future chains.
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            ((_: never) => _)(chain);
            throw new Error(`Unsupported chain: ${chain}`);
        }

        const meta: WalletMeta = {
          id,
          name: name?.trim() || `Wallet ${get().wallets.length + 1}`,
          chain,
          address,
          createdAt,
        };

        await secureSet(mnemonicKey(id), mnemonic.trim().toLowerCase());

        set((s) => ({
          wallets: [meta, ...s.wallets],
          activeWalletId: meta.id,
        }));

        return meta;
      },
    }),
    {
      name: 'tether_wallet_app',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s): PersistedState => ({
        wallets: s.wallets,
        activeWalletId: s.activeWalletId,
        biometricsEnabled: s.biometricsEnabled,
      }),
      onRehydrateStorage: () => (state) => {
        // Require biometric unlock after cold start.
        state?.lock();
        state?.setHydrated(true);
      },
    }
  )
);

export function getActiveWalletMeta(state: WalletStore): WalletMeta | undefined {
  return state.wallets.find((w) => w.id === state.activeWalletId);
}

