import type { PuzzleFactory } from './types';
import { el } from './dom';
import { url } from '../assets';
import { Conditions, BEST, dryingSpeed } from './logic';
import { sound } from '../systems/audio';

const FACTORS: { key: keyof Conditions; label: string; opts: [string, string, string, string]; why: string }[] = [
  { key: 'humidity', label: 'Humidity', opts: ['low', 'Dry air', 'high', 'Damp air'], why: 'Damp (humid) air is already full of water vapour, so washing dries slowly. Dry air (low humidity) takes up more water.' },
  { key: 'temp', label: 'Temperature', opts: ['hot', 'Hot', 'cool', 'Cool'], why: 'Warmer temperatures give water particles more energy, so they escape from the surface faster.' },
  { key: 'area', label: 'Surface area', opts: ['spread', 'Spread out', 'bunched', 'Scrunched up'], why: 'Evaporation happens at the surface. More surface area open to the air means faster drying.' },
  { key: 'wind', label: 'Wind', opts: ['windy', 'Windy', 'still', 'Still air'], why: 'Wind blows the water vapour away from the cloth so more can evaporate.' }
];

/** Choose the 4 factors that make washing dry fastest (humidity, temperature, surface area, wind). */
export const conditionPicker: PuzzleFactory = (root, p, api) => {
  const cond: Conditions = { humidity: 'high', temp: 'cool', area: 'bunched', wind: 'still' };
  let progress = 0; let raf = 0; let last = performance.now(); let dead = false; let pause = 0;
  const wrap = el('div', ''); wrap.style.cssText = 'flex:1;display:flex;gap:26px;min-height:0'; root.appendChild(wrap);
  const left = el('div', ''); left.style.cssText = 'width:340px;text-align:center;position:relative'; wrap.appendChild(left);
  left.innerHTML = `<div style="position:relative;height:250px"><img id="wet" src="${url('prop_pi_shirt_wet')}" style="position:absolute;inset:0;margin:auto;height:250px;object-fit:contain"><img id="dry" src="${url('prop_pi_shirt_dry')}" style="position:absolute;inset:0;margin:auto;height:250px;object-fit:contain;opacity:0"></div>
    <div class="bar" style="flex:none;margin:8px 0"><i id="prog" style="width:0"></i></div><div id="time" style="font:700 24px var(--body-font)"></div>`;
  const right = el('div', ''); right.style.cssText = 'flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px'; wrap.appendChild(right);
  FACTORS.forEach(f => {
    const row = el('div', ''); row.style.cssText = 'display:flex;align-items:center;gap:14px';
    row.innerHTML = `<div style="width:170px;font:600 24px var(--body-font)">${f.label}</div>`;
    const seg = el('div', 'seg');
    for (let i = 0; i < 4; i += 2) {
      const b = el('button', cond[f.key] === f.opts[i] ? 'on' : '', f.opts[i + 1]);
      b.onclick = () => { (cond as any)[f.key] = f.opts[i]; seg.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); sound.tap(); progress = 0; upd(); };
      seg.appendChild(b);
    }
    row.appendChild(seg); right.appendChild(row);
  });
  const $ = (id: string) => left.querySelector('#' + id) as HTMLElement;
  const fmt = (min: number) => (min < 90 ? `${Math.round(min)} minutes` : `${(min / 60).toFixed(1)} hours`);
  const upd = () => { $('time').textContent = `Dries in about ${fmt(15 / dryingSpeed(cond))}`; };
  const frame = (t: number) => {
    if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(0.1, (t - last) / 1000); last = t;
    if (pause > 0) { pause -= dt; if (pause <= 0) progress = 0; } else { progress += dt * dryingSpeed(cond) * 0.22; if (progress >= 1) { progress = 1; pause = 1.2; } }
    $('dry').style.opacity = String(progress); $('wet').style.opacity = String(1 - progress * 0.9); ($('prog') as HTMLElement).style.width = progress * 100 + '%';
  };
  upd(); raf = requestAnimationFrame(frame);
  return {
    check() {
      for (const f of FACTORS) if (cond[f.key] !== BEST[f.key]) return { ok: false, msg: `${f.label} isn’t the best setting yet. ${f.why}` };
      return { ok: true, msg: 'The washing dries super fast! Low humidity, warm, spread out and windy.' };
    },
    destroy() { dead = true; cancelAnimationFrame(raf); }
  };
};
