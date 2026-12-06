import { describe, expect, it } from 'vitest';
import { UNIT_3_MODULES } from '@/lib/modules';
import {
  checkProblemAnswer,
  generateProblemForModule,
  type ProblemDifficulty,
} from '@/lib/problems/problemGenerator';

describe('Parametric problem generator', () => {
  it('generates valid problems with 5 hints and checkable answers across all 11 modules and 3 difficulties', () => {
    const difficulties: ProblemDifficulty[] = ['Easy', 'Medium', 'Hard'];
    for (const mod of UNIT_3_MODULES) {
      for (const diff of difficulties) {
        const p = generateProblemForModule(mod.slug, diff);
        expect(p.prompt.length).toBeGreaterThan(10);
        expect(p.hints).toHaveLength(5);
        expect(p.solutionSteps.length).toBeGreaterThan(0);
        expect(checkProblemAnswer(p, p.expectedAnswer)).toBe(true);
        expect(checkProblemAnswer(p, 'wrong-answer-xyz')).toBe(false);
      }
    }
  });
});
