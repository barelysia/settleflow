import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'SettleFlow — Invoice in Fiat, Pay Safely in Any Solana Token',
  description: 'Create an invoice in USD, IDR, or EUR. Clients pay with any Solana token, guarded by live CoinGecko pool liquidity & slippage checks.',
  icons: { icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>⚡</text></svg>' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="font-[family-name:var(--font-sans)] text-white antialiased selection:bg-brand/40">
        <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#080910]/75 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
            <Link href="/" className="flex items-center gap-2.5 text-base font-bold tracking-tight">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-emerald-400 text-sm text-white shadow-md">⚡</span>
              <span>SettleFlow</span>
            </Link>
            <nav className="flex items-center gap-3 text-sm">
              <Link href="/" className="rounded-lg px-3 py-1.5 text-white/65 transition hover:bg-white/5 hover:text-white">Create</Link>
              <Link href="/demo" className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 font-medium text-white/90 transition hover:bg-white/10">10s Demo →</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-5 py-8 md:py-10">{children}</main>
        <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] px-5 py-6 text-xs text-white/35">
          <span>SettleFlow · Solana Pay Checkout</span>
          <span>Live market depth & FX powered by CoinGecko API</span>
        </footer>
      </body>
    </html>
  );
}
