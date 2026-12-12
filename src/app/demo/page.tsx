import Link from 'next/link';
import { encodeInvoice, SAMPLE_INVOICE } from '@/lib/invoice';

export const metadata = { title: 'Demo | SettleFlow' };

export default function Demo() {
  const sample = `/pay/${encodeInvoice(SAMPLE_INVOICE)}?demo=1`;
  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <div className="space-y-3">
          <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">Try it without a wallet</h1>
          <p className="text-base leading-relaxed text-white/75">Open a sample $250 invoice and pay it with a simulated wallet. Rates and liquidity are live from CoinGecko. Nothing moves on-chain.</p>
        </div>

        <section aria-labelledby="pay-title" className="card space-y-4">
          <h2 id="pay-title" className="text-lg font-semibold">Pay the sample invoice</h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-white/75">
            <li>Switch between SOL, JUP, BONK, WIF, PENGU and USDC, or search any Solana token.</li>
            <li>Pick one of the high-risk examples to see the guard lock a thin-liquidity token.</li>
            <li>Simulate the payment with live progress, then download the PDF receipt.</li>
          </ul>
          <Link href={sample} className="btn w-full sm:w-auto">Open sample invoice</Link>
        </section>

        <div className="flex flex-wrap items-center gap-2 text-sm text-white/75">
          <span>Want to test the freelancer flow?</span>
          <Link href="/" className="inline-flex min-h-11 items-center rounded-lg px-2 font-medium text-[#a994ff] underline underline-offset-4 transition hover:text-white">
            Create an invoice
          </Link>
        </div>
      </div>

      <aside className="card space-y-4 lg:col-span-5" aria-label="Sample invoice preview">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">Sample invoice</span>
          <span className="rounded-md bg-emerald-400/15 px-2 py-0.5 text-xs font-medium text-emerald-300">Demo ready</span>
        </div>
        <div className="space-y-3 rounded-lg border border-white/[0.14] bg-[#0b0c12] p-4">
          <div className="flex items-center gap-2.5">
            <div aria-hidden className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm font-bold">A</div>
            <div>
              <div className="text-sm font-semibold">{SAMPLE_INVOICE.n}</div>
              <div className="text-xs text-white/65">Invoice</div>
            </div>
          </div>
          <div>
            <div className="text-sm text-white/75">{SAMPLE_INVOICE.d}</div>
            <div className="mt-1 text-3xl font-bold tabular-nums tracking-tight">
              {SAMPLE_INVOICE.a.toLocaleString('en-US')}
              <span className="ml-1.5 text-white/65">{SAMPLE_INVOICE.c}</span>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.12] pt-3 text-xs text-white/70">
            <span>Recipient</span>
            <span className="font-[family-name:var(--font-mono)]">{`${SAMPLE_INVOICE.w.slice(0, 4)}…${SAMPLE_INVOICE.w.slice(-4)}`}</span>
          </div>
        </div>
        <p className="text-xs leading-relaxed text-white/70">Includes live CoinGecko Pro FX conversion, on-chain pool depth checks, high-risk QR lock, and client-side PDF receipt.</p>
      </aside>
    </div>
  );
}
