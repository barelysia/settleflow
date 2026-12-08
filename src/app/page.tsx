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

export default function Home() {
  const sampleUrl = `/pay/${encodeInvoice(SAMPLE_INVOICE)}?demo=1`;

  return (
    <div className="space-y-8 md:space-y-12">
      <section className="max-w-2xl space-y-3.5">
        <h1 className="text-3xl font-bold leading-[1.15] tracking-tight md:text-5xl">
          Invoice in fiat. Get paid in <span className="text-[#a994ff]">any Solana token</span>.
        </h1>
        <p className="text-base leading-relaxed text-white/75">
          Your client pays with whatever they hold. SettleFlow quotes it from live CoinGecko rates and warns them when a token is too thin to sell, so you do not end up holding something you cannot exit.
        </p>
        <Link href={sampleUrl} className="btn-ghost">Open a sample invoice</Link>
      </section>

      <CreateForm />

      <section aria-labelledby="guard-title" className="grid gap-6 md:grid-cols-12 md:gap-10">
        <div className="space-y-2 md:col-span-4">
          <h2 id="guard-title" className="text-lg font-semibold">What the guard checks</h2>
          <p className="text-sm leading-relaxed text-white/70">The worst signal sets the verdict. A buffer of 0.5% to 15% is added to the token amount so a thin exit does not leave you short.</p>
        </div>
        <div className="md:col-span-8">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-white/[0.15] text-xs text-white/70">
                <th scope="col" className="py-2 pr-2 font-medium sm:pr-4">Signal</th>
                <th scope="col" className="py-2 pr-2 font-medium text-amber-300 sm:pr-4">Caution</th>
                <th scope="col" className="py-2 font-medium text-red-300">High risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.1]">
              {RULES.map((r) => (
                <tr key={r.signal}>
                  <th scope="row" className="py-2.5 pr-2 font-medium text-white/90 sm:pr-4">{r.signal}</th>
                  <td className="py-2.5 pr-2 tabular-nums text-white/75 sm:pr-4">{r.caution}</td>
                  <td className="py-2.5 tabular-nums text-white/75">{r.risky}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
