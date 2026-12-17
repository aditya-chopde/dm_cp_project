'use client';

import * as React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { useReducedMotionSafe } from '@/components/animations/MotionPrimitives';
import {
  PigeonholeMini,
  PREVIEW_EASE,
  RamseyMini,
  SieveMini,
  VennMini,
} from '@/components/landing/PreviewScenes';
import { cn } from '@/lib/utils';

type PreviewKey = 'pigeonhole' | 'venn' | 'sieve' | 'ramsey';

const TABS: ReadonlyArray<{
  key: PreviewKey;
  label: string;
  figure: string;
  href: string;
}> = [
    { key: 'pigeonhole', label: 'Pigeonhole', figure: 'Fig 1.1', href: '/unit-3/pigeonhole' },
    { key: 'venn', label: 'Venn IE', figure: 'Fig 1.2', href: '/unit-3/inclusion-exclusion' },
    { key: 'sieve', label: 'Sieve', figure: 'Fig 1.3', href: '/unit-3/prime-counting' },
    { key: 'ramsey', label: 'Ramsey K₅', figure: 'Fig 1.4', href: '/unit-3/ramsey' },
  ];

export function HeroTheoremPreview() {
  const [activeTab, setActiveTab] = React.useState<PreviewKey>('pigeonhole');
  const [paused, setPaused] = React.useState(false);
  const [tick, setTick] = React.useState(0);
  const reduceMotion = useReducedMotionSafe();

  React.useEffect(() => {
    if (paused || reduceMotion) return;
    const id = window.setInterval(() => {
      setTick((t) => {
        const next = t + 1;
        if (next % 6 === 0) {
          setActiveTab((cur) => {
            const idx = TABS.findIndex((x) => x.key === cur);
            return TABS[(idx + 1) % TABS.length]!.key;
          });
        }
        return next;
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [paused, reduceMotion]);

  const currentTab = TABS.find((t) => t.key === activeTab)!;
  const cycleStep = (tick % 6) + 1;
  const progressPct = Math.round((cycleStep / 6) * 100);

  return (
    <figure
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="rounded-lg border border-border bg-bg p-4 space-y-3 transition-colors duration-200 hover:border-border-strong"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <span className="font-mono text-xs text-math">
          {currentTab.figure} — Interactive Preview
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? 'Resume preview cycle' : 'Pause preview cycle'}
            className="inline-flex items-center gap-1 font-mono text-[11px] text-text-subtle transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
            {paused ? (
              <Play className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Pause className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{paused ? 'Paused' : 'Live'}</span>
          </button>
          <Link
            href={currentTab.href}
            className="group inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
          >
            <span>Open lab</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>

      <div
        className="flex flex-wrap gap-1 rounded-md border border-border bg-surface p-1"
        role="tablist"
        aria-label="Preview theorems"
      >
        {TABS.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setActiveTab(tab.key);
                setTick(0);
              }}
              className={cn(
                'relative flex-1 whitespace-nowrap rounded-sm px-2.5 py-1 text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                active ? 'text-accent-foreground' : 'text-text-muted hover:text-text'
              )}
            >
              {active ? (
                <motion.span
                  layoutId="hero-preview-pill"
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 34 }
                  }
                  className="absolute inset-0 rounded-sm bg-accent"
                />
              ) : null}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.99 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.25, ease: PREVIEW_EASE }}
          className="min-h-[168px]"
        >
          {activeTab === 'pigeonhole' ? (
            <PigeonholeMini tick={tick} reduceMotion={reduceMotion} />
          ) : null}
          {activeTab === 'venn' ? (
            <VennMini tick={tick} reduceMotion={reduceMotion} />
          ) : null}
          {activeTab === 'sieve' ? (
            <SieveMini tick={tick} reduceMotion={reduceMotion} />
          ) : null}
          {activeTab === 'ramsey' ? (
            <RamseyMini reduceMotion={reduceMotion} />
          ) : null}
        </motion.div>
      </AnimatePresence>

      <div className="h-0.5 w-full overflow-hidden rounded-full bg-border/60">
        <motion.div
          className="h-full bg-accent/80"
          animate={{ width: paused || reduceMotion ? '100%' : `${progressPct}%` }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.4, ease: PREVIEW_EASE }}
        />
      </div>
    </figure>
  );
}
