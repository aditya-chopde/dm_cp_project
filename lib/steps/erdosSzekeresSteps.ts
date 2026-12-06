import type { Trace } from '@/lib/types/trace';
import {
  checkErdosSzekeresGuarantee,
  computeErdosSzekeresDP,
} from '@/lib/math/erdosSzekeres';

export interface ErdosSzekeresStepState {
  sequence: number[];
  activeIndex: number | null;
  inc: number[];
  dec: number[];
  lisIndices: number[];
  ldsIndices: number[];
  bestIncSoFar: number;
  bestDecSoFar: number;
}

export function buildErdosSzekeresTrace(
  sequence: number[],
  r = 3,
  s = 3
): Trace<ErdosSzekeresStepState> {
  const result = computeErdosSzekeresDP(sequence);
  const guarantee = checkErdosSzekeresGuarantee(
    sequence.length,
    result.hasDuplicates,
    r,
    s
  );
  const n = sequence.length;

  const steps: Trace<ErdosSzekeresStepState> = [
    {
      id: 'es-init',
      title: `Initialize DP on sequence of length ${n}`,
      explanation: guarantee.guaranteeApplies
        ? `All ${n} values are distinct and ${n} ≥ (${r}-1)(${s}-1)+1 = ${guarantee.requiredLength}, so an increasing subsequence of length ${r} or a decreasing one of length ${s} is guaranteed.`
        : result.hasDuplicates
          ? `The sequence contains duplicate values; the strict Erdős–Szekeres theorem requires distinct entries, though DP still finds the longest strictly monotone subsequences.`
          : `Sequence length ${n} < (${r}-1)(${s}-1)+1 = ${guarantee.requiredLength}, so length (${r}, ${s}) is not guaranteed by the theorem alone.`,
      latex: `(${r}-1)(${s}-1)+1 = ${guarantee.requiredLength},\\quad n = ${n}`,
      highlight: ['n', 'r', 's'],
      state: {
        sequence: result.sequence,
        activeIndex: null,
        inc: new Array<number>(n).fill(0),
        dec: new Array<number>(n).fill(0),
        lisIndices: [],
        ldsIndices: [],
        bestIncSoFar: 0,
        bestDecSoFar: 0,
      },
    },
  ];

  const runningInc = new Array<number>(n).fill(0);
  const runningDec = new Array<number>(n).fill(0);
  let bestInc = 0;
  let bestDec = 0;

  for (const info of result.dpTraceInfo) {
    runningInc[info.i] = info.incAfter;
    runningDec[info.i] = info.decAfter;
    if (info.incAfter > bestInc) bestInc = info.incAfter;
    if (info.decAfter > bestDec) bestDec = info.decAfter;

    steps.push({
      id: `es-dp-${info.i}`,
      title: `Position ${info.i + 1} (value ${info.value}): label (${info.incAfter}, ${info.decAfter})`,
      explanation: `Scanning j < ${info.i + 1} gives longest strictly increasing ending here inc[${info.i + 1}] = ${info.incAfter} and decreasing dec[${info.i + 1}] = ${info.decAfter}.`,
      latex: `\\bigl(\\text{inc}[${info.i + 1}],\\,\\text{dec}[${info.i + 1}]\\bigr) = (${info.incAfter},\\,${info.decAfter})`,
      highlight: [`i=${info.i + 1}`],
      state: {
        sequence: result.sequence,
        activeIndex: info.i,
        inc: runningInc.slice(),
        dec: runningDec.slice(),
        lisIndices: [],
        ldsIndices: [],
        bestIncSoFar: bestInc,
        bestDecSoFar: bestDec,
      },
    });
  }

  const meetsTarget =
    result.maxIncLength >= r || result.maxDecLength >= s;

  steps.push({
    id: 'es-verdict',
    title: `Longest inc = ${result.maxIncLength}, longest dec = ${result.maxDecLength}`,
    explanation: guarantee.guaranteeApplies
      ? `Guaranteed by Erdős–Szekeres (${n} ≥ ${guarantee.requiredLength} with distinct elements): LIS = [${result.lisValues.join(', ')}] (len ${result.maxIncLength}), LDS = [${result.ldsValues.join(', ')}] (len ${result.maxDecLength}).`
      : meetsTarget
        ? `DP finds LIS = [${result.lisValues.join(', ')}] (len ${result.maxIncLength}) and LDS = [${result.ldsValues.join(', ')}] (len ${result.maxDecLength}).`
        : `DP finds LIS length ${result.maxIncLength} and LDS length ${result.maxDecLength}.`,
    latex: `\\text{LIS} = ${result.maxIncLength},\\quad \\text{LDS} = ${result.maxDecLength}`,
    highlight: ['LIS', 'LDS'],
    state: {
      sequence: result.sequence,
      activeIndex: null,
      inc: result.inc,
      dec: result.dec,
      lisIndices: result.lisIndices,
      ldsIndices: result.ldsIndices,
      bestIncSoFar: result.maxIncLength,
      bestDecSoFar: result.maxDecLength,
    },
    verdict: guarantee.guaranteeApplies ? 'guaranteed' : 'verified-exhaustive',
  });

  return steps;
}
