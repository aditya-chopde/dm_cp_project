'use client';

import * as React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FastForward,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';

export interface PlaybackControlsProps {
  currentIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onReset: () => void;
  onAutoSolve: () => void;
  onSpeedChange: (speed: number) => void;
}

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5, 2, 3, 4] as const;

export function PlaybackControls({
  currentIndex,
  totalSteps,
  isPlaying,
  speed,
  onPrev,
  onNext,
  onTogglePlay,
  onReset,
  onAutoSolve,
  onSpeedChange,
}: PlaybackControlsProps) {
  const atStart = currentIndex <= 0;
  const atEnd = currentIndex >= totalSteps - 1;
  const speedIdx = Math.max(
    0,
    SPEED_OPTIONS.findIndex((s) => s === speed)
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface-elevated/60 px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          size="sm"
          variant="outline"
          onClick={onPrev}
          disabled={atStart}
          aria-label="Previous step (Left arrow)"
          title="Previous step (Left arrow)"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <Button
          size="sm"
          variant="primary"
          onClick={onTogglePlay}
          disabled={totalSteps <= 1}
          aria-label={isPlaying ? 'Pause playback (Space)' : 'Play steps (Space)'}
          title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" />
              <span>Play</span>
            </>
          )}
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={onNext}
          disabled={atEnd}
          aria-label="Next step (Right arrow)"
          title="Next step (Right arrow)"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-4 w-4" />
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={onReset}
          disabled={atStart && !isPlaying}
          aria-label="Reset to step 1 (R)"
          title="Reset (R)"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="hidden md:inline">Reset</span>
        </Button>

        <Button
          size="sm"
          variant="secondary"
          onClick={onAutoSolve}
          disabled={atEnd}
          aria-label="Jump to final solved step"
          title="Auto-solve to final step"
        >
          <FastForward className="h-4 w-4" />
          <span>Auto-solve</span>
        </Button>
      </div>

      <div className="flex items-center gap-2.5">
        <span className="font-mono text-xs text-text-muted">
          Speed {speed}x
        </span>
        <Slider
          label="Playback speed"
          min={0}
          max={SPEED_OPTIONS.length - 1}
          step={1}
          value={speedIdx}
          onChange={(idx) => {
            const next = SPEED_OPTIONS[idx];
            if (next !== undefined) onSpeedChange(next);
          }}
        />
      </div>
    </div>
  );
}
