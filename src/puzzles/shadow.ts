import type { PuzzleFactory } from './types';
import { el, svgEl } from './dom';
import { url } from '../assets';
import { shadowHeight, sunElevation, shadowLength } from './logic';
import { sound } from '../systems/audio';

/**
 * mode 'distance': slide the puppet between lamp and screen; shadow size follows (closer to lamp = bigger).
 *   params: goal 'bigger'|'smaller'|'size', targetH?, tol?, puppet img id, text
 * mode 'sun': pick hour and season; shadow of a stick follows the sun.
 *   params: goal {shortest:true}|{season,hourMin,hourMax}|{longer:true}, text
 */
export const shadowSlider: PuzzleFactory = (root, p, api) => {
  const mode: 'distance' | 'sun' = p.mode ?? 'distance';
  const wrap = el('div', ''); wrap.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:8px;min-height:0'; root.appendChild(wrap);
  wrap.appendChild(el('div', '', `<div style="font:600 25px/1.25 var(--body-font)">${p.text}</div>`));
  const svg = svgEl('svg', { viewBox: '0 0 1000 300', style: 'flex:1;min-height:0;width:100%' }); wrap.appendChild(svg);
  const ctl = el('div', ''); ctl.style.cssText = 'display:flex;gap:30px;align-items:center'; wrap.appendChild(ctl);
  const readout = el('div', ''); readout.style.cssText = 'font:700 22px var(--body-font);min-width:230px'; 
  let cleanup = () => {};

  if (mode === 'distance') {
    const lampX = 90, screenX = 900, ground = 270, objH = p.objH ?? 100, imgH = 170;
    svgEl('rect', { x: screenX, y: 20, width: 30, height: 250, rx: 6, fill: '#fff8e8', stroke: '#4a2c1a', 'stroke-width': 5 }, svg);
    svgEl('rect', { x: 20, y: ground, width: 960, height: 10, fill: '#a87b4f' }, svg);
    svgEl('image', { href: url(p.lampImg ?? 'prop_ca_lamp'), x: lampX - 70, y: ground - 150, width: 140, height: 150 }, svg);
    const cone = svgEl('polygon', { fill: '#ffe680', opacity: 0.25 }, svg);
    const shadow = svgEl('rect', { x: screenX + 6, width: 18, fill: '#3b2a4a', rx: 6, opacity: 0.85 }, svg);
    const pup = svgEl('image', { href: url(p.puppet ?? 'prop_ca_puppet_knight'), width: 120, height: imgH }, svg);
    const slider = el('input', 'slider') as HTMLInputElement; slider.type = 'range'; slider.min = '200'; slider.max = '800'; slider.value = '600'; slider.style.flex = '1';
    ctl.append(el('span', '', '<b style="font:600 20px var(--body-font)">Lamp</b>'), slider, el('span', '', '<b style="font:600 20px var(--body-font)">Screen</b>'), readout);
    let moved = false;
    const upd = () => {
      const ox = Number(slider.value); const sh = Math.min(260, shadowHeight(objH, lampX, ox, screenX));
      pup.setAttribute('x', String(ox - 60)); pup.setAttribute('y', String(ground - imgH));
      const top = ground - sh; shadow.setAttribute('y', String(top)); shadow.setAttribute('height', String(sh));
      cone.setAttribute('points', `${lampX},${ground - 70} ${screenX},${ground - 70 - ((screenX - lampX) / (ox - lampX)) * (objH - 70) * 0 - 0} ${screenX},${ground} ${lampX},${ground}`);
      cone.setAttribute('points', `${lampX},${ground - 60} ${ox},${ground - imgH} ${screenX},${top} ${screenX},${ground} ${ox},${ground}`);
      readout.textContent = `Shadow height: ${Math.round(sh)} cm`; moved = true;
    };
    slider.addEventListener('input', upd); upd(); moved = false;
    return {
      check() {
        const ox = Number(slider.value); const sh = shadowHeight(objH, lampX, ox, screenX); const base = shadowHeight(objH, lampX, 600, screenX);
        if (!moved) return { ok: false, msg: 'Slide the puppet and watch the shadow first!' };
        if (p.goal === 'bigger') return sh > base * 1.35 ? { ok: true, msg: 'The closer to the light, the bigger the shadow!' } : { ok: false, msg: 'Not big enough. Move the puppet nearer to the lamp — it blocks more of the light.' };
        if (p.goal === 'smaller') return sh < base * 0.8 ? { ok: true, msg: 'Further from the light means a smaller shadow.' } : { ok: false, msg: 'Still too big. Move the puppet further from the lamp, closer to the screen.' };
        const tol = p.tol ?? 15; return Math.abs(sh - p.targetH) <= tol ? { ok: true, msg: `Just right! About ${p.targetH} cm.` } : { ok: false, msg: sh > p.targetH ? 'Too big — move the puppet away from the lamp.' : 'Too small — move the puppet closer to the lamp.' };
      }
    };
  }

  // sun mode
  const ground = 250; const stickH = 70;
  svgEl('rect', { x: 0, y: ground, width: 1000, height: 50, fill: '#d9c27a' }, svg);
  const sky = svgEl('rect', { x: 0, y: 0, width: 1000, height: ground, fill: '#bfe8ff' }, svg); svg.insertBefore(sky, svg.firstChild);
  const sun = svgEl('circle', { r: 34, fill: '#ffd23a', stroke: '#e89a00', 'stroke-width': 5 }, svg);
  const stickX = 500;
  const shadowLine = svgEl('line', { x1: stickX, y1: ground, 'stroke-width': 16, stroke: '#3b2a4a', 'stroke-linecap': 'round', opacity: 0.8 }, svg);
  svgEl('line', { x1: stickX, y1: ground, x2: stickX, y2: ground - stickH, stroke: '#7a4a22', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
  svgEl('circle', { cx: stickX, cy: ground - stickH - 6, r: 12, fill: '#ff6a5a', stroke: '#4a2c1a', 'stroke-width': 4 }, svg);
  let hour = p.start?.hour ?? 9; let season: 'summer' | 'winter' = p.start?.season ?? 'winter';
  const hs = el('input', 'slider') as HTMLInputElement; hs.type = 'range'; hs.min = '7'; hs.max = '17'; hs.step = '1'; hs.value = String(hour); hs.style.width = '340px';
  const seg = el('div', 'seg'); const seas: ['summer' | 'winter', string][] = [['summer', '☀ Summer'], ['winter', '❄ Winter']];
  const sb = seas.map(([k, t]) => { const b = el('button', k === season ? 'on' : '', t); b.onclick = () => { season = k; sb.forEach(x => x.classList.remove('on')); b.classList.add('on'); sound.tap(); upd(); }; seg.appendChild(b); return b; });
  const hl = el('div', ''); hl.style.cssText = 'font:600 20px var(--body-font)';
  ctl.append(el('span', '', '<b style="font:600 20px var(--body-font)">Time</b>'), hs, hl, seg, readout);
  const clock = (h: number) => `${h > 12 ? h - 12 : h}${h >= 12 ? ' pm' : ' am'}`;
  let moved = false;
  const upd = () => {
    hour = Number(hs.value); const el_ = sunElevation(hour, season); const len = Math.min(460, shadowLength(stickH, el_));
    const east = hour < 12 ? -1 : 1; // sun in east in the morning -> shadow points west (right)
    const frac = (hour - 6) / 12; const sx = 80 + frac * 840; const sy = ground - 40 - Math.sin(Math.PI * frac) * (season === 'summer' ? 190 : 80) ;
    sun.setAttribute('cx', String(sx)); sun.setAttribute('cy', String(sy));
    const dir = hour < 12 ? 1 : -1; void east;
    shadowLine.setAttribute('x2', String(stickX + dir * len)); shadowLine.setAttribute('y2', String(ground));
    hl.textContent = clock(hour); readout.textContent = `Shadow: ${len < 100 ? 'short' : len < 220 ? 'medium' : 'long'} (${Math.round(len)} cm)`; moved = true;
  };
  hs.addEventListener('input', upd); upd(); moved = false;
  return {
    check() {
      if (!moved) return { ok: false, msg: 'Move the time slider and watch the shadow first!' };
      const len = shadowLength(stickH, sunElevation(hour, season)); const g = p.goal ?? {};
      if (g.shortest) return hour === 12 && season === 'summer' ? { ok: true, msg: 'Shortest shadow: the Sun is highest at noon, and higher still in summer.' } : { ok: false, msg: 'Not the shortest yet. The Sun is highest in the sky at midday — and higher in summer than in winter.' };
      if (g.longest) return len > 250 ? { ok: true, msg: 'Long shadow: the Sun is low in the sky in the morning, evening and winter.' } : { ok: false, msg: 'Still short. The Sun is low early in the morning, late in the afternoon and in winter.' };
      if (g.season) return season === g.season && hour >= g.hourMin && hour <= g.hourMax ? { ok: true, msg: 'Perfect timing!' } : { ok: false, msg: 'Not quite — check the season and the time of day.' };
      return { ok: true };
    },
    destroy: cleanup
  };
};
