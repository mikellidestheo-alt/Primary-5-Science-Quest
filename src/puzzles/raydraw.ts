import type { PuzzleFactory } from './types';
import { el, svgEl, svgPoint } from './dom';
import { url } from '../assets';
import { checkRay, distPointSegment, deg, V } from './logic';
import { sound } from '../systems/audio';

/** Draw a light ray with a RULER (always straight) and add an ARROW, like the exam rules in the notes. */
export const rayDraw: PuzzleFactory = (root, p, api) => {
  const src: V = p.source; const tgt: V = p.target; const holes: { x: number; y: number; r: number }[] = p.holes ?? [];
  let line: { a: V; b: V } | null = null; let arrows: V[] = []; let tool: 'ruler' | 'arrow' = 'ruler';

  const bar = el('div', ''); bar.style.cssText = 'display:flex;gap:10px;align-items:center;margin-bottom:6px';
  const bRuler = el('button', 'btn small teal', '📏 Ruler: draw the ray'); const bArrow = el('button', 'btn small', '➤ Arrow: add arrowhead'); const bClear = el('button', 'btn small red', '🗑 Clear');
  const hintTxt = el('span', ''); hintTxt.style.cssText = 'font:500 19px var(--body-font);color:var(--ink-soft);flex:1;text-align:right';
  bar.append(bRuler, bArrow, bClear, hintTxt); root.appendChild(bar);

  const holder = el('div', ''); holder.style.cssText = 'flex:1;min-height:0'; root.appendChild(holder);
  const svg = svgEl('svg', { viewBox: '0 0 1000 340', class: 'pz-svg', preserveAspectRatio: 'xMidYMid meet' }); holder.appendChild(svg);
  // backdrop + faint grid (like squared paper)
  for (let x = 0; x <= 1000; x += 50) svgEl('line', { x1: x, y1: 0, x2: x, y2: 340, stroke: '#e9d9b0', 'stroke-width': 1 }, svg);
  for (let y = 0; y <= 340; y += 50) svgEl('line', { x1: 0, y1: y, x2: 1000, y2: y, stroke: '#e9d9b0', 'stroke-width': 1 }, svg);
  // hole cards
  holes.forEach(h => {
    svgEl('rect', { x: h.x - 17, y: 6, width: 34, height: h.y - h.r - 6, rx: 6, fill: '#c9955a', stroke: '#4a2c1a', 'stroke-width': 4 }, svg);
    svgEl('rect', { x: h.x - 17, y: h.y + h.r, width: 34, height: 334 - h.y - h.r, rx: 6, fill: '#c9955a', stroke: '#4a2c1a', 'stroke-width': 4 }, svg);
  });
  const img = (id: string, c: V, size: number) => {
    const i = svgEl('image', { href: url(id), x: c.x - size / 2, y: c.y - size / 2, width: size, height: size, preserveAspectRatio: 'xMidYMid meet' }, svg); return i;
  };
  img(p.source.img, src, p.source.size ?? 110); img(p.target.img, tgt, p.target.size ?? 120);
  svgEl('circle', { cx: src.x, cy: src.y, r: 7, fill: '#ffd23f', stroke: '#4a2c1a', 'stroke-width': 3 }, svg);
  svgEl('circle', { cx: tgt.x, cy: tgt.y, r: 7, fill: '#5ab4ff', stroke: '#4a2c1a', 'stroke-width': 3 }, svg);
  const gLine = svgEl('g', {}, svg); const gRuler = svgEl('g', {}, svg);

  const draw = () => {
    gLine.innerHTML = '';
    if (line) {
      svgEl('line', { x1: line.a.x, y1: line.a.y, x2: line.b.x, y2: line.b.y, stroke: '#ff8a2a', 'stroke-width': 7, 'stroke-linecap': 'round' }, gLine);
      svgEl('line', { x1: line.a.x, y1: line.a.y, x2: line.b.x, y2: line.b.y, stroke: '#ffe27a', 'stroke-width': 3, 'stroke-linecap': 'round' }, gLine);
      const ang = deg(Math.atan2(line.b.y - line.a.y, line.b.x - line.a.x));
      arrows.forEach(a => svgEl('polygon', { points: '-22,-15 16,0 -22,15 -12,0', fill: '#ff8a2a', stroke: '#4a2c1a', 'stroke-width': 4, 'stroke-linejoin': 'round', transform: `translate(${a.x},${a.y}) rotate(${ang})` }, gLine));
    }
    hintTxt.textContent = !line ? 'Press on the light source, drag to the target, let go.' : arrows.length ? 'Ray + arrow done — press ✔ Check!' : 'Now choose ➤ Arrow and tap on your ray.';
    bRuler.classList.toggle('pressed', tool === 'ruler'); bArrow.classList.toggle('pressed', tool === 'arrow');
  };
  bRuler.onclick = () => { tool = 'ruler'; sound.click(); draw(); };
  bArrow.onclick = () => { tool = 'arrow'; sound.click(); draw(); };
  bClear.onclick = () => { line = null; arrows = []; tool = 'ruler'; sound.click(); draw(); };

  const snap = (pt: V): V => {
    for (const c of [src, tgt]) if (Math.hypot(pt.x - c.x, pt.y - c.y) < 55) return { ...c };
    return pt;
  };
  const rulerGfx = (a: V, b: V) => {
    gRuler.innerHTML = ''; const len = Math.hypot(b.x - a.x, b.y - a.y); const ang = deg(Math.atan2(b.y - a.y, b.x - a.x));
    const g = svgEl('g', { transform: `translate(${a.x},${a.y}) rotate(${ang})` }, gRuler);
    svgEl('rect', { x: 0, y: 4, width: len, height: 30, rx: 4, fill: '#ffe08a', stroke: '#4a2c1a', 'stroke-width': 3, opacity: 0.92 }, g);
    for (let i = 0; i <= len; i += 10) svgEl('line', { x1: i, y1: 4, x2: i, y2: i % 50 === 0 ? 22 : 13, stroke: '#4a2c1a', 'stroke-width': 1.5 }, g);
  };

  let start: V | null = null;
  svg.addEventListener('pointerdown', e => {
    const pt = svgPoint(svg, e); sound.unlock();
    if (tool === 'ruler') {
      start = snap(pt); svg.setPointerCapture(e.pointerId); line = { a: start, b: start }; arrows = []; draw();
    } else {
      if (!line) { api.say('Draw the ray with the ruler first!', 'info'); return; }
      if (distPointSegment(pt, line.a, line.b) < 30) {
        // project the tap onto the line and drop the arrowhead there
        const dx = line.b.x - line.a.x, dy = line.b.y - line.a.y; const t = Math.max(0.05, Math.min(0.95, ((pt.x - line.a.x) * dx + (pt.y - line.a.y) * dy) / (dx * dx + dy * dy)));
        arrows.push({ x: line.a.x + dx * t, y: line.a.y + dy * t }); sound.pop(); draw();
      } else api.say('Tap right on top of your ray to place the arrow.', 'info');
    }
  });
  svg.addEventListener('pointermove', e => {
    if (tool !== 'ruler' || !start || !line) return;
    const pt = snap(svgPoint(svg, e)); line = { a: start, b: pt }; rulerGfx(start, pt); draw();
  });
  const end = () => {
    if (!start) return; start = null; gRuler.innerHTML = '';
    if (line && Math.hypot(line.b.x - line.a.x, line.b.y - line.a.y) < 40) line = null;
    else if (line) { tool = 'arrow'; sound.pop(); }
    draw();
  };
  svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  draw();

  return { check: () => checkRay({ line, arrow: arrows.length ? { at: arrows[0] } : null, source: src, target: tgt, holes }) };
};
