'use client';
import { useState } from 'react';
import Link from 'next/link';
import { encodeInvoice, type Invoice } from '@/lib/invoice';
import InvoicePreview from './InvoicePreview';
import { FIATS, isSolanaAddress, type Fiat } from '@/lib/tokens';

const QUICK_AMOUNTS: Record<Fiat, number[]> = {
  USD: [100, 250, 500],
  IDR: [1500000, 4000000, 7500000],
  EUR: [100, 250, 500],
};

export default function CreateForm() {
  const [c, setC] = useState<Fiat>('USD');
  const [a, setA] = useState('250');
  const [d, setD] = useState('');
  const [w, setW] = useState('');
  const [n, setN] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState('');

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const amt = Number(a);
    if (!(amt > 0)) return setErr('Enter an amount greater than 0.');
    if (!isSolanaAddress(w)) return setErr('Enter a valid 32 to 44 character Solana wallet address.');
    setErr('');
    const inv: Invoice = { c, a: amt, d: d.trim(), w: w.trim(), n: n.trim() || undefined, t: Date.now() };
    setLink(`${window.location.origin}/pay/${encodeInvoice(inv)}`);
  }

  function fillSample() {
    setC('USD');
    setA('250');
    setD('Brand identity, final deliverables');
    setN('Aria Studio');
    setW('9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin');
    setErr('');
    setLink(null);
  }

  const panel = link ? (
      <div className="card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-md bg-emerald-400/15 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            Invoice link ready
          </div>
          <button
            type="button"
            className="inline-flex min-h-11 items-center rounded-lg border border-white/35 px-3 text-xs font-medium text-white/85 transition hover:bg-white/[0.08] hover:text-white"
            onClick={() => setLink(null)}
          >
            Edit details
          </button>
        </div>

        <div className="rounded-xl border border-white/[0.1] bg-black/35 p-4">
          <div className="text-xs text-white/65">{n || 'Merchant'} · {c} invoice</div>
          <div className="mt-1 text-2xl font-bold tabular-nums">{Number(a).toLocaleString('en-US')} <span className="text-white/65">{c}</span></div>
          {d && <div className="mt-1 text-sm text-white/75">{d}</div>}
        </div>

        <div>
          <label className="label" htmlFor="share-link">Shareable checkout link</label>
          <input id="share-link" readOnly value={link} className="input font-[family-name:var(--font-mono)] text-xs" onFocus={(e) => e.currentTarget.select()} />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            className="btn flex-1"
            onClick={async () => {
              await navigator.clipboard.writeText(link);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? 'Copied to clipboard' : 'Copy invoice link'}
          </button>
          <Link href={link.replace(window.location.origin, '')} className="btn-ghost flex-1">
            Open checkout page
          </Link>
        </div>
      </div>
  ) : (

    <form onSubmit={submit} className="card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] pb-3.5">
        <div>
          <h2 className="text-base font-semibold">Create payment invoice</h2>
          <p className="text-xs text-white/65">Bill in fiat; your client pays in the Solana token they hold.</p>
        </div>
        <button
          type="button"
          onClick={fillSample}
          className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg border border-white/35 px-3.5 text-xs font-medium text-white/85 transition hover:bg-white/[0.08] hover:text-white"
        >
          Fill sample
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <span id="currency-label" className="label">Billing currency</span>
          <div role="group" aria-labelledby="currency-label" className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/25 bg-[#080912]/80 p-1">
            {FIATS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={c === f}
                onClick={() => setC(f)}
                className={`min-h-11 rounded-lg text-xs font-semibold transition ${
                  c === f ? 'bg-brand text-white' : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="sm:col-span-7">
          <label className="label" htmlFor="amt">Amount</label>
          <input id="amt" className="input tabular-nums text-base font-semibold" inputMode="decimal" placeholder="e.g. 250" value={a} onChange={(e) => setA(e.target.value)} />
          <div className="mt-2 flex flex-wrap gap-2">
            {QUICK_AMOUNTS[c].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setA(String(q))}
                className="inline-flex min-h-11 items-center rounded-lg border border-white/35 bg-white/[0.04] px-3 text-xs font-medium text-white/80 transition hover:bg-white/[0.1] hover:text-white"
              >
                {q.toLocaleString('en-US')} {c}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="desc">What is it for?</label>
          <input id="desc" className="input" maxLength={140} placeholder="e.g. Brand identity, final deliverables" value={d} onChange={(e) => setD(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="nm">Your / studio name</label>
          <input id="nm" className="input" maxLength={40} placeholder="Your name or studio" value={n} onChange={(e) => setN(e.target.value)} />
        </div>
      </div>

      <div>
        <label className="label" htmlFor="wal">Recipient Solana wallet</label>
        <input id="wal" className="input font-[family-name:var(--font-mono)] text-xs" placeholder="Base58 Solana address (32 to 44 chars)" value={w} onChange={(e) => setW(e.target.value)} />
      </div>

      {err && <p role="alert" className="rounded-xl border border-red-400/40 bg-red-400/10 px-3.5 py-2.5 text-xs text-red-200">{err}</p>}

      <button className="btn w-full" type="submit">
        Create invoice link
      </button>
    </form>
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      <div className="lg:col-span-7">{panel}</div>
      <div className="lg:sticky lg:top-6 lg:col-span-5"><InvoicePreview name={n} fiat={c} amount={a} desc={d} wallet={w} ready={!!link} /></div>
    </div>
  );
}
