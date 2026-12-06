import type { Trace } from '@/lib/types/trace';
import { analyzeGeneralizedPigeonhole } from '@/lib/math/generalizedPigeonhole';

export interface GeneralizedPigeonholeStepState {
  objects: number;
  boxes: number;
  boxCounts: number[];
  placedCount: number;
  activeBox: number | null;
  ceilValue: number;
  floorValue: number;
  canAnimate: boolean;
}

export function buildGeneralizedPigeonholeTrace(
  objects: number,
  boxes: number
): Trace<GeneralizedPigeonholeStepState> {
  const analysis = analyzeGeneralizedPigeonhole(objects, boxes);

  if (!analysis.canAnimate) {
    return [
      {
        id: 'gphp-divide',
        title: 'Compute quotient and ceiling',
        explanation: `Divide n = ${objects} objects evenly among m = ${boxes} boxes. Even under the most balanced distribution, at least one box receives ceil(n/m) objects.`,
        latex: `\\left\\lceil \\frac{${objects}}{${boxes}} \\right\\rceil = ${analysis.ceilValue}`,
        highlight: ['n', 'm'],
        state: {
          objects,
          boxes,
          boxCounts: [],
          placedCount: 0,
          activeBox: null,
          ceilValue: analysis.ceilValue,
          floorValue: analysis.floorValue,
          canAnimate: false,
        },
      },
      {
        id: 'gphp-verdict',
        title: `At least ${analysis.ceilValue} objects guaranteed`,
        explanation: `Because ${objects} > ${analysis.kValue} · ${boxes} = ${analysis.kValue * boxes}, some box contains at least ${analysis.ceilValue} objects.`,
        latex: `${objects} > ${analysis.kValue}\\cdot ${boxes} \\implies \\max_i |B_i| \\ge ${analysis.ceilValue}`,
        highlight: ['ceil(n/m)'],
        state: {
          objects,
          boxes,
          boxCounts: [],
          placedCount: objects,
          activeBox: null,
          ceilValue: analysis.ceilValue,
          floorValue: analysis.floorValue,
          canAnimate: false,
        },
        verdict: 'guaranteed',
      },
    ];
  }

  const steps: Trace<GeneralizedPigeonholeStepState> = [
    {
      id: 'gphp-init',
      title: 'Initialize empty boxes for round-robin balance',
      explanation: `To keep the maximum box load as small as possible, we place n = ${objects} objects across m = ${boxes} boxes one round at a time.`,
      latex: `n = ${objects},\\quad m = ${boxes},\\quad \\left\\lfloor \\frac{${objects}}{${boxes}} \\right\\rfloor = ${analysis.floorValue}`,
      highlight: ['n', 'm'],
      state: {
        objects,
        boxes,
        boxCounts: new Array<number>(boxes).fill(0),
        placedCount: 0,
        activeBox: null,
        ceilValue: analysis.ceilValue,
        floorValue: analysis.floorValue,
        canAnimate: true,
      },
    },
  ];

  // Record one step per full round-robin pass, plus the final remainder pass
  const fullRounds = Math.floor(objects / boxes);
  const remainder = objects % boxes;
  const counts = new Array<number>(boxes).fill(0);

  for (let round = 1; round <= fullRounds; round++) {
    for (let b = 0; b < boxes; b++) {
      counts[b] = counts[b]! + 1;
    }
    steps.push({
      id: `gphp-round-${round}`,
      title: `Round ${round}: place 1 object in every box`,
      explanation: `After round ${round}, ${round * boxes} of ${objects} objects are placed and every box holds exactly ${round} object${round === 1 ? '' : 's'}.`,
      latex: `|B_1| = \\cdots = |B_{${boxes}}| = ${round}`,
      highlight: [`round ${round}`],
      state: {
        objects,
        boxes,
        boxCounts: counts.slice(),
        placedCount: round * boxes,
        activeBox: null,
        ceilValue: analysis.ceilValue,
        floorValue: analysis.floorValue,
        canAnimate: true,
      },
    });
  }

  for (let r = 0; r < remainder; r++) {
    counts[r] = counts[r]! + 1;
    steps.push({
      id: `gphp-rem-${r + 1}`,
      title: `Place remainder object into Box ${r + 1}`,
      explanation: `Box ${r + 1} rises from ${analysis.floorValue} to ${analysis.ceilValue} objects.`,
      latex: `|B_{${r + 1}}| = ${analysis.floorValue} + 1 = ${analysis.ceilValue}`,
      highlight: [`B_${r + 1}`],
      state: {
        objects,
        boxes,
        boxCounts: counts.slice(),
        placedCount: fullRounds * boxes + r + 1,
        activeBox: r,
        ceilValue: analysis.ceilValue,
        floorValue: analysis.floorValue,
        canAnimate: true,
      },
    });
  }

  steps.push({
    id: 'gphp-verdict',
    title: `Guaranteed minimum max-load: ${analysis.ceilValue}`,
    explanation: `Even under ideal round-robin balance, ${analysis.extraBoxesCount} box${analysis.extraBoxesCount === 1 ? ' reaches' : 'es reach'} ${analysis.ceilValue} objects. Equivalently, n = ${objects} > ${analysis.kValue}·${boxes} forces at least ${analysis.ceilValue} objects in some box.`,
    latex: `\\left\\lceil \\frac{${objects}}{${boxes}} \\right\\rceil = ${analysis.ceilValue}`,
    highlight: ['ceil(n/m)'],
    state: {
      objects,
      boxes,
      boxCounts: counts.slice(),
      placedCount: objects,
      activeBox: 0,
      ceilValue: analysis.ceilValue,
      floorValue: analysis.floorValue,
      canAnimate: true,
    },
    verdict: 'guaranteed',
  });

  return steps;
}
