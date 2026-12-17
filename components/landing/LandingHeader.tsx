'use client';

import * as React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  LayoutDashboard,
  Moon,
  PauseCircle,
  PlayCircle,
  Sun,
} from 'lucide-react';
import { useUiStore } from '@/lib/store/uiStore';
import { useReducedMotionSafe } from '@/components/animations/MotionPrimitives';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export function LandingHeader() {
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const reduceMotion = useUiStore((s) => s.reduceMotion);
  const toggleReduceMotion = useUiStore((s) => s.toggleReduceMotion);
  const motionSafeReduced = useReducedMotionSafe();
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={motionSafeReduced ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        motionSafeReduced ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }
      }
      className={cn(
        'sticky top-0 z-30 border-b bg-bg transition-colors duration-200',
        scrolled ? 'border-border-strong' : 'border-border'
      )}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2 rounded-sm font-serif text-lg font-semibold tracking-tight text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Compass
            className="h-4 w-4 text-accent transition-transform duration-300 group-hover:rotate-45"
            aria-hidden="true"
          />
          <span>DiscreteLab</span>
        </Link>

        <nav
          aria-label="Landing navigation"
          className="hidden items-center gap-4 text-sm text-text-muted lg:flex lg:gap-6"
        >
          {[
            { href: '#method', label: 'Method', anchor: true },
            { href: '#verification', label: 'Verification', anchor: true },
            { href: '#modules', label: 'Modules', anchor: true },
            { href: '/learn', label: 'Learn', anchor: false },
            { href: '/practice', label: 'Practice', anchor: false },
            { href: '/about', label: 'About', anchor: false },
          ].map((item) =>
            item.anchor ? (
              <a
                key={item.label}
                href={item.href}
                className="relative py-1 transition-colors duration-200 hover:text-text after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="relative py-1 transition-colors duration-200 hover:text-text after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:origin-left after:scale-x-0 after:bg-accent after:transition-transform after:duration-200 hover:after:scale-x-100"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={reduceMotion ? 'primary' : 'outline'}
            onClick={toggleReduceMotion}
            aria-pressed={reduceMotion}
            title="Toggle reduced motion"
          >
            {reduceMotion ? (
              <PauseCircle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">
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
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={motionSafeReduced ? false : { opacity: 0, rotate: -45, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={motionSafeReduced ? undefined : { opacity: 0, rotate: 45, scale: 0.7 }}
                transition={motionSafeReduced ? { duration: 0 } : { duration: 0.16 }}
                className="inline-flex items-center"
              >
                {theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </motion.span>
            </AnimatePresence>
            <span className="hidden lg:inline">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </Button>

          <Link href="/dashboard">
            <Button size="sm" variant="primary">
              <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dashboard</span>
            </Button>
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
