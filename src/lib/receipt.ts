export type ReceiptData = {
  ref: string;
  paidAt: Date;
  merchant: string;
  wallet: string;
  description: string;
  fiat: string;
  fiatAmount: number;
  usdValue: number;
  tokenSymbol: string;
  tokenName: string;
  tokenMint: string;
  tokenAmountText: string;
  priceFiat: number;
  priceUsd: number;
  bufferPct: number;
  impactPct: number;
  verdict: 'safe' | 'caution' | 'risky';
  verdictHeadline: string;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  sourceLabel: string;
  endpoints: string[];
  simulated: boolean;
};

// jsPDF standard fonts are Latin-1 only: normalise typographic chars, drop the rest.
const t = (s: string) =>
  s
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/[^\u0020-\u00FF]/g, '?');

const money = (n: number, max = 2) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: max });
const compact = (n: number) => '$' + new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

export async function downloadReceiptPdf(r: ReceiptData) {
  const { jsPDF } = await import('jspdf'); // lazy: only loaded when the user downloads
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210, M = 18;
  const ink: [number, number, number] = [17, 19, 32];
  const gray: [number, number, number] = [110, 116, 135];
  const line: [number, number, number] = [228, 231, 238];

  // Header band
  doc.setFillColor(11, 12, 20);
  doc.rect(0, 0, W, 36, 'F');
  doc.setFillColor(124, 92, 255);
  doc.roundedRect(M, 10, 14, 14, 3.5, 3.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('S', M + 7, 19.6, { align: 'center' });
  doc.setFontSize(17);
  doc.text('SettleFlow', M + 19, 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(170, 176, 198);
  doc.text('Payment Receipt', M + 19, 24);
  doc.setFont('courier', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(t(r.ref), W - M, 18, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(170, 176, 198);
  doc.text('RECEIPT NUMBER', W - M, 23.5, { align: 'right' });

  // PAID badge + date
  doc.setFillColor(16, 185, 129);
  doc.roundedRect(M, 45, 24, 8.5, 4.25, 4.25, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('PAID', M + 12, 50.7, { align: 'center' });
  const when = r.paidAt.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'short' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...gray);
  doc.text(t(when), M + 29, 50.7);

  // Amount hero
  doc.setTextColor(...ink);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(28);
  doc.text(t(`${money(r.fiatAmount)} ${r.fiat}`), M, 70);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(...gray);
  doc.text(t(`Settled with ${r.tokenAmountText} ${r.tokenSymbol}  (approx. $${money(r.usdValue)} USD)`), M, 77);

  let y = 88;
  const section = (title: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...gray);
    doc.text(title, M, y);
    y += 2.5;
    doc.setDrawColor(...line);
    doc.setLineWidth(0.3);
    doc.line(M, y, W - M, y);
    y += 6;
  };
  const row = (label: string, value: string, opts: { mono?: boolean; color?: [number, number, number] } = {}) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...gray);
    doc.text(label, M, y);
    doc.setFont(opts.mono ? 'courier' : 'helvetica', opts.mono ? 'normal' : 'bold');
    doc.setFontSize(opts.mono ? 8.5 : 9.5);
    doc.setTextColor(...(opts.color ?? ink));
    const lines = doc.splitTextToSize(t(value), 112) as string[];
    doc.text(lines, W - M, y, { align: 'right' });
    y += Math.max(1, lines.length) * 4.8 + 3.2;
  };

  section('TRANSACTION');
  row('Invoice reference', r.ref);
  row('Merchant', r.merchant);
  row('Recipient wallet', r.wallet, { mono: true });
  row('Description', r.description);
  row('Status', r.simulated ? 'Paid - demo (simulated) payment' : 'Paid - confirmed on Solana', { color: [5, 150, 105] });
  y += 4;

  section('PAYMENT DETAILS');
  row('Amount billed', `${money(r.fiatAmount)} ${r.fiat}`);
  row('Paid with', `${r.tokenAmountText} ${r.tokenSymbol} (${r.tokenName})`);
  row('Token mint', r.tokenMint, { mono: true });
  const rate = r.priceFiat < 0.01 ? r.priceFiat.toPrecision(3) : money(r.priceFiat, 4);
  row('CoinGecko rate at transaction', `1 ${r.tokenSymbol} = ${rate} ${r.fiat}  (USD ${r.priceUsd < 0.01 ? r.priceUsd.toPrecision(3) : money(r.priceUsd, 4)})`);
  row('Slippage Shield', r.bufferPct > 0 ? `+${r.bufferPct}% buffer (est. exit impact ${r.impactPct.toFixed(2)}%)` : 'No buffer needed (stablecoin)');
  const vcol: Record<string, [number, number, number]> = { safe: [5, 150, 105], caution: [217, 119, 6], risky: [220, 38, 38] };
  row('Liquidity Guard verdict', r.verdictHeadline, { color: vcol[r.verdict] });
  if (r.liquidityUsd != null) row('Pool liquidity', compact(r.liquidityUsd));
  if (r.volume24hUsd != null) row('24h volume', compact(r.volume24hUsd));

  // Total paid highlight
  y += 2;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(M, y, W - 2 * M, 22, 3, 3, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(4, 120, 87);
  doc.text('TOTAL PAID', M + 6, y + 8);
  doc.setFontSize(15);
  doc.setTextColor(...ink);
  doc.text(t(`${r.tokenAmountText} ${r.tokenSymbol}`), M + 6, y + 16.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...gray);
  doc.text(t(`covers ${money(r.fiatAmount)} ${r.fiat} (approx. $${money(r.usdValue)} USD)`), W - M - 6, y + 14, { align: 'right' });

  // Verification footer
  const fy = 262;
  doc.setFillColor(246, 247, 251);
  doc.roundedRect(M, fy - 7, W - 2 * M, 22, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...ink);
  doc.text('Verified with CoinGecko API', M + 5, fy);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...gray);
  const note = `Fiat FX, token price, 24h volume/volatility and on-chain pool liquidity via ${r.sourceLabel}. ` +
    (r.simulated ? 'This is a demo receipt: no on-chain transfer took place. ' : '') +
    'Generated by SettleFlow - Solana Pay checkout.';
  doc.text(doc.splitTextToSize(t(note), W - 2 * M - 10) as string[], M + 5, fy + 4.5);

  doc.save(`${r.ref}-receipt.pdf`);
}
