export interface PuzzleApi {
  /** wrong answer: shake + Professor feedback, counts against stars; refs default to the task's notes */
  wrong(msg: string, refs?: string[]): void;
  /** a correct sub-answer (quiz question etc.) that doesn't finish the task */
  right(msg?: string, refs?: string[]): void;
  /** the whole task is solved */
  solve(msg?: string): void;
  /** record an answer silently (no sound / speech); wrong ones still count against stars */
  mark(ok: boolean, refs?: string[]): void;
  say(msg: string, kind?: 'good' | 'bad' | 'info'): void;
  setCanCheck(v: boolean): void;
  hideCheck(): void;
  refs: string[];
}
export interface PuzzleInstance {
  /** partial = a correct step on the way (not a wrong answer, but the task isn't finished) */
  check?(): { ok: boolean; msg?: string; partial?: boolean };
  destroy?(): void;
}
export type PuzzleFactory = (root: HTMLElement, params: any, api: PuzzleApi) => PuzzleInstance;
