import type { PuzzleFactory } from './types';
import { el, ghostDrag } from './dom';
import { url } from '../assets';
import { sound } from '../systems/audio';

export interface SortItem { id: string; img?: string; label: string; bucket: string }
export interface SortBucket { id: string; label: string; sub?: string }

/** Drag (or tap-then-tap) cards into buckets. Used for sources/reflectors, smooth/rough, opaque/translucent... */
export const sortDrag: PuzzleFactory = (root, p, api) => {
  const items: SortItem[] = p.items; const buckets: SortBucket[] = p.buckets;
  const cardH: number = p.cardH ?? 118; const cardW: number = p.cardW ?? 132;
  const place: Record<string, string | null> = Object.fromEntries(items.map(i => [i.id, null]));
  let selected: string | null = null; const wrongSet = new Set<string>();

  const wrap = el('div', ''); wrap.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:10px;min-height:0';
  root.appendChild(wrap);

  const card = (it: SortItem) => {
    const c = el('div', 'card' + (selected === it.id ? ' sel' : '') + (wrongSet.has(it.id) ? ' wrong' : ''));
    c.style.cssText = `width:${cardW}px;height:${cardH}px`; c.dataset.id = it.id;
    c.innerHTML = `${it.img ? `<img src="${url(it.img)}" alt="">` : ''}<div class="lbl">${it.label}</div>`;
    ghostDrag(c, {
      onEnd: (dropped, cx, cy, target) => {
        wrongSet.delete(it.id);
        if (dropped) {
          const b = target?.closest('.bucket') as HTMLElement | null;
          const inTray = target?.closest('.tray');
          if (b) { place[it.id] = b.dataset.id!; sound.pop(); } else if (inTray) { place[it.id] = null; sound.tap(); }
          selected = null;
        } else if (place[it.id]) { place[it.id] = null; sound.tap(); }      // tap a placed card -> back to tray
        else { selected = selected === it.id ? null : it.id; sound.tap(); }
        render();
      }
    });
    return c;
  };

  const render = () => {
    wrap.innerHTML = '';
    const tray = el('div', 'tray'); tray.dataset.tray = '1';
    items.filter(i => !place[i.id]).forEach(i => tray.appendChild(card(i)));
    if (!tray.children.length) tray.appendChild(el('div', '', '<span style="font:500 20px var(--body-font);color:var(--ink-soft);align-self:center">All cards sorted — press ✔ Check!</span>'));
    tray.addEventListener('click', e => { if (e.target === tray && selected) { place[selected] = null; selected = null; render(); } });
    wrap.appendChild(tray);
    const row = el('div', ''); row.style.cssText = 'display:flex;gap:14px;flex:1;min-height:0';
    buckets.forEach(b => {
      const bk = el('div', 'bucket'); bk.dataset.id = b.id;
      bk.innerHTML = `<h4>${b.label}</h4>${b.sub ? `<small>${b.sub}</small>` : ''}`;
      const drop = el('div', 'drop'); items.filter(i => place[i.id] === b.id).forEach(i => drop.appendChild(card(i)));
      bk.appendChild(drop);
      bk.addEventListener('click', e => {
        if (selected && !(e.target as HTMLElement).closest('.card')) { place[selected] = b.id; selected = null; sound.pop(); render(); }
      });
      row.appendChild(bk);
    });
    wrap.appendChild(row);
    api.setCanCheck(items.every(i => place[i.id]));
  };
  render();

  return {
    check() {
      wrongSet.clear(); items.forEach(i => { if (place[i.id] !== i.bucket) wrongSet.add(i.id); });
      if (wrongSet.size === 0) return { ok: true, msg: p.successMsg ?? 'Everything is in the right place!' };
      render();
      return { ok: false, msg: wrongSet.size === 1 ? 'One card is in the wrong place — I’ve made it wobble. Where does it really belong?' : `${wrongSet.size} cards are in the wrong place — they’re wobbling! Think about each one.` };
    }
  };
};
