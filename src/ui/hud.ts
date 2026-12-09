import { layer, h } from './stage';
import { url } from '../assets';
import { save } from '../systems/save';
import { sound } from '../systems/audio';
import { fullscreen } from '../systems/fullscreen';

export const CRYSTALS: { chapter: string; asset: string }[] = [
  { chapter: 'egypt', asset: 'crystal_yellow' },
  { chapter: 'ice', asset: 'crystal_blue' },
  { chapter: 'pirate', asset: 'crystal_green' },
  { chapter: 'castle', asset: 'crystal_red' }
];

export interface HudOpts { onMap?: () => void; onNotebook: () => void; onTitle?: () => void; crystals?: boolean }

let el: HTMLElement | null = null;

export const hud = {
  show(opts: HudOpts) {
    this.hide();
    const root = layer('hud');
    el = h('div', 'hud');
    el.innerHTML = `
      <div class="hud-left" style="pointer-events:none">${opts.crystals === false ? '' : CRYSTALS.map(c =>
        `<div class="crystal-slot ${save.data.crystals.includes(c.chapter) ? 'on' : ''}" data-ch="${c.chapter}"><img src="${url(c.asset)}" alt=""></div>`).join('')}</div>
      <div class="hud-right">
        ${opts.onMap ? '<button class="btn round teal" data-a="map" title="Time map">🗺️</button>' : ''}
        <button class="btn round purple" data-a="book" title="Professor's notebook">📓</button>
        <button class="btn round" data-a="music" title="Music">${save.data.settings.music ? '🎵' : '🔇'}</button>
        <button class="btn round" data-a="sfx" title="Sound effects">${save.data.settings.sfx ? '🔊' : '🔈'}</button>
        ${fullscreen.standalone ? '' : `<button class="btn round" data-a="fs" title="Full screen">${fullscreen.isOn ? '🡼' : '⛶'}</button>`}
      </div>`;
    el.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b) return;
      sound.unlock(); sound.click();
      const a = b.dataset.a;
      if (a === 'map') opts.onMap?.();
      else if (a === 'book') opts.onNotebook();
      else if (a === 'music') { sound.setMusic(!save.data.settings.music); b.textContent = save.data.settings.music ? '🎵' : '🔇'; }
      else if (a === 'fs') { void fullscreen.toggle().then(m => { if (m) toast(m); }); }
      else if (a === 'sfx') { sound.setSfx(!save.data.settings.sfx); b.textContent = save.data.settings.sfx ? '🔊' : '🔈'; }
    });
    root.appendChild(el);
  },
  hide() { el?.remove(); el = null; },
  refreshCrystals() {
    el?.querySelectorAll<HTMLElement>('.crystal-slot').forEach(s => s.classList.toggle('on', save.data.crystals.includes(s.dataset.ch!)));
  },
  setVisible(v: boolean) { if (el) el.style.display = v ? '' : 'none'; }
};

export function toast(msg: string) {
  const t = h('div', 'toast', msg);
  layer('msgs').appendChild(t);
  setTimeout(() => t.remove(), 2700);
}

export function banner(msg: string): Promise<void> {
  const b = h('div', 'banner', msg);
  layer('msgs').appendChild(b);
  return new Promise(r => setTimeout(() => { b.remove(); r(); }, 2300));
}
