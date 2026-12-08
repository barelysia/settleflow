import CreateForm from '@/components/CreateForm';
import { encodeInvoice } from '@/lib/invoice';
import Link from 'next/link';

export default function Home() {
  const sampleUrl = `/pay/${encodeInvoice({
    c: 'USD',
    a: 250,
    d: 'Logo design — final files',
    w: '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin',
    n: 'Aria Studio',
    t: 1733600000000,
  })}?demo=1`;

  return (
    <div className="space-y-8">
      <section className="anim-fade-up max-w-2xl space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Live CoinGecko Liquidity Guard
        </div>
        <h1 className="text-3xl font-bold leading-[1.15] tracking-tight md:text-4xl">
          Get paid in <span className="bg-gradient-to-r from-[#a994ff] to-emerald-300 bg-clip-text text-transparent">any Solana token</span> — without the risk.
        </h1>
        <p className="text-sm leading-relaxed text-white/65 md:text-base">
          Bill clients in USD, IDR, or EUR. SettleFlow converts live rates, checks on-chain pool depth via CoinGecko, and protects your payout from thin-liquidity slippage.
        </p>
        <Link href={sampleUrl} className="btn-ghost">⚡ Open 10-sec Sample Invoice →</Link>
      </section>

      <CreateForm />

      <section className="grid gap-3 sm:grid-cols-3">
        <Feature title="Zero-jargon token safety" desc="Clear Safe, Caution, or High Risk verdict before your client scans." />
        <Feature title="Any Solana token, instant search" desc="Preset majors or search any ticker via CoinGecko on-chain pools." />
        <Feature title="Standard Solana Pay QR" desc="Works with Phantom, Solflare, and mobile wallets." />
      </section>
    </div>
  );
}

function Feature({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition duration-200 hover:-translate-y-0.5 hover:border-white/15">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/20 text-xs font-bold text-[#b8a6ff]">✓</span>
      <div>
        <div className="text-sm font-semibold text-white/95">{title}</div>
        <div className="text-xs text-white/55">{desc}</div>
      </div>
    </div>
  );
}
