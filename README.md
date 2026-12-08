# SettleFlow

**Invoice in fiat. Get paid in any Solana token without getting stuck holding illiquid coins.**

Built for **Long Tail: Consumer Apps with CoinGecko Data** (Superteam Earn x CoinGecko).

- **Live Demo:** https://settleflow-zeta.vercel.app
- **1-Click Judge Sandbox (no wallet needed):** https://settleflow-zeta.vercel.app/demo

Freelancers and studios bill in **USD, IDR, or EUR**. Clients pay with whatever Solana token they hold (`USDC`, `SOL`, `JUP`, `BONK`, `WIF`, `PENGU`, any searched Solana pool token, or any pasted SPL mint address). Before a transfer is signed, SettleFlow evaluates live CoinGecko FX rates and on-chain Solana pool depth on the server, returning one clear verdict (**Safe to pay**, **Proceed with care**, or **High risk token**) and quoting an exact token amount with a **Slippage Shield** buffer so the recipient does not come up short when exiting into USDC.

---

## Test it in 10 seconds (no wallet required)

1. Open **https://settleflow-zeta.vercel.app/demo** and click **Open sample invoice**.
2. Switch between **SOL**, **USDC**, **BONK**, or search any Solana token (for example `RAY` or `ORCA`) to inspect live CoinGecko quotes, pool liquidity, 24h volume, and the Solana Pay QR code.
3. Click one of the **Try a high-risk token** micro-cap buttons (`SANTAHAT`, `dole`, `CLAUDIA`) to watch the Liquidity Guard flag thin pool depth, lock the QR code, and require explicit payer acknowledgment.
4. Unlock or pick a safe token, click **Simulate payment (demo)**, and click **Download PDF receipt** to inspect the client-side `SF-XXXX-receipt.pdf` with live CoinGecko rate and guard verification metadata.
5. Want to test the creator flow? Go to **https://settleflow-zeta.vercel.app**, click **Fill sample** (or enter your own amount and Solana address), click **Create invoice link**, and open the generated stateless checkout link.

---

## CoinGecko API integration (4 endpoints)

All market and pool lookups run server-side through `src/lib/coingecko.ts` (`GET /api/quote` and `GET /api/search`) so API keys never reach the browser. Responses are cached for 20 seconds via Next.js data revalidation, with automatic tier fallback (`CoinGecko Pro API` -> `CoinGecko Demo API` -> `CoinGecko Public API` -> labeled `Offline Demo Data` if offline or rate-limited). Every checkout card and PDF receipt displays the active data source.

```text
Browser
  ├─► GET /api/quote?mint&fiat&amount ──► src/lib/coingecko.ts (3 parallel calls)
  │                                            ├─► /simple/price
  │                                            ├─► /simple/token_price/solana
  │                                            └─► /onchain/networks/solana/tokens/{mint}?include=top_pools
  │                                       └──► src/lib/guard.ts (Liquidity & Slippage Guard)
  │
  └─► GET /api/search?q={query}       ──► src/lib/coingecko.ts
                                               └─► /onchain/search/pools?query={q}&network=solana&include=base_token
```

| CoinGecko Endpoint | Route | What SettleFlow uses it for |
|---|---|---|
| `/simple/price?ids=usd-coin&vs_currencies=usd,idr,eur` | `/api/quote` | Live fiat FX conversion (`USD`, `IDR`, `EUR`) anchored to USDC |
| `/simple/token_price/solana` | `/api/quote` | SPL token USD spot price, market cap, 24h trading volume, and 24h percentage change |
| `/onchain/networks/solana/tokens/{mint}?include=top_pools` | `/api/quote` | On-chain Solana pool reserve liquidity in USD (GeckoTerminal data), plus fallback metadata (`name`, `symbol`, `decimals`, `image_url`) for arbitrary unlisted mints |
| `/onchain/search/pools?query={q}&network=solana&include=base_token` | `/api/search` | Live Solana token search by ticker or name, ranked by 24h trading volume and capped liquidity so wash/empty pools do not outrank active tokens |

---

## How the Liquidity & Slippage Guard works

Implemented in `src/lib/guard.ts`:

1. **Exit price impact approximation:** Estimates the merchant's cost to swap the received tokens out using constant-product pool depth: `impact = tradeUsd / (liquidityUsd / 2 + tradeUsd)`.
2. **Multi-signal threshold check:** Checks five signals from CoinGecko (`pool liquidity`, `exit price impact`, `24h volume`, `24h price move`, and `market cap`). The worst signal determines the verdict:
   - **Caution (`Proceed with care`):** Pool liquidity `< $500K`, exit impact `> 1%`, 24h volume `< $500K`, or 24h move `> 10%`.
   - **High risk (`High risk token`):** Pool liquidity `< $50K`, exit impact `> 5%`, 24h volume `< $50K`, 24h move `> 25%`, or market cap `< $1M`. Locks the Solana Pay QR code until the payer explicitly acknowledges the liquidity warning.
3. **Slippage Shield buffer:** Quotes `fairTokens * (1 + bufferPct)` rounded up to token decimals (`0.5%` to `15%` for volatile tokens; `0%` for `USDC`), protecting the invoice creator against exit slippage and short-term volatility during the 5-minute quote window.
4. **Stateless invoices & Solana Pay:** The invoice payload (`currency`, `amount`, `description`, `recipient wallet`, `merchant name`, `timestamp`) is base64url-encoded directly into `/pay/<data>`, requiring zero database hosting. Checkout generates a standard non-custodial Solana Pay URI (`solana:<wallet>?amount=...&spl-token=...&memo=SF-XXXX`) and QR code for Phantom or Solflare.

---

## Local setup

### Prerequisites
- Node.js 18.18+ and npm

### 1. Install dependencies & configure `.env.local`

Copy `.env.example` to `.env.local`:

```bash
npm install
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
npm.cmd install
Copy-Item .env.example .env.local
```

Edit `.env.local` (optional; leaving `COINGECKO_API_KEY` empty runs automatically on the public CoinGecko API with offline fallback):

| Variable | Default | Description |
|---|---|---|
| `COINGECKO_API_KEY` | *(empty)* | Your CoinGecko API key. Sent server-side as `x-cg-pro-api-key` (or `x-cg-demo-api-key` when tier is `demo`). |
| `COINGECKO_API_TIER` | `pro` | Set `pro` for Pro/Analyst keys (`pro-api.coingecko.com`) or `demo` for free Demo keys (`api.coingecko.com`). |
| `SETTLEFLOW_DEMO_MODE` | `0` | Set to `1` to force deterministic offline demo data without making external network requests. |

### 2. Run development or production build

```bash
npm run dev
# Open http://localhost:3000 (or http://localhost:3000/demo)

npm run build && npm start
```

---

## Current scope & next steps

- **Demo settlement vs. on-chain polling:** Real wallets can scan the generated Solana Pay QR or click **Open in wallet** today. The **Simulate payment (demo)** button simulates confirmation for judges testing without spending funds; production merchant tracking would poll the Solana Pay `reference` key on-chain via RPC.
- **Post-receipt auto-settlement:** Payments go straight to the recipient's wallet in the payer's chosen SPL token; pairing Solana Pay with an optional Jupiter swap-to-USDC instruction is the natural next step.
- **Exact DEX routing on large invoices:** Constant-product reserve math works well as an instant pre-payment risk filter; large institutional invoices can pair CoinGecko pool screening with a live DEX router quote.

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 3 · `qrcode` · `jspdf`
