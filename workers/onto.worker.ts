import { enumerateSurjectionsCount } from '@/lib/math/ontoFunctions';

export interface OntoWorkerRequest {
  n: number;
  m: number;
}

export type OntoWorkerResponse =
  | {
      type: 'done';
      totalChecked: number;
      surjectiveCount: number;
    }
  | {
      type: 'error';
      message: string;
    };

self.onmessage = (event: MessageEvent<OntoWorkerRequest>) => {
  try {
    const { n, m } = event.data;
    const res = enumerateSurjectionsCount(n, m);
    const msg: OntoWorkerResponse = {
      type: 'done',
      totalChecked: res.totalChecked,
      surjectiveCount: res.surjectiveCount,
    };
    self.postMessage(msg);
  } catch (err) {
    const msg: OntoWorkerResponse = {
      type: 'error',
      message: err instanceof Error ? err.message : 'Worker error',
    };
    self.postMessage(msg);
  }
};
