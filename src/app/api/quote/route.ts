import { NextRequest, NextResponse } from 'next/server';
import { getMarket } from '@/lib/coingecko';
import { runGuard } from '@/lib/guard';
import { FIATS, isSolanaAddress, type Fiat } from '@/lib/tokens';

export const dynamic = 'force-dynamic';

/** GET /api/quote?mint=<solana mint>&fiat=USD|IDR|EUR&amount=<number> */
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const mint = (sp.get('mint') ?? '').trim();
  const fiat = (sp.get('fiat') ?? 'USD').toUpperCase() as Fiat;
  const amount = Number(sp.get('amount'));

  if (!isSolanaAddress(mint)) return NextResponse.json({ error: 'Invalid Solana mint address.' }, { status: 400 });
  if (!FIATS.includes(fiat)) return NextResponse.json({ error: 'Unsupported fiat.' }, { status: 400 });
  if (!(amount > 0) || amount > 1e12) return NextResponse.json({ error: 'Invalid amount.' }, { status: 400 });

  try {
    const m = await getMarket(mint);
    const usdValue = amount / m.fiatPerUsd[fiat];
    const guard = runGuard(m, usdValue);
    const fairTokens = usdValue / m.priceUsd;
    const tokenAmount = fairTokens * (1 + guard.bufferPct / 100);
    return NextResponse.json({
      token: { mint: m.mint, symbol: m.symbol, name: m.name, decimals: m.decimals, imageUrl: m.imageUrl },
      invoice: { fiat, amount, usdValue },
      rate: { priceUsd: m.priceUsd, priceFiat: m.priceUsd * m.fiatPerUsd[fiat], fiatPerUsd: m.fiatPerUsd[fiat] },
      fairTokens,
      tokenAmount,
      market: { liquidityUsd: m.liquidityUsd, volume24hUsd: m.volume24hUsd, marketCapUsd: m.marketCapUsd, change24hPct: m.change24hPct },
      guard,
      meta: { source: m.source, endpoints: m.sources, at: new Date().toISOString() },
    });
  } catch (e) {
    const notFound = e instanceof Error && e.message === 'TOKEN_NOT_FOUND';
    return NextResponse.json({ error: notFound ? 'CoinGecko has no market data for this mint — treat as high risk.' : 'Could not fetch rates, try again.' }, { status: notFound ? 404 : 502 });
  }
}
