import type { Guard } from './guard';

export type Quote = {
  token: { mint: string; symbol: string; name: string; decimals: number; imageUrl?: string | null };
  invoice: { fiat: string; amount: number; usdValue: number };
  rate: { priceUsd: number; priceFiat: number };
  fairTokens: number;
  tokenAmount: number;
  market: { liquidityUsd: number | null; volume24hUsd: number | null; marketCapUsd: number | null; change24hPct: number | null };
  guard: Guard;
  meta: { source: string; endpoints: string[] };
};

export const SOURCE_LABEL: Record<string, string> = {
  pro: 'CoinGecko Pro API',
  'demo-key': 'CoinGecko Demo API',
  public: 'CoinGecko Public API',
  'offline-demo': 'Offline Demo Data',
};
