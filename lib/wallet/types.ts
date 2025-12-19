export type SupportedChain = 'ethereum';

export type WalletMeta = {
  id: string;
  name: string;
  chain: SupportedChain;
  address: string;
  createdAt: string; // ISO
};

