'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Dices, LayoutDashboard } from 'lucide-react';
import { useReducedMotionSafe } from '@/components/animations/MotionPrimitives';
import { Button } from '@/components/ui/Button';
import { Katex } from '@/components/math/Katex';
import { VerdictBadge } from '@/components/math/VerdictBadge';
import { LandingHeader } from '@/components/landing/LandingHeader';
import { HeroTheoremPreview } from '@/components/landing/HeroTheoremPreview';
import { CoreLoopStrip } from '@/components/landing/CoreLoopStrip';
import { ModuleExplorerGrid } from '@/components/landing/ModuleExplorerGrid';

const EASE = [0.22, 1, 0.36, 1] as const;

const VERIFICATION_ITEMS = [
  {
    verdict: 'guaranteed' as const,
    detail: '13 > 12',
    example: 'Collision guaranteed whenever n > m; backed by deductive theorem precondition.',
  },
  {
    verdict: 'observed' as const,
    detail: 'Trial 1',
    example: 'Simulation runs with n ≤ m stay labeled "possible, not guaranteed."',
  },
  {
    verdict: 'verified-exhaustive' as const,
    detail: '32,768 cases',
    example: 'Every 2-coloring of K₆ checked directly by a background Web Worker.',
  },
] as const;

export default function LandingPage() {
  const reduceMotion = useReducedMotionSafe();

  const heroContainer = reduceMotion
    ? undefined
    : {
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: { staggerChildren: 0.07, delayChildren: 0.04 },
        },
      };

  const heroItem = reduceMotion
    ? undefined
    : {
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.34, ease: EASE } },
      };

  return (
    <div className="min-h-screen bg-bg text-text">
      <LandingHeader />

      <main className="mx-auto w-full max-w-6xl space-y-10 overflow-x-hidden px-4 py-8 sm:px-6 sm:py-12">
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.38, ease: EASE }}
          className="rounded-lg border border-border bg-surface p-6 sm:p-8"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <motion.div
              variants={heroContainer}
              initial={reduceMotion ? false : 'hidden'}
              animate="visible"
              className="space-y-4 lg:col-span-7"
            >
              <motion.p
                variants={heroItem}
                className="font-mono text-xs uppercase tracking-wider text-math"
              >
                Discrete Mathematics — Unit 3 Laboratory
              </motion.p>
              <motion.h1
                variants={heroItem}
                className="font-serif text-3xl font-medium tracking-tight text-text sm:text-4xl"
              >
                DiscreteLab — Interactive Visualizer for Advanced Combinatorial Techniques
              </motion.h1>
              <motion.p variants={heroItem} className="prose-lab text-text-muted">
                Explore advanced combinatorics through interactive simulations,
                mathematical proofs, visual experiments, and step-by-step problem
                solving.
              </motion.p>

              <motion.div
                variants={heroItem}
                className="flex flex-wrap items-center gap-3 pt-1"
              >
                <Link href="/unit-3/pigeonhole" className="group">
                  <Button variant="primary" size="lg">
                    <span>Start Exploring</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </Button>
                </Link>
                <Link href="/dashboard">
                  <Button variant="secondary" size="lg">
                    <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                    <span>Open Dashboard</span>
                  </Button>
                </Link>
                <Link href="/practice">
                  <Button variant="outline" size="lg">
                    <Dices className="h-4 w-4" aria-hidden="true" />
                    <span>Try Random Problem</span>
                  </Button>
                </Link>
              </motion.div>

              <motion.div
                variants={heroItem}
                className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/80 pt-3 text-xs text-text-subtle"
              >
                <span>
                  Exact <span className="font-mono text-text">BigInt</span> counts:{' '}
                  <Katex math="n!, \binom{n}{k}, D(n), \varphi(n)" />
                </span>
                <span>11 interactive proofs &amp; traces</span>
                <span>Web Worker exhaustive checks</span>
              </motion.div>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reduceMotion ? { duration: 0 } : { duration: 0.4, delay: 0.12, ease: EASE }}
              className="min-w-0 lg:col-span-5"
            >
              <HeroTheoremPreview />
            </motion.div>
          </div>
        </motion.section>

        <CoreLoopStrip />

        <motion.section
          id="verification"
          aria-label="Verification honesty"
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.38, ease: EASE }}
          className="scroll-mt-20 rounded-lg border border-border bg-surface p-5 space-y-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-math">
                Verification Honesty
              </p>
              <h2 className="mt-1 font-serif text-xl font-medium text-text">
                Every claim separates deductive proof from simulation
              </h2>
            </div>
            <Link href="/about" className="text-xs text-accent hover:underline">
              Read limits &amp; methodology
            </Link>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {VERIFICATION_ITEMS.map((item, idx) => (
              <motion.div
                key={item.verdict}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { duration: 0.28, delay: idx * 0.06, ease: EASE }
                }
                whileHover={reduceMotion ? undefined : { y: -2 }}
                className="rounded-md border border-border bg-bg p-4 space-y-2.5 transition-colors duration-200 hover:border-border-strong"
              >
                <VerdictBadge verdict={item.verdict} detail={item.detail} />
                <p className="font-serif text-sm leading-relaxed text-text-muted">
                  {item.example}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <ModuleExplorerGrid />

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs text-text-subtle">
          <p className="font-serif text-sm text-text-muted">
            DiscreteLab — Unit 3 Combinatorics Laboratory
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/dashboard" className="transition-colors hover:text-text">
              Dashboard
            </Link>
            <Link href="/learn" className="inline-flex items-center gap-1 transition-colors hover:text-text">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Learn Mode</span>
            </Link>
            <Link href="/practice" className="transition-colors hover:text-text">
              Practice
            </Link>
            <Link href="/about" className="transition-colors hover:text-text">
              About &amp; Verification
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
