import type { PuzzleFactory } from './types';
import { el, svgEl } from './dom';
import { shuffle } from '../ui/state';
import { tempToFill } from './logic';
import { sound } from '../systems/audio';

/** Read a thermometer scale (ticks every 2 °C, numbers every 10 °C) */
export const thermometer: PuzzleFactory = (root, p, api) => {
  api.hideCheck();
  const rounds: { temp: number; scene: string }[] = p.rounds; const min = p.min ?? 0; const max = p.max ?? 100; let r = 0;
  const wrap = el('div', ''); wrap.style.cssText = 'flex:1;display:flex;gap:30px;align-items:center;min-height:0'; root.appendChild(wrap);
  const left = el('div', ''); left.style.cssText = 'width:240px;height:100%'; wrap.appendChild(left);
  const right = el('div', ''); right.style.cssText = 'flex:1'; wrap.appendChild(right);
  const svg = svgEl('svg', { viewBox: '0 0 240 360', style: 'width:100%;height:100%' }); left.appendChild(svg);
  const top = 16; const bot = 280; const h = bot - top;
  svgEl('rect', { x: 95, y: top, width: 50, height: h + 10, rx: 25, fill: '#fff', stroke: '#4a2c1a', 'stroke-width': 5 }, svg);
  svgEl('circle', { cx: 120, cy: 318, r: 36, fill: '#fff', stroke: '#4a2c1a', 'stroke-width': 5 }, svg);
  const fill = svgEl('rect', { x: 108, y: bot, width: 24, height: 0, fill: '#ff4a3a' }, svg);
  svgEl('circle', { cx: 120, cy: 318, r: 28, fill: '#ff4a3a' }, svg);
  svgEl('rect', { x: 108, y: bot - 4, width: 24, height: 30, fill: '#ff4a3a' }, svg);
  for (let t = min; t <= max; t += 2) {
    const y = bot - ((t - min) / (max - min)) * h; const major = (t - min) % 10 === 0;
    svgEl('line', { x1: major ? 70 : 78, y1: y, x2: 92, y2: y, stroke: '#4a2c1a', 'stroke-width': major ? 3 : 1.6 }, svg);
    if (major) { const tx = svgEl('text', { x: 62, y: y + 7, 'text-anchor': 'end', 'font-size': 20, 'font-weight': 700, fill: '#4a2c1a' }, svg); tx.textContent = String(t); }
  }
  svgEl('text', { x: 190, y: 30, 'font-size': 26, 'font-weight': 800, fill: '#4a2c1a' }, svg).textContent = '°C';
  let anim = 0; let timer = 0; let locked = false;
  const setLevel = (t: number) => {
    const target = tempToFill(t, min, max) * h; let cur = 0; cancelAnimationFrame(anim);
    const step = () => { cur += (target - cur) * 0.12 + 0.5; if (cur > target) cur = target; fill.setAttribute('y', String(bot - cur)); fill.setAttribute('height', String(cur)); if (cur < target) anim = requestAnimationFrame(step); };
    step();
  };
  const render = () => {
    const q = rounds[r]; right.innerHTML = ''; locked = false;
    right.appendChild(el('div', '', `<span class="chip">Reading ${r + 1} of ${rounds.length}</span>`));
    right.appendChild(el('div', '', `<div style="font:600 27px/1.25 var(--body-font);margin:8px 0">${q.scene}</div><div style="font:500 22px var(--body-font);margin-bottom:6px">What temperature does the thermometer show?</div>`));
    setLevel(q.temp);
    const opts = shuffle([...new Set([q.temp, q.temp + 2, q.temp - 4, q.temp + 10].map(v => Math.min(max, Math.max(min, v))))]);
    const grid = el('div', ''); grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
    opts.forEach(v => {
      const b = el('button', 'opt', `${v} °C`); b.style.textAlign = 'center';
      b.onclick = () => {
        sound.unlock(); if (locked) return;
        if (v === q.temp) {
          locked = true;
          b.classList.add('right'); [...grid.children].forEach(c => ((c as HTMLButtonElement).disabled = true));
          api.right(`Yes — ${q.temp} °C. Count the small marks: each one is 2 °C.`);
          timer = window.setTimeout(() => { r++; if (r >= rounds.length) api.solve('Thermometer expert!'); else render(); }, 900);
        } else { b.classList.add('wrong'); b.disabled = true; api.wrong('Look at where the red liquid stops. Big numbers are every 10 °C; each small mark is 2 °C.'); }
      };
      grid.appendChild(b);
    });
    right.appendChild(grid);
  };
  render();
  return { destroy() { cancelAnimationFrame(anim); clearTimeout(timer); } };
};
