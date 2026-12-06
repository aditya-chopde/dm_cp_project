import type { Trace } from '@/lib/types/trace';
import {
  analyzePigeonhole,
  runPigeonholeTrial,
  type PigeonholeTrialResult,
  type PlacementStrategy,
} from '@/lib/math/pigeonhole';

export interface PigeonholeStepState {
  objects: number;
  boxes: number;
  boxCounts: number[];
  placedCount: number;
  activeObject: number | null;
  activeBox: number | null;
  collisionBox: number | null;
  collisionGuaranteed: boolean;
  canAnimate: boolean;
}

export function buildPigeonholeTrace(
  objects: number,
  boxes: number,
  strategy: PlacementStrategy = 'sequential',
  trial?: PigeonholeTrialResult
): Trace<PigeonholeStepState> {
  const analysis = analyzePigeonhole(objects, boxes);

  if (!analysis.canAnimate) {
    return [
      {
        id: 'php-formula-compare',
        title: 'Compare n and m',
        explanation: `With n = ${objects.toLocaleString()} objects and m = ${boxes.toLocaleString()} boxes, the input exceeds the visual limit (objects ≤ 60, boxes ≤ 30), so the counting rule applies directly.`,
        latex: `n = ${objects}, \\quad m = ${boxes}`,
        highlight: ['n', 'm'],
        state: {
          objects,
          boxes,
          boxCounts: [],
          placedCount: 0,
          activeObject: null,
          activeBox: null,
          collisionBox: null,
          collisionGuaranteed: analysis.collisionGuaranteed,
          canAnimate: false,
        },
      },
      {
        id: 'php-formula-verdict',
        title: analysis.collisionGuaranteed
          ? 'Collision guaranteed by Pigeonhole Principle'
          : 'Collision possible, not guaranteed',
        explanation: analysis.collisionGuaranteed
          ? `Because n = ${objects} > m = ${boxes}, at least one box must hold at least 2 objects.`
          : `Because n = ${objects} ≤ m = ${boxes}, an injective placement into distinct boxes exists; a collision is possible under random placement, not guaranteed.`,
        latex: analysis.collisionGuaranteed
          ? `n = ${objects} > m = ${boxes} \\implies \\text{collision guaranteed}`
          : `n = ${objects} \\le m = ${boxes} \\implies P(\\text{no collision}) \\approx ${analysis.noCollisionProbability.toFixed(6)}`,
        highlight: analysis.collisionGuaranteed ? ['n > m'] : ['n <= m'],
        state: {
          objects,
          boxes,
          boxCounts: [],
          placedCount: objects,
          activeObject: null,
          activeBox: null,
          collisionBox: null,
          collisionGuaranteed: analysis.collisionGuaranteed,
          canAnimate: false,
        },
        verdict: analysis.collisionGuaranteed ? 'guaranteed' : 'observed',
      },
    ];
  }

  const run = trial ?? runPigeonholeTrial(objects, boxes, strategy);
  const steps: Trace<PigeonholeStepState> = [
    {
      id: 'php-init',
      title: 'Compare n and m',
      explanation: analysis.collisionGuaranteed
        ? `We place n = ${objects} objects into m = ${boxes} boxes. Since n > m, a collision is guaranteed before placement begins.`
        : `We place n = ${objects} objects into m = ${boxes} boxes. Since n ≤ m, a collision is possible, not guaranteed.`,
      latex: analysis.collisionGuaranteed
        ? `n = ${objects} > m = ${boxes}`
        : `n = ${objects} \\le m = ${boxes}`,
      highlight: ['n', 'm'],
      state: {
        objects,
        boxes,
        boxCounts: new Array<number>(boxes).fill(0),
        placedCount: 0,
        activeObject: null,
        activeBox: null,
        collisionBox: null,
        collisionGuaranteed: analysis.collisionGuaranteed,
        canAnimate: true,
      },
    },
  ];

  const runningCounts = new Array<number>(boxes).fill(0);
  let collisionBoxSeen: number | null = null;

  for (const p of run.placements) {
    runningCounts[p.boxIndex] = (runningCounts[p.boxIndex] ?? 0) + 1;
    if (p.causedCollision && collisionBoxSeen === null) {
      collisionBoxSeen = p.boxIndex;
    }

    steps.push({
      id: `php-place-${p.objectIndex + 1}`,
      title: p.causedCollision
        ? `Object ${p.objectIndex + 1} triggers collision in Box ${p.boxIndex + 1}`
        : `Place Object ${p.objectIndex + 1} into Box ${p.boxIndex + 1}`,
      explanation: p.causedCollision
        ? `Box ${p.boxIndex + 1} already held 1 object and now holds 2 objects, producing a collision.`
        : `Box ${p.boxIndex + 1} now holds ${runningCounts[p.boxIndex]} object${runningCounts[p.boxIndex] === 1 ? '' : 's'}.`,
      latex: `|B_{${p.boxIndex + 1}}| = ${runningCounts[p.boxIndex]}`,
      highlight: [`B_${p.boxIndex + 1}`],
      state: {
        objects,
        boxes,
        boxCounts: runningCounts.slice(),
        placedCount: p.objectIndex + 1,
        activeObject: p.objectIndex,
        activeBox: p.boxIndex,
        collisionBox: collisionBoxSeen,
        collisionGuaranteed: analysis.collisionGuaranteed,
        canAnimate: true,
      },
    });
  }

  // Final verdict step: backed strictly by theorem precondition when n > m, else observed trial outcome
  steps.push({
    id: 'php-verdict',
    title: analysis.collisionGuaranteed
      ? 'Theorem verdict: collision guaranteed'
      : run.hasCollision
        ? 'Trial outcome: collision observed (not guaranteed)'
        : 'Trial outcome: no collision observed',
    explanation: analysis.collisionGuaranteed
      ? `Because ${objects} > ${boxes}, every possible placement produces a collision (this trial agreed with the theorem).`
      : run.hasCollision
        ? `A collision occurred in Box ${run.firstCollisionBox! + 1}, but with ${objects} ≤ ${boxes} a collision is possible, not guaranteed.`
        : `All ${objects} objects landed in distinct boxes. Since ${objects} ≤ ${boxes}, avoiding collision is possible.`,
    latex: analysis.collisionGuaranteed
      ? `${objects} > ${boxes} \\implies \\exists\\, i,\\; |B_i| \\ge 2`
      : `P(\\text{no collision}) = \\frac{${analysis.noCollisionNum.toString()}}{${analysis.noCollisionDen.toString()}}`,
    highlight: analysis.collisionGuaranteed ? ['n > m'] : ['n <= m'],
    state: {
      objects,
      boxes,
      boxCounts: runningCounts.slice(),
      placedCount: objects,
      activeObject: null,
      activeBox: collisionBoxSeen,
      collisionBox: collisionBoxSeen,
      collisionGuaranteed: analysis.collisionGuaranteed,
      canAnimate: true,
    },
    verdict: analysis.collisionGuaranteed ? 'guaranteed' : 'observed',
  });

  return steps;
}
