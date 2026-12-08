import { isSolanaAddress, type Fiat } from '@/lib/tokens';

const CHIPS = ['SOL', 'USDC', 'JUP', 'BONK', 'WIF', 'PENGU'];

/** Mini invoice card = what the client will see. Driven live by the creator form. */
export default function InvoicePreview({ name, fiat, amount, desc, wallet, ready }: { name: string; fiat: Fiat; amount: string; desc: string; wallet: string; ready: boolean }) {
  const amt = Number(amount);
  const validAmt = amt > 0;
  const walletOk = isSolanaAddress(wallet);
  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-white/45">Client preview</span>
        <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${ready ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-white/60'}`}>{ready ? 'Link ready' : 'Draft'}</span>
      </div>
      <div className="space-y-4 rounded-xl border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-black/30 p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-emerald-400 text-sm font-bold">{(name || 'M')[0].toUpperCase()}</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{name || 'Your studio name'}</div>
            <div className="text-[11px] text-white/45">sent you an invoice</div>
          </div>
        </div>
        <div>
          <div className="truncate text-xs text-white/55">{desc || 'Invoice description'}</div>
          <div key={`${fiat}-${validAmt ? amt : 0}`} className="anim-fade-up mt-1 text-3xl font-bold tabular-nums tracking-tight">
            {validAmt ? amt.toLocaleString('en-US') : '0'} <span className="text-white/50">{fiat}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CHIPS.map((c) => <span key={c} className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-white/60">{c}</span>)}
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.07] pt-3 text-[11px]">
          <span className="text-emerald-300/90">✓ Liquidity Guard + slippage shield</span>
          <span className="font-[family-name:var(--font-mono)] text-white/45">{walletOk ? `${wallet.slice(0, 4)}…${wallet.slice(-4)}` : 'wallet —'}</span>
        </div>
        <div className="rounded-lg bg-brand/80 py-2.5 text-center text-xs font-semibold">Pay with any Solana token</div>
      </div>
      <p className="text-[11px] leading-relaxed text-white/40">Updates live as you type. Your client picks a token and sees a safety verdict before paying.</p>
    </div>
  );
}
