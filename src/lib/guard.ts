import type { MarketData } from './coingecko';
import { USDC_MINT } from './tokens';

export type Verdict = 'safe' | 'caution' | 'risky';

export type Guard = {
  verdict: Verdict;
  headline: string;
  reasons: string[];
  estImpactPct: number;
  bufferPct: number;
};

/**
 * Liquidity & Slippage Guard.
 * - impact: constant-product approximation  trade / (reserve/2 + trade)  (merchant's cost to exit into USDC)
 * - volatility: |24h change|
 * - depth: pool liquidity, 24h volume, market cap
 * The returned bufferPct is added on top of the fair token amount so the merchant is not short when they swap out.
 */
export function runGuard(m: MarketData, tradeUsd: number): Guard {
  if (m.mint === USDC_MINT) return { verdict: 'safe', headline: 'Stablecoin: minimal depeg risk', reasons: ['USDC is the invoice settlement asset; minimal conversion or slippage risk.'], estImpactPct: 0, bufferPct: 0 };

  const reasons: string[] = [];
  let score = 0; // 0 safe, 1 caution, 2 risky (max wins)
  const bump = (lvl: number, msg: string) => { score = Math.max(score, lvl); reasons.push(msg); };

  // On-chain pool depth needs a CoinGecko key; without it, estimate depth from 24h volume (conservative 3%).
  const estimated = m.liquidityUsd == null && m.volume24hUsd != null;
  const liq = m.liquidityUsd ?? (estimated ? m.volume24hUsd! * 0.03 : null);
  const impact = liq && liq > 0 ? (tradeUsd / (liq / 2 + tradeUsd)) * 100 : null;

  if (estimated) reasons.push('Pool depth estimated from 24h volume (add a CoinGecko API key for exact on-chain liquidity).');
  if (liq == null) bump(1, 'Pool liquidity unknown: exit price cannot be verified.');
  else if (liq < 50_000) bump(2, `Very thin liquidity ($${fmt(liq)}).`);
  else if (liq < 500_000) bump(1, `Moderate liquidity ($${fmt(liq)}).`);

  if (impact != null) {
    if (impact > 5) bump(2, `Est. price impact ${impact.toFixed(1)}% when merchant sells this amount.`);
    else if (impact > 1) bump(1, `Est. price impact ${impact.toFixed(1)}% when merchant sells this amount.`);
  }

  const v = m.volume24hUsd;
  if (v != null && v < 50_000) bump(2, `Low 24h volume ($${fmt(v)}).`);
  else if (v != null && v < 500_000) bump(1, `Moderate 24h volume ($${fmt(v)}).`);

  const ch = m.change24hPct;
  if (ch != null && Math.abs(ch) > 25) bump(2, `Extreme 24h move (${ch.toFixed(1)}%).`);
  else if (ch != null && Math.abs(ch) > 10) bump(1, `Volatile: ${ch.toFixed(1)}% in 24h.`);

  const mc = m.marketCapUsd;
  if (mc != null && mc < 1_000_000) bump(2, `Tiny market cap ($${fmt(mc)}).`);

  if (score === 0) reasons.push('Deep liquidity, healthy volume and calm price action.');

  const verdict: Verdict = score === 0 ? 'safe' : score === 1 ? 'caution' : 'risky';
  const bufferPct = Math.min(15, Math.max(0.5, (impact ?? 5) + Math.min(Math.abs(ch ?? 0) * 0.1, 3)));
  const headline = verdict === 'safe' ? 'Safe to pay' : verdict === 'caution' ? 'Proceed with care' : 'High risk token';
  return { verdict, headline, reasons, estImpactPct: impact ?? 0, bufferPct: Number(bufferPct.toFixed(2)) };
}

export function fmt(n: number) {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return n.toFixed(0);
}
