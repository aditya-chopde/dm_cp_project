import { verifyK6Exhaustive } from '@/lib/math/ramsey';

export interface RamseyWorkerRequest {
  type: 'verify-k6';
}

export type RamseyWorkerResponse =
  | {
      type: 'progress';
      checked: number;
      total: number;
    }
  | {
      type: 'done';
      totalColorings: number;
      triangleFreeCount: number;
      redOnlyTriangleColorings: number;
      blueOnlyTriangleColorings: number;
      bothColorsTriangleColorings: number;
    };

self.onmessage = (event: MessageEvent<RamseyWorkerRequest>) => {
  if (event.data.type !== 'verify-k6') return;
  const result = verifyK6Exhaustive((checked, total) => {
    const progressMsg: RamseyWorkerResponse = {
      type: 'progress',
      checked,
      total,
    };
    self.postMessage(progressMsg);
  });
  const doneMsg: RamseyWorkerResponse = {
    type: 'done',
    ...result,
  };
  self.postMessage(doneMsg);
};
