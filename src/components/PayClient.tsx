'use client';
import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { PRESET_TOKENS, isSolanaAddress } from '@/lib/tokens';
import { formatDisplayAmount, solanaPayUrl, trimAmount } from '@/lib/solanapay';
import { fmt, type Guard } from '@/lib/guard';
import { invoiceRef, type Invoice } from '@/lib/invoice';
import ConfirmingView from './ConfirmingView';
import SuccessView from './SuccessView';

type Quote = {
  token: { mint: string; symbol: string; name: string; decimals: number; imageUrl?: string | null };
  invoice: { fiat: string; amount: number; usdValue: number };
  rate: { priceUsd: number; priceFiat: number };
  fairTokens: number;
  tokenAmount: number;
  market: { liquidityUsd: number | null; volume24hUsd: number | null; marketCapUsd: number | null; change24hPct: number | null };
  guard: Guard;
  meta: { source: string; endpoints: string[] };
};

type SearchHit = { mint: string; symbol: string; name: string; liquidityUsd: number | null };

const SOURCE_LABEL: Record<string, string> = {
  pro: 'CoinGecko Pro API',
  'demo-key': 'CoinGecko Demo API',
  public: 'CoinGecko Public API',
  'offline-demo': 'Offline Demo Data',
};

const STYLE = {
  safe: { ring: 'border-emerald-400/40 bg-emerald-400/[0.07]', badge: 'bg-emerald-400/15 text-emerald-300', dot: 'bg-emerald-400', text: 'text-emerald-300', icon: '✓' },
  caution: { ring: 'border-amber-400/45 bg-amber-400/[0.07]', badge: 'bg-amber-400/15 text-amber-300', dot: 'bg-amber-400', text: 'text-amber-300', icon: '!' },
  risky: { ring: 'border-red-400/45 bg-red-400/[0.08]', badge: 'bg-red-400/15 text-red-300', dot: 'bg-red-400', text: 'text-red-300', icon: '✕' },
} as const;

const LOCK_SECONDS = 300;

// Real micro-caps found via CoinGecko's Solana new/trending pools - used to demo the guard saying "High risk".
const RISKY_EXAMPLES = [
  { symbol: 'SANTAHAT', mint: '4it4auVMDWy5Bf4VhvYPhfV4LERvei5sTmyeKm5fj1Ru', note: 'extreme pump, thin pool' },
  { symbol: 'dole', mint: 'G376VR3Z7ByKm4hgmMeknnYMDdM2ZWbMykW1J1G8pump', note: '~$2K liquidity' },
  { symbol: 'CLAUDIA', mint: '2j5SaS7xy776qCBpyPQbZjyQSAtKiFgrwjfErthnW2ZM', note: 'volatile' },
];

