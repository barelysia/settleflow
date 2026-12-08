import Link from 'next/link';
import { notFound } from 'next/navigation';
import PayClient from '@/components/PayClient';
import { decodeInvoice } from '@/lib/invoice';

export const metadata = { title: 'Pay invoice — SettleFlow' };

export default async function PayPage({ params, searchParams }: { params: Promise<{ data: string }>; searchParams: Promise<{ demo?: string }> }) {
  const { data } = await params;
  const { demo } = await searchParams;
  const invoice = decodeInvoice(data);
  if (!invoice) notFound();
  return (
    <div className="space-y-4">
      <PayClient data={data} invoice={invoice} demo={demo === '1'} />
      <Link href="/" className="block text-center text-xs text-white/40 underline">Create your own invoice</Link>
    </div>
  );
}
