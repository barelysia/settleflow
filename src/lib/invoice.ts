import { FIATS, type Fiat } from './tokens';

export type Invoice = { c: Fiat; a: number; d: string; w: string; n?: string; t: number };

function toB64Url(s: string) {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64Url(s: string) {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0)));
}

/** Invoices are stateless: the whole invoice lives in the URL, so no database is needed. */
export const encodeInvoice = (inv: Invoice) => toB64Url(JSON.stringify(inv));

export function decodeInvoice(data: string): Invoice | null {
  try {
    const o = JSON.parse(fromB64Url(decodeURIComponent(data)));
    if (!FIATS.includes(o.c) || typeof o.a !== 'number' || !(o.a > 0) || typeof o.w !== 'string') return null;
    return { c: o.c, a: o.a, d: String(o.d ?? '').slice(0, 140), w: o.w, n: o.n ? String(o.n).slice(0, 40) : undefined, t: Number(o.t) || 0 };
  } catch {
    return null;
  }
}

export function invoiceRef(data: string) {
  let h = 5381;
  for (let i = 0; i < data.length; i++) h = ((h << 5) + h + data.charCodeAt(i)) >>> 0;
  return 'SF-' + h.toString(36).toUpperCase();
}

export const SAMPLE_INVOICE: Invoice = {
  c: 'USD',
  a: 250,
  d: 'Brand identity, final deliverables',
  w: '9xQeWvG816bUx9EPjHmaT23yvVM2ZWbrrpZb9PusVFin',
  n: 'Aria Studio',
  t: 1765000000000,
};
