import { NextRequest, NextResponse } from 'next/server';
import { searchSolanaTokens } from '@/lib/coingecko';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';
  if (q.length < 2 || q.length > 64) {
    return NextResponse.json({ results: [] });
  }
  const results = await searchSolanaTokens(q);
  return NextResponse.json({ results });
}
