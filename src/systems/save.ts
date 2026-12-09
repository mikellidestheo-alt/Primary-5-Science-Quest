import { SAVE_KEY } from '../config';

export interface TaskRecord { done: boolean; stars: number; wrong: number; hints: number; attempts: number }
export interface NoteStat { right: number; wrong: number }
export interface SaveData {
  version: 1;
  tasks: Record<string, TaskRecord>;
  notes: Record<string, NoteStat>;
  crystals: string[];
  chaptersDone: string[];
  introSeen: boolean;
  gameComplete: boolean;
  settings: { music: boolean; sfx: boolean };
  lastChapter: string | null;
}

const fresh = (): SaveData => ({
  version: 1, tasks: {}, notes: {}, crystals: [], chaptersDone: [], introSeen: false, gameComplete: false,
  settings: { music: true, sfx: true }, lastChapter: null
});

let data: SaveData = load();

function load(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.version === 1) return { ...fresh(), ...d, settings: { ...fresh().settings, ...(d.settings || {}) } };
    }
  } catch { /* ignore */ }
  return fresh();
}

function persist() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch { /* storage may be blocked */ }
}

export const save = {
  get data() { return data; },
  reset() { data = fresh(); persist(); },
  persist,
  task(id: string): TaskRecord {
    return data.tasks[id] ?? { done: false, stars: 0, wrong: 0, hints: 0, attempts: 0 };
  },
  isDone(id: string) { return !!data.tasks[id]?.done; },
  completeTask(id: string, stars: number, wrong: number, hints: number) {
    const prev = this.task(id);
    data.tasks[id] = {
      done: true, stars: Math.max(prev.stars, stars), wrong: prev.wrong + wrong, hints: prev.hints + hints,
      attempts: prev.attempts + 1
    };
    persist();
  },
  recordAnswer(refs: string[], ok: boolean) {
    for (const r of refs) {
      const s = data.notes[r] ?? { right: 0, wrong: 0 };
      if (ok) s.right++; else s.wrong++;
      data.notes[r] = s;
    }
    persist();
  },
  /** 0..1 or null when never answered */
  mastery(ref: string): number | null {
    const s = data.notes[ref];
    if (!s || s.right + s.wrong === 0) return null;
    return s.right / (s.right + s.wrong);
  },
  addCrystal(id: string) { if (!data.crystals.includes(id)) { data.crystals.push(id); persist(); } },
  chapterDone(id: string) { if (!data.chaptersDone.includes(id)) { data.chaptersDone.push(id); persist(); } },
  set<K extends keyof SaveData>(k: K, v: SaveData[K]) { data[k] = v; persist(); }
};
