# ⚡ SettleFlow

**Get paid in any Solana token — without the risk.**
Built for *Long Tail: Consumer Apps with CoinGecko Data* (Superteam Earn × CoinGecko).

Freelancers bill in **USD / IDR / EUR**. Clients pay with whatever Solana token they hold (SOL, JUP, BONK, WIF, PENGU, USDC, or *any pasted mint*). Before paying, the client sees **one decision card — Safe / Caution / High risk** — computed server-side from live CoinGecko data, plus the exact token amount (with a slippage buffer that protects the merchant).

## Try it in 10 seconds (no wallet)
1. `npm run dev` → open http://localhost:3000/demo
2. **Creator**: "Create an invoice" → *Fill with sample data* → *Create invoice link*.
3. **Payer**: "Open sample invoice" → switch tokens / paste a random mint → watch the guard card change → *Simulate payment*.

## Run locally
```bash
npm install
cp .env.example .env.local   # optional: add your CoinGecko key
npm run dev                  # http://localhost:3000
npm run build && npm start   # production check
```
Without a key it automatically uses the public CoinGecko API, and falls back to labeled offline demo data if that is rate-limited/unreachable. The source is shown on every quote ("CoinGecko Pro API", "public API", "Offline demo data").

### `.env.local`
| Var | Meaning |
|---|---|
| `COINGECKO_API_KEY` | Pro/Analyst key (sent as `x-cg-pro-api-key`) |
| `COINGECKO_API_TIER` | `pro` (default) or `demo` (free Demo key → `x-cg-demo-api-key`) |
| `SETTLEFLOW_DEMO_MODE` | `1` forces offline demo data |

Deploy: push to GitHub → import in Vercel → set the env vars. No database required.

## Architecture — CoinGecko in the backend
```
Browser ──► GET /api/quote?mint&fiat&amount ──► src/lib/coingecko.ts ──► CoinGecko
                                      │              Pro → public → offline demo fallback
                                      └──► src/lib/guard.ts (Liquidity & Slippage Guard)
```
Per quote, three CoinGecko calls run in parallel (cached 20s):

| Endpoint | Used for |
|---|---|
| `/simple/price?ids=usd-coin&vs_currencies=usd,idr,eur` | Live fiat FX (USDC as the USD anchor) |
| `/simple/token_price/solana` | Token price, market cap, 24h volume, 24h change |
| `/onchain/networks/solana/tokens/{mint}?include=top_pools` | On-chain pool liquidity (GeckoTerminal data), token name/symbol/decimals for arbitrary mints |

**Guard logic** (`src/lib/guard.ts`): price impact ≈ `trade / (liquidity/2 + trade)` (constant-product approximation of the merchant's exit), plus thresholds on pool liquidity, 24h volume, market cap and |24h change|. Worst signal wins → `safe | caution | risky`. The payer is quoted `fair amount × (1 + buffer)`, where buffer = impact + volatility allowance (0.5–15%; 0 for USDC), rounded **up** to token decimals. Risky tokens require an explicit acknowledgement.

**Payment**: Solana Pay transfer-request URL + QR (`solana:<wallet>?amount&spl-token&memo`). **Invoices are stateless**: the whole invoice is base64url-encoded in the link (`/pay/<data>`), so there is nothing to host.

## Checkout experience
- **Payment flow:** `Confirming on Solana…` (progress ring) → animated checkmark + light canvas confetti (no animation libraries). Respects `prefers-reduced-motion`.
- **PDF receipt:** `Download PDF Receipt` generates `SF-XXXX-receipt.pdf` client-side with `jspdf` (lazy-loaded): PAID badge, invoice ref, wallets, billed amount, token paid, CoinGecko rate at transaction, Slippage Shield, Liquidity Guard verdict and CoinGecko verification footer. Demo receipts are labelled as simulated.
- **Creator page:** live "Client preview" invoice card next to the form.

## Honest limitations / next steps
- Payment confirmation is simulated in demo; production would poll the Solana Pay `reference` on-chain.
- The merchant receives the token the client chose; an auto swap-to-USDC via Jupiter on receipt is the natural next step.
- The impact model is an approximation; for large trades use a real Jupiter quote.

## Stack
Next.js 15 (App Router) · TypeScript · Tailwind CSS 3 · `qrcode`
