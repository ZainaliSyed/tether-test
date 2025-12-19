import type { SupportedChain } from '@/services/wdk/chains';
import { indexerFetchJson } from '@/services/indexer/http';

export type TxItem = {
  hash: string;
  timestamp?: string;
  from?: string;
  to?: string;
  direction?: 'in' | 'out';
  asset?: string;
  amount?: string;
  status?: string;
};

// NOTE: Endpoint paths vary by Indexer deployment/version.
export async function getTransactions(args: {
  chain: SupportedChain;
  address: string;
  limit?: number;
}) {
  return await indexerFetchJson<{ transactions: TxItem[] }>({
    path: `/v1/transactions/${args.chain}/${args.address}`,
    query: { limit: args.limit ?? 25 },
  });
}

