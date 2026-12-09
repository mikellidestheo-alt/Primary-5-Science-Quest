import type { PuzzleApi, PuzzleFactory } from './types';
import { el } from './dom';
import { url } from '../assets';
import { shuffle } from '../ui/state';
import { sound } from '../systems/audio';

export interface SeqItem { id: string; img?: string; label: string }
export interface SeqOpts { items: SeqItem[]; order: string[]; slotLabels?: string[]; cardH?: number; cardW?: number }

/** tap cards to drop them into numbered slots in order; tap a placed card to take it back */
export function mountSequence(root: HTMLElement, o: SeqOpts, api: PuzzleApi) {
  const cardW = o.cardW ?? 170; const cardH = o.cardH ?? 150;
  const pool = shuffle(o.items); let slots: (string | null)[] = o.order.map(() => null); let wrongIdx = new Set<number>();
  const wrap = el('div', ''); wrap.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:12px;min-height:0';
  root.appendChild(wrap);
  const byId = Object.fromEntries(o.items.map(i => [i.id, i]));
  const mk = (it: SeqItem, extra = '') => {
    const c = el('div', 'card ' + extra); c.style.cssText = `width:${cardW}px;height:${cardH}px;cursor:pointer`;
    c.innerHTML = `${it.img ? `<img src="${url(it.img)}" alt="">` : ''}<div class="lbl">${it.label}</div>`; return c;
  };
  const render = () => {
    wrap.innerHTML = '';
    const tray = el('div', 'tray'); tray.style.minHeight = cardH + 20 + 'px';
    pool.filter(i => !slots.includes(i.id)).forEach(i => {
      const c = mk(i); c.onclick = () => { const k = slots.indexOf(null); if (k >= 0) { slots[k] = i.id; wrongIdx.clear(); sound.pop(); render(); } };
      tray.appendChild(c);
    });
    if (!tray.children.length) tray.appendChild(el('div', '', '<span style="font:500 20px var(--body-font);color:var(--ink-soft);align-self:center">All placed — press ✔ Check! (tap a card to take it back)</span>'));
    wrap.appendChild(tray);
    const row = el('div', ''); row.style.cssText = 'display:flex;gap:10px;justify-content:center;align-items:flex-start;flex-wrap:wrap';
    slots.forEach((s, i) => {
      const slot = el('div', ''); slot.style.cssText = 'text-align:center';
      const lab = o.slotLabels?.[i] ?? String(i + 1);
      slot.appendChild(el('div', '', `<span class="chip" style="${lab ? '' : 'visibility:hidden'}">${lab || '·'}</span>`));
      const box = el('div', ''); box.style.cssText = `width:${cardW + 8}px;height:${cardH + 8}px;border:4px dashed var(--ink-soft);border-radius:20px;margin-top:4px;display:grid;place-items:center;background:#fffdf4`;
      if (s) { const c = mk(byId[s], wrongIdx.has(i) ? 'wrong' : ''); c.onclick = () => { slots[i] = null; wrongIdx.clear(); sound.tap(); render(); }; box.appendChild(c); }
      slot.appendChild(box); row.appendChild(slot);
    });
    wrap.appendChild(row);
    api.setCanCheck(slots.every(Boolean));
  };
  render();
  return {
    check() {
      wrongIdx = new Set(); slots.forEach((s, i) => { if (s !== o.order[i]) wrongIdx.add(i); });
      if (!wrongIdx.size) return { ok: true, msg: 'In exactly the right order!' };
      render(); return { ok: false, msg: `${wrongIdx.size} card${wrongIdx.size > 1 ? 's are' : ' is'} out of order — they’re wobbling. Swap them around!` };
    }
  };
}

export const sequence: PuzzleFactory = (root, p, api) => mountSequence(root, p as SeqOpts, api);
