import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { SupportedChain } from '@/services/wdk/chains';
import { deriveAddressFromMnemonic, normalizeMnemonic, type WalletMeta } from '@/services/wdk/wallet';
import { secureDelete, secureSet } from '@/security/secureStorage';
import { createId } from '@/utils/id';

const MNEMONIC_KEY_PREFIX = 'wallet_mnemonic_';
const mnemonicKey = (walletId: string) => `${MNEMONIC_KEY_PREFIX}${walletId}`;

type WalletState = {
  wallets: WalletMeta[];
  activeWalletId: string | null;

  selectWallet: (walletId: string) => void;
  deleteWallet: (walletId: string) => Promise<void>;

  createWalletFromMnemonic: (args: {
    mnemonic: string;
    name?: string;
    chain?: SupportedChain;
  }) => Promise<WalletMeta>;
};

export const useWalletStore = create<WalletState>()(
  persist(
    (set, get) => ({
      wallets: [],
      activeWalletId: null,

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
        const normalized = normalizeMnemonic(mnemonic);
        const address = deriveAddressFromMnemonic({ chain, mnemonic: normalized });

        const meta: WalletMeta = {
          id,
          name: name?.trim() || `Wallet ${get().wallets.length + 1}`,
          chain,
          address,
          createdAt,
        };

        await secureSet(mnemonicKey(id), normalized);

        set((s) => ({
          wallets: [meta, ...s.wallets],
          activeWalletId: meta.id,
        }));

        return meta;
      },
    }),
    {
      name: 'tether_wallet_wallets',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ wallets: s.wallets, activeWalletId: s.activeWalletId }),
    }
  )
);

export function getActiveWallet(state: WalletState): WalletMeta | undefined {
  return state.wallets.find((w) => w.id === state.activeWalletId);
}

