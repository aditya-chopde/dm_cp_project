'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Dices,
  Info,
  Layers,
  LayoutDashboard,
  X,
} from 'lucide-react';
import { UNIT_3_MODULES } from '@/lib/modules';
import { cn } from '@/lib/utils';

export function MobileNav() {
  const pathname = usePathname();
  const [sheetOpen, setSheetOpen] = React.useState(false);

  React.useEffect(() => {
    setSheetOpen(false);
  }, [pathname]);

  const inUnit3 = pathname.startsWith('/unit-3');

  return (
    <>
      {sheetOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setSheetOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {sheetOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Unit 3 Modules"
          className="fixed inset-x-0 bottom-14 z-50 max-h-[72vh] overflow-y-auto rounded-t-lg border-t border-border bg-surface p-4 md:hidden"
        >
          <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
            <h2 className="font-serif text-base font-medium text-text">
              Unit 3 — Combinatorial Modules
            </h2>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              aria-label="Close modules sheet"
              className="rounded-sm p-1 text-text-muted hover:bg-surface-elevated hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <ul className="grid grid-cols-1 gap-1.5">
            {UNIT_3_MODULES.map((mod) => {
              const active = pathname === mod.href;
              return (
                <li key={mod.slug}>
                  <Link
                    href={mod.href}
                    className={cn(
                      'flex items-center justify-between rounded-md border px-3 py-2 text-sm',
                      active
                        ? 'border-accent bg-accent-soft text-accent font-medium'
                        : 'border-border bg-bg text-text hover:bg-surface-elevated'
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="font-mono text-xs text-text-subtle">
                        {mod.number}
                      </span>
                      <span>{mod.name}</span>
                    </span>
                    <span className="text-xs text-text-subtle">
                      {mod.difficulty}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-border bg-surface px-2 md:hidden"
      >
        <Link
          href="/dashboard"
          className={cn(
            'flex flex-col items-center gap-0.5 rounded-sm px-2 py-1 text-[11px]',
            pathname.startsWith('/dashboard') ? 'text-accent font-medium' : 'text-text-muted'
          )}
        >
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          <span>Dashboard</span>
        </Link>

        <button
          type="button"
          onClick={() => setSheetOpen((prev) => !prev)}
          aria-expanded={sheetOpen}
          className={cn(
            'flex flex-col items-center gap-0.5 rounded-sm px-2 py-1 text-[11px]',
            inUnit3 || sheetOpen ? 'text-accent font-medium' : 'text-text-muted'
          )}
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>Modules</span>
        </button>

        <Link
          href="/practice"
          className={cn(
            'flex flex-col items-center gap-0.5 rounded-sm px-2 py-1 text-[11px]',
            pathname.startsWith('/practice')
              ? 'text-accent font-medium'
              : 'text-text-muted'
          )}
        >
          <Dices className="h-4 w-4" aria-hidden="true" />
          <span>Practice</span>
        </Link>

        <Link
          href="/learn"
          className={cn(
            'flex flex-col items-center gap-0.5 rounded-sm px-2 py-1 text-[11px]',
            pathname.startsWith('/learn')
              ? 'text-accent font-medium'
              : 'text-text-muted'
          )}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Learn</span>
        </Link>

        <Link
          href="/about"
          className={cn(
            'flex flex-col items-center gap-0.5 rounded-sm px-2 py-1 text-[11px]',
            pathname.startsWith('/about')
              ? 'text-accent font-medium'
              : 'text-text-muted'
          )}
        >
          <Info className="h-4 w-4" aria-hidden="true" />
          <span>About</span>
        </Link>
      </nav>
    </>
  );
}
