import Link from 'next/link';
import { encodeInvoice, SAMPLE_INVOICE } from '@/lib/invoice';

export const metadata = { title: 'Demo | SettleFlow' };

export default function Demo() {
  const sample = `/pay/${encodeInvoice(SAMPLE_INVOICE)}?demo=1`;
  return (
    <div className="max-w-2xl space-y-8">
      <div className="space-y-3">
        <h1 className="text-3xl font-bold leading-tight tracking-tight md:text-4xl">Try it without a wallet</h1>
        <p className="text-base leading-relaxed text-white/75">Open a sample $250 invoice and pay it with a simulated wallet. Rates and liquidity are live from CoinGecko. Nothing moves on-chain.</p>
      </div>

      <section aria-labelledby="pay-title" className="card space-y-4">
        <h2 id="pay-title" className="text-lg font-semibold">Pay the sample invoice</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-white/75">
          <li>Switch between SOL, JUP, BONK, WIF, PENGU and USDC, or paste any mint.</li>
          <li>Pick one of the high-risk examples to see the guard lock a thin-liquidity token.</li>
          <li>Simulate the payment, then download the PDF receipt.</li>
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
  );
}
