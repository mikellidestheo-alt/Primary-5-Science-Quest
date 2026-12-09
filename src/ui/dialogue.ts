import { layer, h } from './stage';
import { url } from '../assets';
import { sound } from '../systems/audio';
import { uiState } from './state';

export interface Line { who: string; text: string; mood?: string }
interface Speaker { name: string; kind: 'elia' | 'prof' | 'npc'; img?: string }

export const SPEAKERS: Record<string, Speaker> = {
  elia: { name: 'Elia', kind: 'elia' },
  prof: { name: 'Professor Fizzwhistle', kind: 'prof' },
  pharaoh: { name: 'Pharaoh', kind: 'npc', img: 'npc_pharaoh' },
  cat: { name: 'Sacred Cat', kind: 'npc', img: 'npc_cat' },
  mammoth: { name: 'Baby Mammoth', kind: 'npc', img: 'npc_mammoth' },
  captain: { name: 'Captain Soggybeard', kind: 'npc', img: 'npc_captain' },
  parrot: { name: 'Parrot', kind: 'npc', img: 'npc_parrot' },
  king: { name: 'King Fussington', kind: 'npc', img: 'npc_king' },
  jester: { name: 'Jester', kind: 'npc', img: 'npc_jester' },
  machine: { name: 'Chrono-Wobbler', kind: 'npc', img: 'machine_idle' }
};

export function portraitUrl(who: string, mood?: string): { src: string; npc: boolean } {
  const s = SPEAKERS[who] ?? SPEAKERS.prof;
  if (s.kind === 'elia') return { src: url(`elia_p_${mood || 'happy'}`), npc: false };
  if (s.kind === 'prof') return { src: url(`prof_p_${mood || 'happy'}`), npc: false };
  return { src: url(s.img!), npc: true };
}

export interface SayHooks { start?: (who: string) => void; end?: () => void }

let active: Promise<void> = Promise.resolve();

export const dialogue = {
  /** show a sequence of lines; resolves when the player has tapped through the last one */
  say(lines: Line[], hooks: SayHooks = {}): Promise<void> {
    // queue so overlapping calls never fight
    const run = active.then(() => play(lines, hooks));
    active = run.catch(() => { /* ignore */ });
    return run;
  }
};

async function play(lines: Line[], hooks: SayHooks) {
  const root = layer('dialogue');
  uiState.block();
  // a tap ANYWHERE moves the conversation on, not just a tap on the speech bubble
  const catcher = h('div', 'dlg-catch'); catcher.style.cssText = 'position:absolute;inset:0;pointer-events:auto';
  let advanceNow: ((e?: Event) => void) | null = null;
  catcher.addEventListener('pointerdown', e => advanceNow?.(e));
  root.appendChild(catcher);
  try {
    for (const line of lines) {
      const sp = SPEAKERS[line.who] ?? SPEAKERS.prof;
      const p = portraitUrl(line.who, line.mood);
      const box = h('div', `dlg ${sp.kind === 'elia' ? 'elia' : sp.kind === 'prof' ? 'prof right' : 'npc right'}`);
      box.innerHTML = `
        <div class="portrait"><img src="${p.src}" alt="" ${p.npc ? 'style="object-fit:cover;object-position:top;border-radius:30px;background:#fff6;border:5px solid var(--ink);width:150px;height:150px;margin-bottom:12px"' : ''}></div>
        <div class="bubble"><div class="who">${sp.name}</div><div class="txt"></div><div class="next hidden">▶</div></div>`;
      root.appendChild(box);
      const txt = box.querySelector('.txt') as HTMLElement;
      const next = box.querySelector('.next') as HTMLElement;
      hooks.start?.(line.who);
      sound.pop();
      await new Promise<void>(resolve => {
        let i = 0; let done = false;
        const full = line.text;
        const finishTyping = () => { done = true; clearInterval(timer); txt.textContent = full; next.classList.remove('hidden'); box.classList.add('silent'); hooks.end?.(); };
        const timer = window.setInterval(() => {
          i += 1; txt.textContent = full.slice(0, i);
          if (i % 2 === 0 && /\S/.test(full[i - 1] ?? '')) sound.blip(line.who);
          if (i >= full.length) finishTyping();
        }, 26);
        const advance = (e?: Event) => {
          e?.preventDefault();
          if (!done) { finishTyping(); return; }
          window.removeEventListener('keydown', onKey);
          box.removeEventListener('pointerdown', advance); advanceNow = null;
          resolve();
        };
        const onKey = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') advance(e); };
        box.addEventListener('pointerdown', advance); advanceNow = advance;
        window.addEventListener('keydown', onKey);
      });
      box.remove();
    }
  } finally {
    catcher.remove();
    uiState.unblock();
  }
}
