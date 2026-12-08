import { SOL_MINT } from './tokens';

/** Solana Pay transfer request URL (https://docs.solanapay.com/spec). */
export function solanaPayUrl(p: { recipient: string; amount: number; mint: string; decimals: number; label: string; message: string; memo: string }) {
  const q = new URLSearchParams();
  q.set('amount', trimAmount(p.amount, p.decimals));
  if (p.mint !== SOL_MINT) q.set('spl-token', p.mint);
  q.set('label', p.label);
  q.set('message', p.message);
  q.set('memo', p.memo);
  return `solana:${p.recipient}?${q.toString()}`;
}

/** Round UP to token decimals so the merchant is never short. */
export function trimAmount(amount: number, decimals: number) {
  const f = 10 ** Math.min(decimals, 9);
  const up = Math.ceil(amount * f - 1e-9) / f;
  return up.toFixed(Math.min(decimals, 9)).replace(/\.?0+$/, '') || '0';
}

/** Human-friendly display formatting with thousands separators (never alters exact QR URI). */
export function formatDisplayAmount(amount: number, decimals: number) {
  if (!Number.isFinite(amount) || amount <= 0) return '0';
  const maxFrac = amount >= 1000 ? 2 : amount >= 1 ? Math.min(4, decimals) : Math.min(6, decimals);
  return amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: maxFrac });
}
