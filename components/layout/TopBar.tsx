'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, Moon, PauseCircle, PlayCircle, Sun } from 'lucide-react';
import { UNIT_3_MODULES } from '@/lib/modules';
import { useUiStore } from '@/lib/store/uiStore';
import { Button } from '@/components/ui/Button';

export function TopBar() {
  const pathname = usePathname();
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const reduceMotion = useUiStore((s) => s.reduceMotion);
  const toggleReduceMotion = useUiStore((s) => s.toggleReduceMotion);

  const activeModule = UNIT_3_MODULES.find((m) => m.href === pathname);

  let sectionTitle = 'Dashboard';
  if (activeModule) {
    sectionTitle = `${activeModule.number} ${activeModule.name}`;
  } else if (pathname.startsWith('/dashboard')) {
    sectionTitle = 'Dashboard';
  } else if (pathname.startsWith('/practice')) {
    sectionTitle = 'Practice Problem Generator';
  } else if (pathname.startsWith('/learn')) {
    sectionTitle = 'Learn Mode';
  } else if (pathname.startsWith('/about')) {
    sectionTitle = 'About & Verification Honesty';
  } else if (pathname.startsWith('/demo')) {
    sectionTitle = 'StepSolver Component Demo';
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-bg px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <Link
          href="/"
          className="flex items-center gap-2 font-serif text-base font-semibold text-text md:hidden"
        >
          <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>DiscreteLab</span>
        </Link>
        <span className="hidden font-mono text-xs text-text-subtle md:inline">
          Unit 3 /
        </span>
        <span className="truncate text-sm font-medium text-text">
          {sectionTitle}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant={reduceMotion ? 'primary' : 'outline'}
          onClick={toggleReduceMotion}
          aria-pressed={reduceMotion}
          title="Toggle reduced motion across all diagrams and transitions"
        >
          {reduceMotion ? (
            <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {reduceMotion ? 'Motion reduced' : 'Reduce motion'}
          </span>
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </span>
        </Button>
      </div>
    </header>
  );
}
