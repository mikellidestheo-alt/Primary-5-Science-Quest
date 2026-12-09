/** Pure puzzle maths (no DOM) so it can be unit tested. Coordinates are SVG-style: y grows downward. */
export interface V { x: number; y: number }
export interface Mirror { x: number; y: number; len: number; angle: number }   // angle in degrees, mirror line direction

export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;
export const norm = (v: V): V => { const l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; };
export const dot = (a: V, b: V) => a.x * b.x + a.y * b.y;

/** reflect direction d off a surface with unit normal n:  d' = d - 2 (d.n) n */
export function reflect(d: V, n: V): V {
  const k = 2 * dot(d, n);
  return { x: d.x - k * n.x, y: d.y - k * n.y };
}

export function mirrorNormal(m: Mirror): V {
  const a = rad(m.angle);
  return { x: -Math.sin(a), y: Math.cos(a) };
}
export function mirrorEnds(m: Mirror): [V, V] {
  const a = rad(m.angle); const hx = (Math.cos(a) * m.len) / 2; const hy = (Math.sin(a) * m.len) / 2;
  return [{ x: m.x - hx, y: m.y - hy }, { x: m.x + hx, y: m.y + hy }];
}

/** ray (p + t d) vs segment (a-b): returns t>0 or null */
export function raySegment(p: V, d: V, a: V, b: V): number | null {
  const ex = b.x - a.x, ey = b.y - a.y;
  const den = d.x * ey - d.y * ex;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((a.x - p.x) * ey - (a.y - p.y) * ex) / den;
  const u = ((a.x - p.x) * d.y - (a.y - p.y) * d.x) / den;
  if (t > 1e-6 && u >= 0 && u <= 1) return t;
  return null;
}

export interface Trace { points: V[]; hits: { mirror: number; incidence: number; reflection: number }[] }

/** follow a light ray through mirrors; ends at `bounds` (far distance) after the last bounce */
export function traceRay(source: V, dir: V, mirrors: Mirror[], reach = 2000, maxBounces = 8): Trace {
  const points: V[] = [{ ...source }];
  const hits: Trace['hits'] = [];
  let p = { ...source }; let d = norm(dir); let last = -1;
  for (let i = 0; i <= maxBounces; i++) {
    let bestT = Infinity; let bestM = -1;
    mirrors.forEach((m, idx) => {
      if (idx === last) return;
      const [a, b] = mirrorEnds(m);
      const t = raySegment(p, d, a, b);
      if (t !== null && t < bestT) { bestT = t; bestM = idx; }
    });
    if (bestM < 0) { points.push({ x: p.x + d.x * reach, y: p.y + d.y * reach }); break; }
    const hit = { x: p.x + d.x * bestT, y: p.y + d.y * bestT };
    points.push(hit);
    const n = mirrorNormal(mirrors[bestM]);
    const cosI = Math.abs(dot(d, n));
    const inc = deg(Math.acos(Math.min(1, cosI)));
    hits.push({ mirror: bestM, incidence: inc, reflection: inc });
    d = norm(reflect(d, n)); p = hit; last = bestM;
    if (i === maxBounces) points.push({ x: p.x + d.x * reach, y: p.y + d.y * reach });
  }
  return { points, hits };
}

export function distPointSegment(p: V, a: V, b: V): number {
  const ex = b.x - a.x, ey = b.y - a.y; const l2 = ex * ex + ey * ey;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / l2));
  return Math.hypot(p.x - (a.x + t * ex), p.y - (a.y + t * ey));
}

/** does the polyline pass within r of c? */
export function pathHits(points: V[], c: V, r: number): boolean {
  for (let i = 0; i < points.length - 1; i++) if (distPointSegment(c, points[i], points[i + 1]) <= r) return true;
  return false;
}

/** are two mirror orientations the same line? (angles are equal modulo 180 degrees) */
export function angleEq(a: number, b: number, tol = 1e-6): boolean {
  const d = (((a - b) % 180) + 180) % 180;
  return Math.min(d, 180 - d) <= tol;
}

/** place a target by tracing with a known solution; returns the point `dist` px along the final segment */
export function targetFromSolution(source: V, dir: V, mirrors: Mirror[], solution: number[], dist: number): V {
  const solved = mirrors.map((m, i) => ({ ...m, angle: solution[i] ?? m.angle }));
  const tr = traceRay(source, dir, solved);
  const pts = tr.points; const a = pts[pts.length - 2]; const b = pts[pts.length - 1];
  const d = norm({ x: b.x - a.x, y: b.y - a.y });
  return { x: a.x + d.x * dist, y: a.y + d.y * dist };
}

