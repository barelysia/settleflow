import { PRESET_TOKENS, SOL_MINT, USDC_MINT, type Fiat } from './tokens';

export type Source = 'pro' | 'demo-key' | 'public' | 'offline-demo';

export type MarketData = {
  mint: string;
  symbol: string;
  name: string;
  decimals: number;
  imageUrl: string | null;
  priceUsd: number;
  marketCapUsd: number | null;
  volume24hUsd: number | null;
  change24hPct: number | null;
  liquidityUsd: number | null;
  fiatPerUsd: Record<Fiat, number>;
  source: Source;
  sources: string[];
};

type Cfg = { base: string; headers: Record<string, string>; label: Source };

function configs(): Cfg[] {
  const key = process.env.COINGECKO_API_KEY?.trim();
  const pub: Cfg = { base: 'https://api.coingecko.com/api/v3', headers: {}, label: 'public' };
  if (!key) return [pub];
  const tier = (process.env.COINGECKO_API_TIER ?? 'pro').toLowerCase();
  const primary: Cfg =
    tier === 'demo'
      ? { base: pub.base, headers: { 'x-cg-demo-api-key': key }, label: 'demo-key' }
      : { base: 'https://pro-api.coingecko.com/api/v3', headers: { 'x-cg-pro-api-key': key }, label: 'pro' };
  return [primary, pub];
}

let pinned: Cfg | null = null; // remember the config that last worked

