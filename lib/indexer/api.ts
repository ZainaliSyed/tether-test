import { createIndexerClient } from '@/lib/indexer/client';
import type { SupportedChain } from '@/lib/wallet/types';

export type BalanceItem = {
  asset: string;
  symbol?: string;
  amount: string;
  decimals?: number;
};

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
// Adjust these two paths to match the Tether Indexer API docs you were issued access for.
export async function fetchBalances(args: { chain: SupportedChain; address: string }) {
  const client = createIndexerClient();
  if (!client) throw new Error('Indexer not configured (missing EXPO_PUBLIC_TETHER_INDEXER_BASE_URL)');

  return await client.requestJson<{ balances: BalanceItem[] }>({
    path: `/v1/balances/${args.chain}/${args.address}`,
  });
}

export async function fetchTransactions(args: {
  chain: SupportedChain;
  address: string;
  limit?: number;
}) {
  const client = createIndexerClient();
  if (!client) throw new Error('Indexer not configured (missing EXPO_PUBLIC_TETHER_INDEXER_BASE_URL)');

  return await client.requestJson<{ transactions: TxItem[] }>({
    path: `/v1/transactions/${args.chain}/${args.address}`,
    query: { limit: args.limit ?? 25 },
  });
}

