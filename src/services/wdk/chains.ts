export type SupportedChain = 'ethereum';

export const CHAINS: Record<SupportedChain, { id: SupportedChain; label: string }> = {
  ethereum: { id: 'ethereum', label: 'Ethereum' },
};