/** Try Pro/Analyst -> public. Throws if every tier fails. */
async function cg<T>(path: string): Promise<{ data: T; via: Source }> {
  const list = pinned ? [pinned, ...configs().filter((c) => c.label !== pinned!.label)] : configs();
  let lastErr: unknown;
  for (const c of list) {
    try {
      const res = await fetch(c.base + path, { headers: { accept: 'application/json', ...c.headers }, next: { revalidate: 20 }, signal: AbortSignal.timeout(6000) });
      if (!res.ok) throw new Error(`${c.label} ${res.status}`);
      pinned = c;
      return { data: (await res.json()) as T, via: c.label };
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr ?? new Error('CoinGecko unreachable');
}

// Approximate static data used only when CoinGecko is unreachable / demo mode is forced.
const DEMO: Record<string, Partial<MarketData>> = {
  [USDC_MINT]: { priceUsd: 1, marketCapUsd: 7.5e10, volume24hUsd: 6e9, change24hPct: 0.01, liquidityUsd: 4e8 },
  [SOL_MINT]: { priceUsd: 140, marketCapUsd: 7e10, volume24hUsd: 3.5e9, change24hPct: 1.8, liquidityUsd: 2.5e8 },
  JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: { priceUsd: 0.45, marketCapUsd: 1.4e9, volume24hUsd: 9e7, change24hPct: -4.2, liquidityUsd: 2.2e7 },
  DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263: { priceUsd: 0.000014, marketCapUsd: 1.1e9, volume24hUsd: 1.1e8, change24hPct: 6.5, liquidityUsd: 6e6 },
  EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm: { priceUsd: 0.62, marketCapUsd: 6.2e8, volume24hUsd: 1.2e8, change24hPct: -9.8, liquidityUsd: 3.5e6 },
  '2zMMhcVQEXDtdE6vsFS7S7D5oUodfJHE8vd1gnBouauv': { priceUsd: 0.011, marketCapUsd: 6.9e8, volume24hUsd: 7e7, change24hPct: 12.4, liquidityUsd: 9e5 },
};
const DEMO_FX = { USD: 1, IDR: 16300, EUR: 0.86 };

function offline(mint: string): MarketData {
  const preset = PRESET_TOKENS.find((t) => t.mint === mint);
  const d = DEMO[mint] ?? { priceUsd: 0.0000042, marketCapUsd: 42000, volume24hUsd: 1800, change24hPct: 38, liquidityUsd: 6500 };
  return {
    mint, symbol: preset?.symbol ?? 'UNKNOWN', name: preset?.name ?? 'Unlisted token (demo)', decimals: preset?.decimals ?? 6,
    imageUrl: preset?.logo ?? null,
    priceUsd: d.priceUsd!, marketCapUsd: d.marketCapUsd ?? null, volume24hUsd: d.volume24hUsd ?? null,
    change24hPct: d.change24hPct ?? null, liquidityUsd: d.liquidityUsd ?? null,
    fiatPerUsd: DEMO_FX, source: 'offline-demo', sources: ['static demo data'],
  };
}

type SimplePrice = Record<string, { usd?: number; usd_market_cap?: number; usd_24h_vol?: number; usd_24h_change?: number }>;
type FxResp = { 'usd-coin'?: { usd?: number; idr?: number; eur?: number } };
type OnchainResp = {
  data?: { attributes?: { name?: string; symbol?: string; decimals?: number; image_url?: string; price_usd?: string; fdv_usd?: string; market_cap_usd?: string | null; total_reserve_in_usd?: string; volume_usd?: { h24?: string } } };
  included?: { attributes?: { reserve_in_usd?: string; price_change_percentage?: { h24?: string } } }[];
};

const num = (v: unknown): number | null => {
  const n = typeof v === 'string' ? parseFloat(v) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(n) ? n : null;
};

export async function getMarket(mint: string): Promise<MarketData> {
  if (process.env.SETTLEFLOW_DEMO_MODE === '1') return offline(mint);
  const preset = PRESET_TOKENS.find((t) => t.mint === mint);
  const sources: string[] = [];

  // 1) fiat FX via USDC, 2) token market data, 3) on-chain pool liquidity (GeckoTerminal endpoints in CoinGecko API)
  const [fx, simple, onchain] = await Promise.allSettled([
    cg<FxResp>('/simple/price?ids=usd-coin&vs_currencies=usd,idr,eur'),
    cg<SimplePrice>(`/simple/token_price/solana?contract_addresses=${mint}&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true`),
    cg<OnchainResp>(`/onchain/networks/solana/tokens/${mint}?include=top_pools`),
  ]);

  if (fx.status === 'rejected' && simple.status === 'rejected' && onchain.status === 'rejected') return offline(mint);

  let via: Source = 'public';
  const rank: Source[] = ['offline-demo', 'public', 'demo-key', 'pro'];
  const bump = (s: Source) => { if (rank.indexOf(s) > rank.indexOf(via)) via = s; };

  let fiatPerUsd = DEMO_FX;
  if (fx.status === 'fulfilled') {
    const u = fx.value.data['usd-coin'];
    if (u?.usd && u.idr && u.eur) fiatPerUsd = { USD: 1, IDR: u.idr / u.usd, EUR: u.eur / u.usd };
    sources.push('/simple/price (fiat FX)');
    bump(fx.value.via);
  }

  let priceUsd: number | null = null, marketCapUsd: number | null = null, volume24hUsd: number | null = null, change24hPct: number | null = null;
  if (simple.status === 'fulfilled') {
    const row = Object.values(simple.value.data)[0];
    if (row) {
      priceUsd = row.usd ?? null; marketCapUsd = row.usd_market_cap ?? null; volume24hUsd = row.usd_24h_vol ?? null; change24hPct = row.usd_24h_change ?? null;
      sources.push('/simple/token_price/solana');
      bump(simple.value.via);
    }
  }

  let liquidityUsd: number | null = null, name = preset?.name, symbol = preset?.symbol, decimals = preset?.decimals, imageUrl: string | null = preset?.logo ?? null;
  if (onchain.status === 'fulfilled') {
    const a = onchain.value.data.data?.attributes;
    const pool = onchain.value.data.included?.[0]?.attributes;
    if (a) {
      priceUsd ??= num(a.price_usd);
      marketCapUsd ??= num(a.market_cap_usd) ?? num(a.fdv_usd);
      volume24hUsd ??= num(a.volume_usd?.h24);
      liquidityUsd = num(a.total_reserve_in_usd) ?? num(pool?.reserve_in_usd);
      change24hPct ??= num(pool?.price_change_percentage?.h24);
      name ??= a.name; symbol ??= a.symbol; decimals ??= a.decimals;
      imageUrl ??= a.image_url && a.image_url !== 'missing.png' ? a.image_url : null;
      sources.push('/onchain/networks/solana/tokens (pool liquidity)');
      bump(onchain.value.via);
    }
  }

  if (priceUsd == null) {
    // Token not found on CoinGecko at all -> treat as unknown; in a no-key env this may be a rate limit, fall back to demo.
    if (fx.status === 'rejected' || simple.status === 'rejected') return offline(mint);
    throw new Error('TOKEN_NOT_FOUND');
  }

  return { mint, symbol: symbol ?? 'UNKNOWN', name: name ?? 'Unknown token', decimals: decimals ?? 6, imageUrl, priceUsd, marketCapUsd, volume24hUsd, change24hPct, liquidityUsd, fiatPerUsd, source: via, sources };
}

export type TokenSearchResult = {
  mint: string;
  symbol: string;
  name: string;
  liquidityUsd: number | null;
};

type PoolSearchResp = {
  data?: {
    attributes?: { name?: string; reserve_in_usd?: string; volume_usd?: { h24?: string } };
    relationships?: { base_token?: { data?: { id?: string } } };
  }[];
  included?: {
    id?: string;
    type?: string;
    attributes?: { address?: string; name?: string; symbol?: string };
  }[];
};

/** Search Solana tokens by symbol or name using CoinGecko on-chain pools. */
export async function searchSolanaTokens(query: string): Promise<TokenSearchResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const lower = q.toLowerCase();
  const presetHits = PRESET_TOKENS
    .filter((t) => t.symbol.toLowerCase().includes(lower) || t.name.toLowerCase().includes(lower))
    .map((t) => ({ mint: t.mint, symbol: t.symbol, name: t.name, liquidityUsd: DEMO[t.mint]?.liquidityUsd ?? null }));

  if (process.env.SETTLEFLOW_DEMO_MODE === '1') return presetHits.slice(0, 6);

  try {
    const { data } = await cg<PoolSearchResp>(
      `/onchain/search/pools?query=${encodeURIComponent(q)}&network=solana&include=base_token&page=1`
    );
    const tokenMap = new Map<string, { address: string; symbol: string; name: string }>();
    for (const item of data.included ?? []) {
      if (item.id && item.attributes?.address && item.attributes?.symbol) {
        tokenMap.set(item.id, {
          address: item.attributes.address,
          symbol: item.attributes.symbol,
          name: item.attributes.name ?? item.attributes.symbol,
        });
      }
    }
    const seen = new Map<string, TokenSearchResult & { score: number }>();
    for (const p of data.data ?? []) {
      const tokenId = p.relationships?.base_token?.data?.id;
      const tok = tokenId ? tokenMap.get(tokenId) : undefined;
      if (!tok) continue;
      const liq = num(p.attributes?.reserve_in_usd);
      const vol = num(p.attributes?.volume_usd?.h24) ?? 0;
      const exactBonus = tok.symbol.toLowerCase() === lower ? 1e9 : 0;
      // Rank by real trading activity (24h volume) + capped liquidity so fake/wash pools with $0 vol never outrank real tokens.
      const score = exactBonus + vol * 10 + Math.min(liq ?? 0, vol * 50 + 50_000);
      const prev = seen.get(tok.address);
      if (!prev || score > prev.score) {
        seen.set(tok.address, { mint: tok.address, symbol: tok.symbol, name: tok.name, liquidityUsd: liq, score });
      }
    }
    const merged = Array.from(seen.values())
      .sort((a, b) => b.score - a.score)
      .map(({ mint, symbol, name, liquidityUsd }) => ({ mint, symbol, name, liquidityUsd }));
    return (merged.length > 0 ? merged : presetHits).slice(0, 6);
  } catch {
    return presetHits.slice(0, 6);
  }
}
