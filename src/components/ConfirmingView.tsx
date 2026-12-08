'use client';
import { useEffect, useState } from 'react';

const STEPS = ['Broadcasting transaction…', 'Confirming on Solana…', 'Finalizing…'];

export default function ConfirmingView({ symbol }: { symbol: string }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const a = setTimeout(() => setStep(1), 700);
    const b = setTimeout(() => setStep(2), 1700);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);

  return (
    <div className="card anim-fade-up mx-auto max-w-md space-y-5 py-10 text-center" role="status" aria-live="polite">
      <div className="relative mx-auto h-24 w-24">
        <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
          <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
          <circle cx="40" cy="40" r="34" fill="none" stroke="url(#sf-grad)" strokeWidth="5" strokeLinecap="round" className="ring-fill" />
          <defs>
            <linearGradient id="sf-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#a994ff" /><stop offset="100%" stopColor="#34d399" /></linearGradient>
          </defs>
        </svg>
        <svg viewBox="0 0 80 80" className="ring-spin absolute inset-0 h-24 w-24 opacity-60">
          <circle cx="40" cy="6" r="2.6" fill="#34d399" />
        </svg>
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-emerald-300">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18M5 10l7-7 7 7" />
          </svg>
        </span>
      </div>
      <div>
        <div key={step} className="anim-fade-up text-lg font-semibold">{STEPS[step]}</div>
        <p className="mt-1 text-xs text-white/70">Settling your {symbol} payment. Keep this tab open.</p>
      </div>
      <div className="mx-auto h-1.5 w-48 overflow-hidden rounded-full bg-white/10"><div className="shimmer h-full w-full" /></div>
    </div>
  );
}
