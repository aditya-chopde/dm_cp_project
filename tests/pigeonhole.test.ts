import { describe, expect, it } from 'vitest';
import {
  analyzePigeonhole,
  exactNoCollisionRatio,
  runPigeonholeTrial,
} from '@/lib/math/pigeonhole';
import { analyzeGeneralizedPigeonhole } from '@/lib/math/generalizedPigeonhole';

describe('Pigeonhole & Generalized Pigeonhole math', () => {
  it('computes exact rational no-collision probability m!/((m-n)!*m^n)', () => {
    // 3 objects, 5 boxes: (5*4*3) / 5^3 = 60 / 125 = 12 / 25
    const r = exactNoCollisionRatio(3, 5);
    expect(r.num).toBe(12n);
    expect(r.den).toBe(25n);
    expect(r.decimal).toBeCloseTo(0.48, 10);

    // 13 objects, 12 boxes: guaranteed collision -> 0/1
    const a = analyzePigeonhole(13, 12);
    expect(a.collisionGuaranteed).toBe(true);
    expect(a.noCollisionNum).toBe(0n);
    expect(a.noCollisionDen).toBe(1n);
  });

  it('detects collision in every trial when n > m and handles n <= m honestly', () => {
    const t1 = runPigeonholeTrial(13, 12, 'sequential');
    expect(t1.hasCollision).toBe(true);
    expect(t1.firstCollisionBox).toBe(0);
    expect(t1.firstCollisionStep).toBe(13);

    const t2 = runPigeonholeTrial(8, 10, 'sequential');
    expect(t2.hasCollision).toBe(false);
    expect(t2.maxOccupancy).toBe(1);
  });

  it('computes Generalized Pigeonhole 25 objects in 6 boxes -> ceil = 5', () => {
    const g = analyzeGeneralizedPigeonhole(25, 6);
    expect(g.ceilValue).toBe(5);
    expect(g.floorValue).toBe(4);
    expect(g.extraBoxesCount).toBe(1);
    expect(g.kValue).toBe(4);
    expect(g.roundRobinDistribution).toEqual([5, 4, 4, 4, 4, 4]);
  });
});
