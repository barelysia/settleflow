import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import HeaderNav from '@/components/HeaderNav';
import './globals.css';

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans' });
// Mono is used only for wallet addresses, mints and invoice refs, where character-by-character reading matters.
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'SettleFlow: invoice in fiat, get paid in any Solana token',
  description: 'Create an invoice in USD, IDR or EUR. Clients pay with any Solana token, and live CoinGecko liquidity data flags tokens you could not sell.',
  icons: { icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22><rect width=%2232%22 height=%2232%22 rx=%228%22 fill=%22%236c47ff%22/><text x=%2216%22 y=%2222.5%22 font-size=%2219%22 font-weight=%22700%22 text-anchor=%22middle%22 fill=%22white%22 font-family=%22sans-serif%22>S</text></svg>' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body className="font-[family-name:var(--font-sans)] text-white antialiased selection:bg-brand/50">
        <header className="sticky top-0 z-40 border-b border-white/[0.1] bg-[#0b0c12]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-5">
            <Link href="/" className="flex min-h-11 items-center gap-2.5 text-base font-bold tracking-tight">
              <span aria-hidden className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-bold">S</span>
              SettleFlow
            </Link>
            <HeaderNav />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-5 md:py-10">{children}</main>
        <footer className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 border-t border-white/[0.1] px-4 py-6 text-xs text-white/65 sm:px-5">
          <span>SettleFlow, built on Solana Pay</span>
          <span>FX rates and market depth from the CoinGecko API</span>
        </footer>
      </body>
    </html>
  );
}
