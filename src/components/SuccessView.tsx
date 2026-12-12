'use client';
import { useState } from 'react';
import Link from 'next/link';
import Confetti from './Confetti';
import type { Invoice } from '@/lib/invoice';
import { SOURCE_LABEL, type Quote } from '@/lib/quote-types';
import { formatDisplayAmount } from '@/lib/solanapay';
import { downloadReceiptPdf } from '@/lib/receipt';

export default function SuccessView({ invoice, quote, refCode, paidAt, onBack }: { invoice: Invoice; quote: Quote; refCode: string; paidAt: Date; onBack: () => void }) {
  const [busy, setBusy] = useState(false);
  const amountText = formatDisplayAmount(quote.tokenAmount, quote.token.decimals);
  const shortWallet = `${invoice.w.slice(0, 4)}…${invoice.w.slice(-4)}`;

  async function pdf() {
    setBusy(true);
    try {
      await downloadReceiptPdf({
        ref: refCode, paidAt, merchant: invoice.n || 'Merchant', wallet: invoice.w, description: invoice.d || 'Invoice payment',
        fiat: invoice.c, fiatAmount: invoice.a, usdValue: quote.invoice.usdValue,
        tokenSymbol: quote.token.symbol, tokenName: quote.token.name, tokenMint: quote.token.mint, tokenAmountText: amountText,
        priceFiat: quote.rate.priceFiat, priceUsd: quote.rate.priceUsd, bufferPct: quote.guard.bufferPct, impactPct: quote.guard.estImpactPct,
        verdict: quote.guard.verdict, verdictHeadline: quote.guard.headline, liquidityUsd: quote.market.liquidityUsd, volume24hUsd: quote.market.volume24hUsd,
        sourceLabel: SOURCE_LABEL[quote.meta.source] ?? quote.meta.source, endpoints: quote.meta.endpoints, simulated: true,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Confetti />
      <div className="anim-success-in card mx-auto max-w-lg space-y-5 !border-emerald-400/30">
        <div className="space-y-3 text-center">
          <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
            <span aria-hidden="true" className="anim-pulse-ring absolute inset-0 rounded-full border-2 border-emerald-400/60" />
            <div className="anim-pop relative flex h-16 w-16 items-center justify-center rounded-full bg-emerald-400/15 ring-1 ring-emerald-400/50">
              <svg viewBox="0 0 24 24" className="h-9 w-9" fill="none" stroke="#34d399" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5l4.5 4.5L19 7.5" className="check-draw" />
              </svg>
            </div>
          </div>
          <div className="inline-flex rounded-md bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">Simulated payment confirmed</div>
          <h2 className="text-2xl font-bold">Payment received</h2>
          <p className="text-sm text-white/75">{amountText} {quote.token.symbol} settled for {invoice.n || 'merchant'}.</p>
        </div>

        <div className="anim-fade-up divide-y divide-white/[0.08] rounded-xl border border-white/[0.1] bg-black/30 text-sm [animation-delay:70ms]">
          <Row k="Invoice ref" v={refCode} mono />
          <Row k="Recipient" v={shortWallet} mono />
          <Row k="Billed" v={`${invoice.a.toLocaleString('en-US')} ${invoice.c}`} />
          <Row k="Paid with" v={`${amountText} ${quote.token.symbol}`} />
          <Row k="Slippage Shield" v={quote.guard.bufferPct > 0 ? `+${quote.guard.bufferPct}%` : 'None needed'} />
          <Row k="Liquidity Guard" v={quote.guard.headline} />
        </div>

        <button type="button" className="btn w-full" onClick={pdf} disabled={busy}>
          {busy ? 'Preparing PDF…' : 'Download PDF receipt'}
        </button>
        <div className="flex items-center justify-center">
          <button type="button" className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-medium text-white/75 underline underline-offset-4 transition hover:text-white" onClick={onBack}>
            Back to checkout
          </button>
        </div>
      </div>
    </>
  );
}

function Row({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5">
      <span className="text-white/65">{k}</span>
      <span className={`font-medium text-white ${mono ? 'font-[family-name:var(--font-mono)] text-xs' : ''}`}>{v}</span>
    </div>
  );
}
