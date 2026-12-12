import { isSolanaAddress, type Fiat } from '@/lib/tokens';

/** What the client will see, driven live by the creator form. */
export default function InvoicePreview({ name, fiat, amount, desc, wallet, ready }: { name: string; fiat: Fiat; amount: string; desc: string; wallet: string; ready: boolean }) {
  const amt = Number(amount);
  const validAmt = amt > 0;
  const walletOk = isSolanaAddress(wallet);
  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">What your client sees</h2>
        <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${ready ? 'bg-emerald-400/15 text-emerald-300' : 'bg-white/10 text-white/75'}`}>{ready ? 'Link ready' : 'Draft'}</span>
      </div>
      <div className="space-y-4 rounded-lg border border-white/[0.14] bg-[#0b0c12] p-4">
        <div className="flex items-center gap-2.5">
          <div aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm font-bold">{(name || 'Y')[0].toUpperCase()}</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{name || 'Your name or studio'}</div>
            <div className="text-xs text-white/60">Invoice</div>
          </div>
        </div>
        <div>
          <div className="truncate text-sm text-white/70">{desc || 'What the invoice is for'}</div>
          <div key={`${fiat}-${validAmt ? amt : 0}`} className="anim-fade-up mt-1 text-3xl font-bold tabular-nums tracking-tight">
            {validAmt ? amt.toLocaleString('en-US') : '0'}
            <span className="ml-1.5 text-white/60">{fiat}</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-white/[0.12] pt-3 text-xs text-white/70">
          <span>Pays to</span>
          <span className="font-[family-name:var(--font-mono)]">{walletOk ? `${wallet.slice(0, 4)}…${wallet.slice(-4)}` : 'no wallet yet'}</span>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-white/65">Updates as you type. Clients choose a token and see a safe, caution or high-risk verdict before they pay.</p>
    </div>
  );
}
