import type { PuzzleFactory } from './types';
import { el, svgEl, svgPoint } from './dom';
import { url } from '../assets';
import { traceRay, pathHits, targetFromSolution, mirrorEnds, mirrorNormal, deg, norm, Mirror, V } from './logic';
import { sound } from '../systems/audio';

/** Rotate mirrors so the light beam reaches the target. Shows the normal and live angles (law of reflection). */
export const mirrorAngle: PuzzleFactory = (root, p, api) => {
  const src: V = p.source; const dir = norm(p.source.dir);
  const mirrors: (Mirror & { fixed?: boolean })[] = p.mirrors.map((m: any) => ({ ...m }));
  const target: V & { r: number } = p.target.fromSolution
    ? { ...targetFromSolution(src, dir, mirrors, p.solution, p.target.dist), r: p.target.r ?? 34 }
    : { x: p.target.x, y: p.target.y, r: p.target.r ?? 34 };
  const STEP = 5;
  let solved = false; let timer = 0; let dragEnd: (() => void) | null = null;

  const bar = el('div', ''); bar.style.cssText = 'display:flex;gap:16px;align-items:center;margin-bottom:6px;flex-wrap:wrap';
  mirrors.forEach((m, i) => {
    if (m.fixed) return;
    const grp = el('div', ''); grp.style.cssText = 'display:flex;gap:6px;align-items:center';
    grp.innerHTML = `<span class="chip">Mirror ${mirrors.length > 1 ? i + 1 : ''}</span>`;
    const l = el('button', 'btn small teal', '⟲'); const r = el('button', 'btn small teal', '⟳');
    l.onclick = () => rotate(i, -STEP); r.onclick = () => rotate(i, STEP);
    grp.append(l, r); bar.appendChild(grp);
  });
  const readout = el('span', ''); readout.style.cssText = 'font:600 22px var(--body-font);color:var(--purple-d);flex:1;text-align:right'; bar.appendChild(readout);
  root.appendChild(bar);
  const holder = el('div', ''); holder.style.cssText = 'flex:1;min-height:0'; root.appendChild(holder);
  const svg = svgEl('svg', { viewBox: '0 0 1000 340', class: 'pz-svg', preserveAspectRatio: 'xMidYMid meet' }); holder.appendChild(svg);
  if (p.dark) svg.style.background = '#3a2d4a';   // fill the letterbox bars too, not just the viewBox
  const defs = svgEl('defs', {}, svg);
  const grad = svgEl('linearGradient', { id: 'mirgrad', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  svgEl('stop', { offset: '0', 'stop-color': '#e8fbff' }, grad); svgEl('stop', { offset: '1', 'stop-color': '#8fd3ea' }, grad);
  svgEl('rect', { x: 0, y: 0, width: 1000, height: 340, fill: p.dark ? '#3a2d4a' : '#fffdf4' }, svg);
  const gWorld = svgEl('g', {}, svg);
  const gBeam = svgEl('g', {}, svg); const gMirrors = svgEl('g', {}, svg); const gLabels = svgEl('g', {}, svg);
  // static art
  if (p.obstacle) svgEl('image', { href: url(p.obstacle.img), x: p.obstacle.x - p.obstacle.w / 2, y: p.obstacle.y - p.obstacle.h, width: p.obstacle.w, height: p.obstacle.h }, gWorld);
  const tImg = svgEl('image', { href: url(p.target.img), x: target.x - 48, y: target.y - 48, width: 96, height: 96 }, gWorld);
  const ring = svgEl('circle', { cx: target.x, cy: target.y, r: target.r, fill: 'none', stroke: '#ffd23f', 'stroke-width': 5, 'stroke-dasharray': '8 6' }, gWorld);
  svgEl('image', { href: url(p.source.img), x: src.x - (p.source.size ?? 110) / 2, y: src.y - (p.source.size ?? 110) / 2, width: p.source.size ?? 110, height: p.source.size ?? 110 }, gWorld);

  const fmt = (n: number) => Math.round(n);
  const render = () => {
    const tr = traceRay(src, dir, mirrors);
    gBeam.innerHTML = ''; gMirrors.innerHTML = ''; gLabels.innerHTML = '';
    const pts = tr.points.map(q => `${q.x},${q.y}`).join(' ');
    svgEl('polyline', { points: pts, fill: 'none', stroke: '#ffe27a', 'stroke-width': 16, opacity: 0.35, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, gBeam);
    svgEl('polyline', { points: pts, fill: 'none', stroke: '#ff9d1c', 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, gBeam);
    // normals + angle labels
    tr.hits.forEach((h, k) => {
      const hp = tr.points[k + 1]; const n = mirrorNormal(mirrors[h.mirror]);
      const incoming = norm({ x: tr.points[k].x - hp.x, y: tr.points[k].y - hp.y }); const sgn = incoming.x * n.x + incoming.y * n.y >= 0 ? 1 : -1;
      svgEl('line', { x1: hp.x, y1: hp.y, x2: hp.x + n.x * 70 * sgn, y2: hp.y + n.y * 70 * sgn, stroke: '#7a4a2a', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, gLabels);
      if (p.showAngles !== false) {
        const t = svgEl('text', { x: hp.x + 12, y: hp.y - 14 - k * 0, 'font-size': 20, 'font-weight': 700, fill: '#5a2a9a', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }, gLabels);
        t.textContent = `i = ${fmt(h.incidence)}°   r = ${fmt(h.reflection)}°`;
      }
    });
    mirrors.forEach((m, i) => {
      const [a, b] = mirrorEnds(m);
      const g = svgEl('g', {}, gMirrors);
      svgEl('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: '#4a2c1a', 'stroke-width': 17, 'stroke-linecap': 'round' }, g);
      svgEl('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: 'url(#mirgrad)', 'stroke-width': 10, 'stroke-linecap': 'round' }, g);
      svgEl('circle', { cx: m.x, cy: m.y, r: 6, fill: '#ffd23f', stroke: '#4a2c1a', 'stroke-width': 3 }, g);
      if (!m.fixed) {
        const hd = svgEl('circle', { cx: b.x, cy: b.y, r: 17, fill: '#ff8a2a', stroke: '#4a2c1a', 'stroke-width': 5, style: 'cursor:grab;touch-action:none' }, g);
        svgEl('text', { x: b.x, y: b.y + 7, 'text-anchor': 'middle', 'font-size': 20, fill: '#fff', style: 'pointer-events:none' }, g).textContent = '⟳';
        hd.addEventListener('pointerdown', e => {
          // the handle is redrawn on every step (render() clears gMirrors), so follow the drag on window, not on the handle
          e.stopPropagation(); e.preventDefault(); sound.unlock(); const pid = e.pointerId;
          const mv = (ev: PointerEvent) => {
            if (ev.pointerId !== pid) return;
            const pt = svgPoint(svg, ev); let ang = deg(Math.atan2(pt.y - m.y, pt.x - m.x));
            ang = Math.round(ang / STEP) * STEP; if (ang !== m.angle) { m.angle = ang; sound.tap(); render(); }
          };
          const up = (ev: PointerEvent) => { if (ev.pointerId !== pid) return; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); dragEnd = null; };
          dragEnd?.(); dragEnd = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); };
          window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
        });
      }
    });
    const hit = pathHits(tr.points, target, target.r);
    ring.setAttribute('stroke', hit ? '#4cc35a' : '#ffd23f'); ring.setAttribute('stroke-width', hit ? '9' : '5');
    tImg.setAttribute('style', hit ? 'filter:drop-shadow(0 0 14px #ffe27a)' : 'filter:grayscale(.6) brightness(.8)');
    const first = tr.hits[0];
    readout.textContent = first && mirrors.length === 1 ? `Angle of incidence ${fmt(first.incidence)}°  =  angle of reflection ${fmt(first.reflection)}°` : hit ? '✨ The beam reaches the target!' : 'Turn the mirror' + (mirrors.length > 1 ? 's' : '') + ' to steer the beam to the target.';
    if (hit && !solved) { clearTimeout(timer); timer = window.setTimeout(() => { if (!solved && pathHits(traceRay(src, dir, mirrors).points, target, target.r)) { solved = true; sound.sparkle(); api.solve(p.successMsg ?? 'Bullseye!'); } }, 800); }
    if (!hit) clearTimeout(timer);
  };
  const rotate = (i: number, d: number) => { mirrors[i].angle += d; sound.tap(); render(); };
  render();
  return {
    check() { const tr = traceRay(src, dir, mirrors); return pathHits(tr.points, target, target.r)
      ? { ok: true, msg: 'Bullseye!' } : { ok: false, msg: 'The beam isn’t reaching the target yet. Remember: the angle going IN equals the angle going OUT.' }; },
    destroy() { clearTimeout(timer); dragEnd?.(); }
  };
};
