export type Token = { symbol: string; name: string; mint: string; decimals: number; logo?: string; native?: boolean; stable?: boolean };

export const SOL_MINT = 'So11111111111111111111111111111111111111112';
export const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

export const PRESET_TOKENS: Token[] = [
  { symbol: 'USDC', name: 'USD Coin', mint: USDC_MINT, decimals: 6, stable: true, logo: 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' },
  { symbol: 'SOL', name: 'Solana', mint: SOL_MINT, decimals: 9, native: true, logo: 'https://assets.coingecko.com/coins/images/4128/small/solana.png' },
  { symbol: 'JUP', name: 'Jupiter', mint: 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN', decimals: 6, logo: 'https://assets.coingecko.com/coins/images/34188/small/jup.png' },
  { symbol: 'BONK', name: 'Bonk', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', decimals: 5, logo: 'https://assets.coingecko.com/coins/images/28600/small/bonk.jpg' },
  { symbol: 'WIF', name: 'dogwifhat', mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', decimals: 6, logo: 'https://assets.coingecko.com/coins/images/33566/small/dogwifhat.jpg' },
  { symbol: 'PENGU', name: 'Pudgy Penguins', mint: '2zMMhcVQEXDtdE6vsFS7S7D5oUodfJHE8vd1gnBouauv', decimals: 6, logo: 'https://assets.coingecko.com/coins/images/52622/small/PUDGY_PENGUINS_PENGU_PFP.png' },
];

export const FIATS = ['USD', 'IDR', 'EUR'] as const;
export type Fiat = (typeof FIATS)[number];

const B58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
export const isSolanaAddress = (s: string) => B58.test(s.trim());