/** ray drawing check (light ray diagram rules from the notes: straight, ruler, arrow, correct direction) */
export interface RayCheckInput {
  line: { a: V; b: V } | null; arrow: { at: V } | null;
  source: V; target: V; holes: { x: number; y: number; r: number }[]; tol?: number;
}
export function checkRay(i: RayCheckInput): { ok: boolean; msg: string } {
  const tol = i.tol ?? 42;
  if (!i.line) return { ok: false, msg: 'Draw the light ray first: press on the lamp and drag along the ruler to the target.' };
  const { a, b } = i.line;
  if (Math.hypot(a.x - i.source.x, a.y - i.source.y) > tol) {
    return { ok: false, msg: Math.hypot(b.x - i.source.x, b.y - i.source.y) <= tol
      ? 'Your ray starts at the eye! Light travels FROM the light source TO the eye — start at the lamp.'
      : 'A light ray has to start at the light source. Start your line on the lamp.' };
  }
  if (Math.hypot(b.x - i.target.x, b.y - i.target.y) > tol) return { ok: false, msg: 'Your ray should end at the target. Keep going along the ruler!' };
  for (const h of i.holes) {
    if (distPointSegment({ x: h.x, y: h.y }, a, b) > h.r) return { ok: false, msg: 'Light travels in straight lines — your ray must pass through the holes in the cards.' };
  }
  if (!i.arrow) return { ok: false, msg: 'Nearly! Every light ray diagram needs an ARROW to show which way the light travels. Use the arrow tool.' };
  return { ok: true, msg: 'A perfect ray diagram: ruler-straight with an arrow!' };
}

// ------------------------------------------------------------------ shadows
/** height of a shadow cast on a screen by an object (similar triangles) */
export function shadowHeight(objH: number, lampX: number, objX: number, screenX: number): number {
  return (objH * (screenX - lampX)) / Math.max(1, objX - lampX);
}
/** sun elevation in degrees for an hour (6..18), peaking at noon; summer is higher than winter */
export function sunElevation(hour: number, season: 'summer' | 'winter'): number {
  const peak = season === 'summer' ? 62 : 22;
  const t = Math.min(18, Math.max(6, hour));
  return Math.max(2, peak * Math.sin((Math.PI * (t - 6)) / 12));
}
export function shadowLength(stickH: number, elevation: number): number {
  return stickH / Math.tan(rad(Math.max(2, elevation)));
}

// ------------------------------------------------------------------ evaporation
export interface Conditions { humidity: 'low' | 'high'; temp: 'hot' | 'cool'; area: 'spread' | 'bunched'; wind: 'windy' | 'still' }
export const BEST: Conditions = { humidity: 'low', temp: 'hot', area: 'spread', wind: 'windy' };
export function dryingSpeed(c: Conditions): number {
  return (c.humidity === 'low' ? 1 : 0.35) * (c.temp === 'hot' ? 1 : 0.5) * (c.area === 'spread' ? 1 : 0.5) * (c.wind === 'windy' ? 1 : 0.55);
}

// ------------------------------------------------------------------ states of matter
export type MatterState = 'solid' | 'liquid' | 'gas';
export function waterState(tempC: number): MatterState { return tempC <= 0 ? 'solid' : tempC < 100 ? 'liquid' : 'gas'; }

// ------------------------------------------------------------------ colour
export type RGB = [number, number, number];
/** colour seen = object reflectance x light colour (each 0..1) */
export function seenColour(refl: RGB, light: RGB): RGB { return [refl[0] * light[0], refl[1] * light[1], refl[2] * light[2]]; }
export function describeColour(c: RGB): string {
  const [r, g, b] = c; const mx = Math.max(r, g, b);
  if (mx < 0.18) return 'black';
  const t = 0.55 * mx;
  const on = [r >= t, g >= t, b >= t];
  if (on[0] && on[1] && on[2]) return 'white';
  if (on[0] && !on[1] && !on[2]) return 'red';
  if (!on[0] && on[1] && !on[2]) return 'green';
  if (!on[0] && !on[1] && on[2]) return 'blue';
  if (on[0] && on[1]) return 'yellow';
  if (on[0] && on[2]) return 'purple';
  return 'cyan';
}

// ------------------------------------------------------------------ thermometer
export function tempToFill(t: number, min = 0, max = 100): number { return Math.min(1, Math.max(0, (t - min) / (max - min))); }

// ------------------------------------------------------------------ weighted question picker
export function weightedPick<T extends { ref: string }>(bank: T[], weight: (ref: string) => number, n: number, rnd: () => number = Math.random): T[] {
  const pool = bank.slice(); const out: T[] = []; const perRef: Record<string, number> = {};
  while (out.length < n && pool.length) {
    const w = pool.map(q => weight(q.ref) / (1 + (perRef[q.ref] ?? 0) * 1.5));
    const total = w.reduce((a, b) => a + b, 0);
    let r = rnd() * total; let k = 0;
    for (; k < pool.length; k++) { r -= w[k]; if (r <= 0) break; }
    k = Math.min(k, pool.length - 1);
    const q = pool.splice(k, 1)[0]; out.push(q); perRef[q.ref] = (perRef[q.ref] ?? 0) + 1;
  }
  return out;
}
