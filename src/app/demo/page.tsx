import Link from 'next/link';
import { encodeInvoice, SAMPLE_INVOICE } from '@/lib/invoice';

export const metadata = { title: 'Demo — SettleFlow' };

export default function Demo() {
  const sample = `/pay/${encodeInvoice(SAMPLE_INVOICE)}?demo=1`;
  return (
    <div className="space-y-8">
      <div className="anim-fade-up max-w-2xl space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> No wallet needed
        </div>
        <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">Try SettleFlow in <span className="bg-gradient-to-r from-[#a994ff] to-emerald-300 bg-clip-text text-transparent">10 seconds</span></h1>
        <p className="text-sm text-white/65 md:text-base">Two flows, both fully working. Pick a side — or walk through both.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Step n="1" title="Creator" sub="Freelancer / merchant" bullets={['Bill in USD, IDR or EUR', 'Get a shareable checkout link', 'See the client preview live']} href="/" cta="Create an invoice →" />
        <Step n="2" title="Payer" sub="Client" bullets={['Pick SOL, JUP, BONK, WIF, PENGU, USDC — or any mint', 'Get a Safe / Caution / High-risk verdict from CoinGecko', 'Simulate payment → animated success + PDF receipt']} href={sample} cta="Open sample $250 invoice →" primary />
      </div>

      <p className="text-xs text-white/40">Demo payments are simulated — no funds move. Rates and liquidity come from the CoinGecko API.</p>
    </div>
  );
}

function Step({ n, title, sub, bullets, href, cta, primary }: { n: string; title: string; sub: string; bullets: string[]; href: string; cta: string; primary?: boolean }) {
  return (
    <div className="card flex flex-col space-y-4 transition duration-200 hover:-translate-y-0.5 hover:border-white/20">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-emerald-400 text-sm font-bold">{n}</span>
        <div><div className="font-semibold">{title}</div><div className="text-xs text-white/45">{sub}</div></div>
      </div>
      <ul className="flex-1 space-y-2 text-sm text-white/70">
        {bullets.map((b) => <li key={b} className="flex gap-2"><span className="text-emerald-300">✓</span>{b}</li>)}
      </ul>
      <Link href={href} className={primary ? 'btn w-full' : 'btn-ghost w-full'}>{cta}</Link>
    </div>
  );
}
