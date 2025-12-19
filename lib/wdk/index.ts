/**
 * WDK integration point.
 *
 * Replace these stubs with real Tether WDK calls from https://docs.wallet.tether.io/
 * once you add the official WDK package / client initialization for your environment.
 */

import type { SupportedChain } from '@/lib/wallet/types';

export type FeeEstimate = {
  networkFee: string;
  fiatFee?: string;
};

export async function estimateFees(args: {
  chain: SupportedChain;
  from: string;
  to: string;
  amount: string;
}): Promise<FeeEstimate> {
  // TODO(WDK): call WDK fee estimator for selected chain/token.
  return { networkFee: '—' };
}

export async function sendTransaction(_args: {
  chain: SupportedChain;
  from: string;
  to: string;
  amount: string;
}): Promise<{ txHash: string }> {
  // TODO(WDK): build + sign + broadcast using WDK
  throw new Error('Send is not wired to WDK yet in this demo scaffold.');
}

