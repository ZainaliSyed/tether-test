import { ENV } from '@/config/env';

type HttpOptions = {
  path: string;
  method?: 'GET' | 'POST';
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
};

function buildUrl(baseUrl: string, path: string, query?: HttpOptions['query']): string {
  const url = new URL(path.replace(/^\//, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v === undefined) continue;
    url.searchParams.set(k, String(v));
  }
  return url.toString();
}

export async function indexerFetchJson<T>(opts: HttpOptions): Promise<T> {
  const baseUrl = ENV.EXPO_PUBLIC_TETHER_INDEXER_BASE_URL;
  if (!baseUrl) throw new Error('Missing EXPO_PUBLIC_TETHER_INDEXER_BASE_URL');

  const url = buildUrl(baseUrl, opts.path, opts.query);
  const apiKey = ENV.EXPO_PUBLIC_TETHER_INDEXER_API_KEY;

  const headers: Record<string, string> = { accept: 'application/json' };
  if (apiKey) {
    headers['x-api-key'] = apiKey;
    headers['authorization'] = `Bearer ${apiKey}`;
  }
  if (opts.body !== undefined) headers['content-type'] = 'application/json';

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

