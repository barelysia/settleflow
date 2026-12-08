'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Create' },
  { href: '/demo', label: 'Demo' },
] as const;

export default function HeaderNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex items-center gap-1.5 text-sm">
      {LINKS.map(({ href, label }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-11 items-center rounded-lg px-3.5 transition ${
              active
                ? 'bg-white/[0.09] font-semibold text-white'
                : 'font-medium text-white/75 hover:bg-white/[0.07] hover:text-white'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
