import { ENV } from '@/lib/config/env';

export type IndexerRequestOptions = {
  path: string;
  method?: 'GET' | 'POST';
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
};

function buildUrl(baseUrl: string, path: string, query?: IndexerRequestOptions['query']): string {
  const url = new URL(path.replace(/^\//, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v === undefined) continue;
    url.searchParams.set(k, String(v));
  }
  return url.toString();
}

export class IndexerClient {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey?: string
  ) {}

  async requestJson<T>(opts: IndexerRequestOptions): Promise<T> {
    const url = buildUrl(this.baseUrl, opts.path, opts.query);

    const headers: Record<string, string> = {
      accept: 'application/json',
    };

    if (this.apiKey) {
      // Indexer docs may expect either header; sending both is safe in most gateways.
      headers['x-api-key'] = this.apiKey;
      headers['authorization'] = `Bearer ${this.apiKey}`;
    }

    if (opts.body !== undefined) {
      headers['content-type'] = 'application/json';
    }

    const res = await fetch(url, {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Indexer HTTP ${res.status}: ${text || res.statusText}`);
    }

    return (await res.json()) as T;
  }
}

export function createIndexerClient(): IndexerClient | null {
  const baseUrl = ENV.EXPO_PUBLIC_TETHER_INDEXER_BASE_URL;
  if (!baseUrl) return null;
  return new IndexerClient(baseUrl, ENV.EXPO_PUBLIC_TETHER_INDEXER_API_KEY);
}

