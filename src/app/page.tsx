import CreateForm from '@/components/CreateForm';
import { encodeInvoice, SAMPLE_INVOICE } from '@/lib/invoice';
import Link from 'next/link';

// Mirrors the thresholds in src/lib/guard.ts so the page explains what the verdict is really based on.
const RULES: { signal: string; caution: string; risky: string }[] = [
  { signal: 'Pool liquidity', caution: 'under $500K', risky: 'under $50K' },
  { signal: 'Exit price impact', caution: 'over 1%', risky: 'over 5%' },
  { signal: '24h volume', caution: 'under $500K', risky: 'under $50K' },
  { signal: '24h price move', caution: 'over 10%', risky: 'over 25%' },
  { signal: 'Market cap', caution: 'n/a', risky: 'under $1M' },
];

const HOW_IT_WORKS = [
  { step: '1. Bill in fiat', body: 'Set USD, IDR, or EUR and paste your Solana wallet. No account or database needed.' },
  { step: '2. Client picks any token', body: 'Payer chooses SOL, USDC, BONK, or any Solana token searched live on CoinGecko.' },
  { step: '3. Guard protects your exit', body: 'Live pool depth & exit impact flag thin tokens and add a Slippage Shield buffer.' },
];

export default function Home() {
  const sampleUrl = `/pay/${encodeInvoice(SAMPLE_INVOICE)}?demo=1`;

  return (
    <div className="space-y-6 md:space-y-7">
      <section className="grid items-center gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-2.5 lg:col-span-7">
          <h1 className="text-3xl font-bold leading-[1.14] tracking-tight sm:text-4xl lg:text-[2.55rem]">
            Invoice in fiat. Get paid in <span className="text-[#a994ff]">any Solana token</span>.
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-white/75 md:text-[15px]">
            Your client pays with whatever they hold. SettleFlow quotes it from live CoinGecko rates and warns them when a token is too thin to sell, so you do not end up holding something you cannot exit.
          </p>
          <div className="pt-0.5">
            <Link href={sampleUrl} className="btn-ghost">Open a sample invoice</Link>
          </div>
        </div>

        <div aria-label="Liquidity Guard preview" className="space-y-2 rounded-xl border border-white/[0.12] bg-[#12141f] p-3.5 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-white/90">Liquidity Guard preview</span>
            <span className="font-[family-name:var(--font-mono)] text-[11px] text-white/65">Live CoinGecko depth</span>
          </div>
          <div className="rounded-lg border border-emerald-400/35 bg-emerald-400/[0.07] px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
              <span className="font-semibold text-emerald-300">✓ Safe to pay · SOL</span>
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-emerald-300">+0.5% slippage shield</span>
            </div>
            <div className="mt-0.5 text-[11px] tabular-nums text-white/75">$16.1B pool · Instant Solana Pay QR</div>
          </div>
          <div className="rounded-lg border border-red-400/35 bg-red-400/[0.08] px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs">
              <span className="font-semibold text-red-300">✕ High risk token</span>
              <span className="font-[family-name:var(--font-mono)] text-[11px] text-red-300">QR locked</span>
            </div>
            <div className="mt-0.5 text-[11px] text-white/75">Thin pool (&lt; $50K) · Locked until acknowledged</div>
          </div>
        </div>
      </section>

      <CreateForm />

      <section aria-labelledby="how-title" className="space-y-3">
        <h2 id="how-title" className="text-lg font-semibold">How it works</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="card space-y-1.5">
              <div className="text-sm font-semibold text-[#a994ff]">{item.step}</div>
              <p className="text-xs leading-relaxed text-white/75">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="guard-title" className="grid gap-6 md:grid-cols-12 md:gap-10">
        <div className="space-y-2 md:col-span-4">
          <h2 id="guard-title" className="text-lg font-semibold">What the guard checks</h2>
          <p className="text-sm leading-relaxed text-white/75">The worst signal sets the verdict. A buffer of 0.5% to 15% is added to the token amount so a thin exit does not leave you short.</p>
        </div>
        <div className="overflow-x-auto md:col-span-8">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/[0.15] text-xs text-white/75">
                <th scope="col" className="py-2 pr-2 font-medium sm:pr-4">Signal</th>
                <th scope="col" className="py-2 pr-2 font-medium text-amber-300 sm:pr-4">Caution</th>
                <th scope="col" className="py-2 font-medium text-red-300">High risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.1]">
              {RULES.map((r) => (
                <tr key={r.signal}>
                  <th scope="row" className="py-2.5 pr-2 font-medium text-white/95 sm:pr-4">{r.signal}</th>
                  <td className="py-2.5 pr-2 tabular-nums text-white/80 sm:pr-4">{r.caution}</td>
                  <td className="py-2.5 tabular-nums text-white/80">{r.risky}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
