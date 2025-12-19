import type { SupportedChain } from '@/services/wdk/chains';
import { indexerFetchJson } from '@/services/indexer/http';

export type FeeEstimate = {
  networkFee: string;
};

// Optional: if your Indexer deployment provides fee endpoints.
export async function getFeeEstimate(_args: {
  chain: SupportedChain;
  from: string;
  to: string;
  amount: string;
}): Promise<FeeEstimate> {
  // NOTE: adjust to match your Indexer API if available.
  const res = await indexerFetchJson<FeeEstimate>({
    path: `/v1/fees/estimate`,
  });
  return res;
}

