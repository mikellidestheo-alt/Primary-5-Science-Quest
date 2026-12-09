/** global UI blocking counter: while > 0 the Phaser scene ignores pointer input */
export const uiState = {
  blocking: 0,
  block() { this.blocking++; },
  unblock() { this.blocking = Math.max(0, this.blocking - 1); },
  get blocked() { return this.blocking > 0; }
};

export function wait(ms: number): Promise<void> { return new Promise(r => setTimeout(r, ms)); }

/** deterministic-ish shuffle helper */
export function shuffle<T>(arr: T[], rnd: () => number = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
