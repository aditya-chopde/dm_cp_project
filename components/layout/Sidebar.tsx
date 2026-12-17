'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Compass,
  Dices,
  Info,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { UNIT_3_MODULES } from '@/lib/modules';
import { useUiStore } from '@/lib/store/uiStore';
import { cn } from '@/lib/utils';

const TOP_LINKS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/practice', label: 'Practice', icon: Dices },
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/about', label: 'About', icon: Info },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleCollapsed = useUiStore((s) => s.toggleSidebarCollapsed);

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        'hidden md:sticky md:top-0 md:flex md:h-screen md:flex-col md:shrink-0 border-r border-border bg-surface transition-[width] duration-200',
        collapsed ? 'md:w-16' : 'md:w-56 lg:w-64 xl:w-72'
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-border px-3.5">
        {!collapsed ? (
          <Link
            href="/"
            className="flex items-center gap-2 font-serif text-base font-semibold tracking-tight text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            <Compass className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>DiscreteLab</span>
          </Link>
        ) : (
          <Link
            href="/"
            aria-label="DiscreteLab Dashboard"
            className="mx-auto flex h-8 w-8 items-center justify-center rounded-sm text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}

        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="rounded-sm p-1.5 text-text-muted hover:bg-surface-elevated hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        <div>
          {!collapsed ? (
            <p className="px-2 pb-1.5 font-mono text-[11px] uppercase tracking-wider text-text-subtle">
              Laboratory
            </p>
          ) : null}
          <ul className="space-y-0.5">
            {TOP_LINKS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                      active
                        ? 'bg-accent-soft text-accent font-medium'
                        : 'text-text-muted hover:bg-surface-elevated hover:text-text',
                      collapsed && 'justify-center px-0'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!collapsed ? <span>{item.label}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          {!collapsed ? (
            <p className="px-2 pb-1.5 font-mono text-[11px] uppercase tracking-wider text-text-subtle">
              Unit 3 — Combinatorics
            </p>
          ) : null}
          <ul className="space-y-0.5">
            {UNIT_3_MODULES.map((mod) => {
              const active = pathname === mod.href;
              return (
                <li key={mod.slug}>
                  <Link
                    href={mod.href}
                    title={collapsed ? `${mod.number} ${mod.name}` : undefined}
                    className={cn(
                      'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                      active
                        ? 'bg-accent-soft text-accent font-medium'
                        : 'text-text-muted hover:bg-surface-elevated hover:text-text',
                      collapsed && 'justify-center px-0'
                    )}
                  >
                    <span
                      className={cn(
                        'shrink-0 font-mono text-xs',
                        active ? 'text-accent' : 'text-text-subtle'
                      )}
                    >
                      {mod.number}
                    </span>
                    {!collapsed ? (
                      <span className="truncate">{mod.shortName}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </aside>
  );
}
