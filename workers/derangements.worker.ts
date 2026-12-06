import {
  generatePermutationsBatched,
  type DerangementPermutationRecord,
} from '@/lib/math/derangements';

export interface DerangementWorkerRequest {
  type: 'start';
  n: number;
  batchSize?: number;
}

export type DerangementWorkerResponse =
  | {
      type: 'batch';
      records: DerangementPermutationRecord[];
      processed: number;
      derangementsSoFar: number;
    }
  | {
      type: 'done';
      totalProcessed: number;
      totalDerangements: number;
    }
  | {
      type: 'error';
      message: string;
    };

self.onmessage = (event: MessageEvent<DerangementWorkerRequest>) => {
  const msg = event.data;
  if (msg.type !== 'start') return;

  try {
    let processed = 0;
    let derangementsSoFar = 0;
    const gen = generatePermutationsBatched(msg.n, msg.batchSize ?? 200);
    for (const batch of gen) {
      processed += batch.length;
      for (const r of batch) {
        if (r.isDerangement) derangementsSoFar++;
      }
      const response: DerangementWorkerResponse = {
        type: 'batch',
        records: batch,
        processed,
        derangementsSoFar,
      };
      self.postMessage(response);
    }
    const doneMsg: DerangementWorkerResponse = {
      type: 'done',
      totalProcessed: processed,
      totalDerangements: derangementsSoFar,
    };
    self.postMessage(doneMsg);
  } catch (err) {
    const errMsg: DerangementWorkerResponse = {
      type: 'error',
      message: err instanceof Error ? err.message : 'Worker enumeration error',
    };
    self.postMessage(errMsg);
  }
};