export default function PayClient({ data, invoice, demo }: { data: string; invoice: Invoice; demo: boolean }) {
  const [mint, setMint] = useState(PRESET_TOKENS[1].mint);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [qr, setQr] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [paid, setPaid] = useState(false);
  const [ack, setAck] = useState(false);
  const [walletCopied, setWalletCopied] = useState(false);
  const [uriCopied, setUriCopied] = useState(false);
  const [paidAt, setPaidAt] = useState<Date>(() => new Date());
  const [refreshTick, setRefreshTick] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(LOCK_SECONDS);
  const lastSearchRef = useRef('');

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setErr('');
    setAck(false);
    fetch(`/api/quote?mint=${encodeURIComponent(mint)}&fiat=${invoice.c}&amount=${invoice.a}&r=${refreshTick}`, { signal: ctrl.signal })
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error ?? 'Quote failed');
        setQuote(j);
        setSecondsLeft(LOCK_SECONDS);
        setLoading(false);
      })
      .catch((e) => {
        if (e.name !== 'AbortError') {
          setQuote(null);
          setErr(e.message);
          setLoading(false);
        }
      });
    return () => ctrl.abort();
  }, [mint, invoice.c, invoice.a, refreshTick]);

  useEffect(() => {
    if (!quote || paid) return;
    const t = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [quote, paid]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2 || isSolanaAddress(q)) {
      setHits([]);
      setSearching(false);
      return;
    }
    const timer = setTimeout(() => {
      lastSearchRef.current = q;
      setSearching(true);
      fetch(`/api/search?q=${encodeURIComponent(q)}`)
        .then((r) => r.json())
        .then((d) => {
          if (lastSearchRef.current === q) {
            setHits(d.results ?? []);
            setSearching(false);
          }
        })
        .catch(() => {
          if (lastSearchRef.current === q) {
            setHits([]);
            setSearching(false);
          }
        });
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  const payUrl = quote
    ? solanaPayUrl({
        recipient: invoice.w,
        amount: quote.tokenAmount,
        mint: quote.token.mint,
        decimals: quote.token.decimals,
        label: invoice.n || 'SettleFlow',
        message: invoice.d || 'Invoice payment',
        memo: invoiceRef(data),
      })
    : '';

  useEffect(() => {
    if (!payUrl) return setQr('');
    QRCode.toDataURL(payUrl, { margin: 2, width: 240, color: { dark: '#0b0c14', light: '#ffffff' } })
      .then(setQr)
      .catch(() => setQr(''));
  }, [payUrl]);

  const queryIsMint = isSolanaAddress(query);
  const blocked = quote?.guard.verdict === 'risky' && !ack;
  const st = quote ? STYLE[quote.guard.verdict] : null;
  const refCode = invoiceRef(data);
  const shortWallet = `${invoice.w.slice(0, 4)}…${invoice.w.slice(-4)}`;

  const fmtPct = (v: number | null) => {
    if (v == null) return '—';
    const clean = Math.abs(v) < 0.05 ? 0 : v;
    return `${clean > 0 ? '+' : ''}${clean.toFixed(1)}%`;
  };

  const lockClock = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;

  function handleSimulate() {
    if (blocked || confirming) return;
    setConfirming(true);
    setTimeout(() => {
      setPaidAt(new Date());
      setConfirming(false);
      setPaid(true);
    }, 2400);
  }

  if (confirming && quote) return <ConfirmingView symbol={quote.token.symbol} />;

  if (paid && quote) {
    return <SuccessView invoice={invoice} quote={quote} refCode={refCode} paidAt={paidAt} onBack={() => setPaid(false)} />;
  }

  return (
    <div className="space-y-5">
      {/* Compact Helio/Stripe 3-step bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 text-white/85">
          <StepPill n="1" label="Token" active done={!!quote} />
          <span className="text-white/25">→</span>
          <StepPill n="2" label="Guard" active={!!quote} done={!!quote && !blocked} />
          <span className="text-white/25">→</span>
          <StepPill n="3" label="Pay" active={!!qr && !blocked} done={paid} />
        </div>
        <span className="hidden text-[11px] text-white/40 sm:inline">Protected by live CoinGecko pool depth</span>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Left column: Stripe-style Invoice Document + Token Selector + Guard */}
        <div className="space-y-5 lg:col-span-7">
          <div className="card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-xs font-bold text-white">
                  {(invoice.n || 'M')[0].toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{invoice.n || 'Merchant Invoice'}</div>
                  <div className="font-[family-name:var(--font-mono)] text-[11px] text-white/45">{refCode}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(invoice.w);
                  setWalletCopied(true);
                  setTimeout(() => setWalletCopied(false), 1500);
                }}
                className="rounded-lg border border-white/10 bg-black/30 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] text-white/65 transition hover:border-white/25 hover:text-white"
              >
                {walletCopied ? '✓ Wallet copied' : `To: ${shortWallet}`}
              </button>
            </div>

            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-xs text-white/50">{invoice.d || 'Invoice payment'}</div>
                <div className="mt-1 text-3xl font-bold tabular-nums tracking-tight md:text-4xl">
                  {invoice.a.toLocaleString('en-US')} <span className="text-white/50">{invoice.c}</span>
                </div>
              </div>
              {quote && (
                <div className="text-right text-xs text-white/55">
                  <div>≈ ${quote.invoice.usdValue.toFixed(2)} USD</div>
                  <div className="text-emerald-300/80">
                    {quote.guard.bufferPct > 0 ? `+${quote.guard.bufferPct}% slippage shield` : '0% conversion buffer'}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="card space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="label mb-0">Choose payment token</span>
              <span className="text-[11px] text-white/40">Instant CoinGecko check</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {PRESET_TOKENS.map((t) => {
                const active = mint === t.mint;
                return (
                  <button
                    key={t.mint}
                    type="button"
                    onClick={() => {
                      setMint(t.mint);
                      setQuery('');
                      setHits([]);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition duration-200 hover:-translate-y-0.5 active:scale-95 ${
                      active ? 'border-brand bg-brand/25 text-white shadow-[0_0_0_3px_rgba(124,92,255,0.18)]' : 'border-white/12 bg-white/[0.02] text-white/80 hover:border-white/30 hover:bg-white/[0.08]'
                    }`}
                  >
                    <TokenAvatar symbol={t.symbol} src={t.logo} />
                    {t.symbol}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 pt-1">
              <div className="flex gap-2">
                <input
                  className="input text-xs"
                  placeholder="Search token (RAY, ORCA) or paste mint"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {queryIsMint && (
                  <button
                    type="button"
                    className="btn-ghost whitespace-nowrap"
                    onClick={() => {
                      setMint(query.trim());
                      setHits([]);
                    }}
                  >
                    Check mint
                  </button>
                )}
              </div>

              {demo && (
                <div className="rounded-xl border border-red-400/25 bg-red-400/[0.05] p-3">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-red-300/80">Stress-test the guard (live micro-caps)</div>
                  <div className="flex flex-wrap gap-2">
                    {RISKY_EXAMPLES.map((x) => (
                      <button key={x.mint} type="button" onClick={() => { setMint(x.mint); setQuery(''); setHits([]); }} className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition hover:-translate-y-0.5 active:scale-95 ${mint === x.mint ? 'border-red-400/60 bg-red-400/15' : 'border-white/12 bg-black/20 hover:border-red-400/40'}`}>
                        <span className="font-semibold text-white">{x.symbol}</span> <span className="text-white/50">{x.note}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {searching && <div className="text-xs text-white/45">Searching CoinGecko Solana pools…</div>}

              {hits.length > 0 && (
                <div className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/10 bg-[#090b14]">
                  {hits.map((h) => (
                    <button
                      key={h.mint}
                      type="button"
                      onClick={() => {
                        setMint(h.mint);
                        setQuery('');
                        setHits([]);
                      }}
                      className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs transition hover:bg-white/[0.06]"
                    >
                      <div>
                        <span className="font-semibold text-white">{h.symbol}</span>
                        <span className="ml-2 text-white/50">{h.name}</span>
                        <span className="ml-2 font-[family-name:var(--font-mono)] text-[10px] text-white/35">
                          {h.mint.slice(0, 4)}…{h.mint.slice(-4)}
                        </span>
                      </div>
                      <span className="font-[family-name:var(--font-mono)] text-[11px] text-white/45">
                        {h.liquidityUsd != null ? `Liq $${fmt(h.liquidityUsd)}` : 'Select →'}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {query.trim().length > 10 && !queryIsMint && !searching && hits.length === 0 && (
                <p className="text-[11px] text-amber-300/80">
                  No pool match found. To check an unlisted token directly, paste a valid 32–44 character Solana mint address.
                </p>
              )}
            </div>
          </div>

          {loading && (
            <div className="card space-y-3" aria-busy="true" aria-label="Checking live CoinGecko FX and pool depth">
              <div className="flex items-center gap-3">
                <div className="shimmer h-9 w-9 rounded-full" />
                <div className="space-y-1.5"><div className="shimmer h-3.5 w-36 rounded" /><div className="shimmer h-3 w-24 rounded" /></div>
              </div>
              <div className="shimmer h-3 w-full rounded" />
              <div className="shimmer h-3 w-4/5 rounded" />
              <div className="grid grid-cols-3 gap-2.5"><div className="shimmer h-12 rounded-xl" /><div className="shimmer h-12 rounded-xl" /><div className="shimmer h-12 rounded-xl" /></div>
              <div className="text-[11px] text-white/40">Checking live CoinGecko FX & pool depth…</div>
            </div>
          )}

          {err && !loading && (
            <div className="card border-red-400/40 bg-red-400/[0.07] text-sm text-red-200">{err}</div>
          )}

          {quote && st && !loading && (
            <div key={quote.token.mint + quote.guard.verdict} className={`anim-fade-up rounded-2xl border p-5 transition-colors ${st.ring}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <TokenAvatar symbol={quote.token.symbol} src={quote.token.imageUrl} size="lg" />
                  <div>
                    <div className={`flex items-center gap-1.5 text-base font-semibold ${st.text}`}>
                      <span>{st.icon}</span>
                      <span>{quote.guard.headline}</span>
                    </div>
                    <div className="text-xs text-white/60">{quote.token.symbol} · {quote.token.name}</div>
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${st.badge}`}>
                  {SOURCE_LABEL[quote.meta.source] ?? quote.meta.source}
                </span>
              </div>

              <ul className="mt-3.5 space-y-1 text-xs leading-relaxed text-white/80">
                {quote.guard.reasons.map((r) => (
                  <li key={r}>• {r}</li>
                ))}
              </ul>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center text-xs text-white/55">
                <Stat k="Pool liquidity" v={quote.market.liquidityUsd != null ? '$' + fmt(quote.market.liquidityUsd) : '—'} />
                <Stat k="24h volume" v={quote.market.volume24hUsd != null ? '$' + fmt(quote.market.volume24hUsd) : '—'} />
                <Stat k="24h change" v={fmtPct(quote.market.change24hPct)} />
              </div>
            </div>
          )}
        </div>

        {/* Right column: Sticky Helio/Stripe Checkout Card */}
        <div className="lg:sticky lg:top-6 lg:col-span-5">
          {quote && !loading ? (
            <div key={quote.token.mint} className="card anim-fade-up space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-white/50">Checkout</span>
                <div className="flex items-center gap-2 text-xs">
                  <span className={`font-[family-name:var(--font-mono)] ${secondsLeft === 0 ? 'text-amber-300' : 'text-emerald-300'}`}>
                    {secondsLeft === 0 ? 'Rate expired' : `Locked ${lockClock}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRefreshTick((n) => n + 1)}
                    className="rounded-md border border-white/15 px-2 py-0.5 text-[11px] text-white/75 hover:bg-white/10"
                  >
                    ↻ Refresh
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-black/35 p-4 text-center">
                <div className="text-xs text-white/50">Total to send</div>
                <div className="mt-1 break-words text-3xl font-bold tabular-nums tracking-tight">
                  {formatDisplayAmount(quote.tokenAmount, quote.token.decimals)}{' '}
                  <span className="text-lg font-semibold text-white/75">{quote.token.symbol}</span>
                </div>
                <div className="mt-1.5 text-[11px] text-white/50">
                  1 {quote.token.symbol} ={' '}
                  {quote.rate.priceFiat < 0.01
                    ? quote.rate.priceFiat.toPrecision(3)
                    : quote.rate.priceFiat.toLocaleString('en-US', { maximumFractionDigits: 4 })}{' '}
                  {quote.invoice.fiat}
                </div>
              </div>

              <dl className="space-y-1.5 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-xs">
                <div className="flex justify-between"><dt className="text-white/50">Invoice value</dt><dd className="tabular-nums text-white/85">${quote.invoice.usdValue.toFixed(2)} USD</dd></div>
                <div className="flex justify-between"><dt className="text-white/50">Fair amount</dt><dd className="tabular-nums text-white/85">{formatDisplayAmount(quote.fairTokens, quote.token.decimals)} {quote.token.symbol}</dd></div>
                <div className="flex justify-between"><dt className="text-white/50">Slippage Shield</dt><dd className="tabular-nums text-emerald-300">{quote.guard.bufferPct > 0 ? `+${quote.guard.bufferPct}%` : 'None'}</dd></div>
              </dl>

              {quote.guard.verdict === 'risky' && (
                <label className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-400/10 p-3 text-left text-xs text-red-200">
                  <input type="checkbox" className="mt-0.5" checked={ack} onChange={(e) => setAck(e.target.checked)} />
                  <span>I understand this token has thin liquidity / high risk and still want to proceed.</span>
                </label>
              )}

              {!blocked ? (
                <div className="space-y-3 text-center">
                  {qr && (
                    <div className="inline-block rounded-2xl bg-white p-2.5 shadow-lg">
                      <img src={qr} alt="Solana Pay QR code" width={205} height={205} className="rounded-lg" />
                    </div>
                  )}
                  <a href={payUrl} className="btn w-full">
                    Open in Wallet (Solana Pay)
                  </a>
                  <button
                    type="button"
                    className="btn-ghost w-full text-xs"
                    onClick={async () => {
                      await navigator.clipboard.writeText(payUrl);
                      setUriCopied(true);
                      setTimeout(() => setUriCopied(false), 1600);
                    }}
                  >
                    {uriCopied ? '✓ Solana Pay URI Copied' : 'Copy Solana Pay URI'}
                  </button>
                  <p className="text-[11px] text-white/40">Scan with Phantom or Solflare. Non-custodial: funds go straight to the merchant wallet.</p>
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-black/25 p-4 text-center text-xs text-white/55">
                  QR code locked due to high liquidity risk. Acknowledge the warning above to unlock payment.
                </div>
              )}

              {demo && (
                <button
                  type="button"
                  className="w-full rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-4 py-2.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-400/20 disabled:opacity-40"
                  disabled={blocked || confirming}
                  onClick={handleSimulate}
                >
                  {confirming ? '⏳ Confirming on Solana…' : '⚡ Simulate payment (demo)'}
                </button>
              )}
            </div>
          ) : (
            <div className="card text-center text-xs text-white/45">Select a token to generate checkout QR.</div>
          )}
        </div>
      </div>
    </div>
  );
}

function TokenAvatar({ symbol, src, size = 'sm' }: { symbol: string; src?: string | null; size?: 'sm' | 'lg' }) {
  const [failed, setFailed] = useState(false);
  const dim = size === 'lg' ? 'h-9 w-9 text-sm' : 'h-5 w-5 text-[10px]';
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={symbol}
        onError={() => setFailed(true)}
        className={`${dim} shrink-0 rounded-full border border-white/15 bg-black/40 object-cover`}
      />
    );
  }
  return (
    <span className={`${dim} flex shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 font-bold text-white`}>
      {symbol[0]}
    </span>
  );
}

function StepPill({ n, label, active, done }: { n: string; label: string; active: boolean; done: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${active ? 'text-white' : 'text-white/40'}`}>
      <span
        className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
          done ? 'bg-emerald-400 text-black' : active ? 'bg-brand text-white' : 'bg-white/10 text-white/50'
        }`}
      >
        {done ? '✓' : n}
      </span>
      <span className="font-medium">{label}</span>
    </span>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-black/25 p-2.5">
      <div className="text-sm font-semibold tabular-nums text-white">{v}</div>
      <div className="mt-0.5 text-[11px] text-white/50">{k}</div>
    </div>
  );
}

function ReceiptRow({ k, v, mono }: { k: string; v: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between px-3.5 py-2.5">
      <span className="text-white/50">{k}</span>
      <span className={`font-medium text-white ${mono ? 'font-[family-name:var(--font-mono)] text-xs' : ''}`}>{v}</span>
    </div>
  );
}
