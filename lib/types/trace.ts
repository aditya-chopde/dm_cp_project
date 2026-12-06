export type Verdict = 'guaranteed' | 'observed' | 'verified-exhaustive';

export interface Step<S> {
  id: string;
  title: string;
  explanation: string;
  latex?: string;
  highlight?: string[];
  state: S;
  verdict?: Verdict;
}

export type Trace<S> = Step<S>[];

export interface ValidationResult<T> {
  ok: boolean;
  value?: T;
  error?: string;
}
