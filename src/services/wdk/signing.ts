import type { SupportedChain } from '@/services/wdk/chains';

export type FeeEstimate = {
  networkFee: string;
};

export async function estimateFees(_args: {
  chain: SupportedChain;
  from: string;
  to: string;
  amount: string;
}): Promise<FeeEstimate> {
  // TODO(WDK): call WDK fee estimator.
  return { networkFee: '—' };
}

export async function sendTransaction(_args: {
  chain: SupportedChain;
  from: string;
  to: string;
  amount: string;
}): Promise<{ txHash: string }> {
  // TODO(WDK): sign + broadcast with WDK.
  throw new Error('Send is not wired to Tether WDK yet.');
}

