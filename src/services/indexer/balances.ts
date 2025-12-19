import type { SupportedChain } from '@/services/wdk/chains';
import { indexerFetchJson } from '@/services/indexer/http';

export type BalanceItem = {
  asset: string;
  symbol?: string;
  amount: string;
  decimals?: number;
};

// NOTE: Endpoint paths vary by Indexer deployment/version.
export async function getBalances(args: { chain: SupportedChain; address: string }) {
  return await indexerFetchJson<{ balances: BalanceItem[] }>({
    path: `/v1/balances/${args.chain}/${args.address}`,
  });
}

