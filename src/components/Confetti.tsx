'use client';
import { useEffect, useRef } from 'react';

/** Lightweight emerald particle burst on a canvas (no deps). Auto-cleans after ~2.4s. */
export default function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = (canvas.width = window.innerWidth * dpr);
    const h = (canvas.height = window.innerHeight * dpr);
    const colors = ['#34d399', '#10b981', '#6ee7b7', '#a7f3d0', '#a994ff'];
    const ox = w / 2, oy = h * 0.34;
    const parts = Array.from({ length: 80 }, () => {
      const a = Math.random() * Math.PI * 2;
      const s = (3 + Math.random() * 7) * dpr;
      return { x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 3 * dpr, r: (2 + Math.random() * 3.5) * dpr, c: colors[(Math.random() * colors.length) | 0], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, sq: Math.random() > 0.5 };
    });
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = (now - start) / 2400;
      ctx.clearRect(0, 0, w, h);
      if (p >= 1) return;
      ctx.globalAlpha = Math.max(0, 1 - p * p);
      for (const q of parts) {
        q.vy += 0.16 * dpr; q.vx *= 0.99; q.x += q.vx; q.y += q.vy; q.rot += q.vr;
        ctx.fillStyle = q.c;
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot);
        if (q.sq) ctx.fillRect(-q.r, -q.r / 2, q.r * 2, q.r); else { ctx.beginPath(); ctx.arc(0, 0, q.r / 1.4, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-50 h-full w-full" />;
}
