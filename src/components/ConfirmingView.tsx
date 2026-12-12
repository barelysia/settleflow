'use client';
import { useEffect, useState } from 'react';

const STEPS = ['Broadcasting transaction…', 'Confirming on Solana…', 'Finalizing settlement…'];
const DURATION_MS = 2150;
const CIRCUMFERENCE = 213.6;

export default function ConfirmingView({ symbol, exiting = false }: { symbol: string; exiting?: boolean }) {
  const [progress, setProgress] = useState(8);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(25);
      const t1 = setTimeout(() => setProgress(68), 700);
      const t2 = setTimeout(() => setProgress(100), 1500);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / DURATION_MS);
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      setProgress(Math.min(100, Math.round(8 + eased * 92)));
      if (ratio < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const shown = exiting ? 100 : progress;
  const step = shown < 38 ? 0 : shown < 80 ? 1 : 2;
  const dashOffset = CIRCUMFERENCE * (1 - shown / 100);

  return (
    <div className={`card ${exiting ? 'anim-confirm-out' : 'anim-fade-up'} mx-auto max-w-md space-y-5 py-10 text-center`} role="status" aria-live="polite">
      <div className="relative mx-auto h-24 w-24">
        <svg viewBox="0 0 80 80" className="h-24 w-24 -rotate-90">
          <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke="url(#sf-grad)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
          <defs>
            <linearGradient id="sf-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#a994ff" /><stop offset="100%" stopColor="#34d399" /></linearGradient>
          </defs>
        </svg>
        <svg viewBox="0 0 80 80" className="ring-spin absolute inset-0 h-24 w-24 opacity-60">
          <circle cx="40" cy="6" r="2.6" fill="#34d399" />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-emerald-300">
          {shown}%
        </span>
      </div>
      <div>
        <div key={step} className="anim-fade-up text-lg font-semibold">{STEPS[step]}</div>
        <p className="mt-1 text-xs text-white/75">Settling your {symbol} payment. Keep this tab open.</p>
      </div>
      <div className="mx-auto h-2 w-52 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#a994ff] to-emerald-400 transition-[width] duration-75"
          style={{ width: `${shown}%` }}
        />
      </div>
    </div>
  );
}
