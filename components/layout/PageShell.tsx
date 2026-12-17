'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileNav } from './MobileNav';
import { useUiStore } from '@/lib/store/uiStore';

export function PageShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const theme = useUiStore((s) => s.theme);
  const reduceMotion = useUiStore((s) => s.reduceMotion);

  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    root.dataset.reduceMotion = reduceMotion ? 'true' : 'false';
  }, [theme, reduceMotion]);

  if (pathname === '/') {
    return <div className="min-h-screen bg-bg text-text">{children}</div>;
  }

  return (
    <div className="flex min-h-screen bg-bg text-text">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 overflow-x-hidden px-4 py-6 pb-24 sm:px-6 md:pb-10">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
