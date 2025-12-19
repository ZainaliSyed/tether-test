import { Wallet } from 'ethers';

import type { SupportedChain } from '@/services/wdk/chains';

export type WalletMeta = {
  id: string;
  name: string;
  chain: SupportedChain;
  address: string;
  createdAt: string; // ISO
};

export function normalizeMnemonic(mnemonic: string): string {
  return mnemonic.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function deriveAddressFromMnemonic(args: { chain: SupportedChain; mnemonic: string }): string {
  const mnemonic = normalizeMnemonic(args.mnemonic);
  switch (args.chain) {
    case 'ethereum':
      return Wallet.fromPhrase(mnemonic).address;
    default:
      // Exhaustive guard.
      const _exhaustive: never = args.chain;
      void _exhaustive;
      throw new Error(`Unsupported chain: ${args.chain}`);
  }
}

