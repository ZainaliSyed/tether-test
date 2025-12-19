import { z } from 'zod';

const EnvSchema = z.object({
  EXPO_PUBLIC_TETHER_INDEXER_API_KEY: z.string().optional(),
  EXPO_PUBLIC_TETHER_INDEXER_BASE_URL: z
    .string()
    .url()
    .optional(),
});

const parsed = EnvSchema.safeParse({
  EXPO_PUBLIC_TETHER_INDEXER_API_KEY: process.env.EXPO_PUBLIC_TETHER_INDEXER_API_KEY,
  EXPO_PUBLIC_TETHER_INDEXER_BASE_URL: process.env.EXPO_PUBLIC_TETHER_INDEXER_BASE_URL,
});

if (!parsed.success) {
  // Keep runtime stable in Expo dev; surface a helpful error in console.
  // eslint-disable-next-line no-console
  console.warn('Invalid env config:', parsed.error.flatten().fieldErrors);
}

export const ENV = parsed.success ? parsed.data : ({} as z.infer<typeof EnvSchema>);

