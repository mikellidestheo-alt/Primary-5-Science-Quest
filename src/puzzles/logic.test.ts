import { describe, it, expect } from 'vitest';
import {
  reflect, traceRay, pathHits, targetFromSolution, checkRay, shadowHeight, sunElevation, shadowLength,
  dryingSpeed, BEST, waterState, seenColour, describeColour, weightedPick, mirrorNormal, norm
} from './logic';

describe('law of reflection', () => {
  it('reflect keeps angle of incidence = angle of reflection', () => {
    const n = { x: 0, y: -1 };                     // horizontal mirror, normal points up
    const d = norm({ x: 1, y: 1 });                // coming down-right
    const r = reflect(d, n);
    expect(r.x).toBeCloseTo(d.x); expect(r.y).toBeCloseTo(-d.y);
  });
  it('traceRay reports equal incidence/reflection angles', () => {
    const t = traceRay({ x: 0, y: 0 }, { x: 1, y: 1 }, [{ x: 200, y: 200, len: 200, angle: 0 }]);
    expect(t.hits).toHaveLength(1);
    expect(t.hits[0].incidence).toBeCloseTo(45); expect(t.hits[0].reflection).toBeCloseTo(45);
  });
  it('a horizontal mirror turns a 45 degree beam upward', () => {
    const t = traceRay({ x: 0, y: 0 }, { x: 1, y: 1 }, [{ x: 200, y: 200, len: 200, angle: 0 }]);
    const last = t.points[t.points.length - 1]; const prev = t.points[t.points.length - 2];
    expect(last.y).toBeLessThan(prev.y);
  });
  it('misses when the mirror is too small / elsewhere', () => {
    const t = traceRay({ x: 0, y: 0 }, { x: 1, y: 0 }, [{ x: 200, y: 300, len: 50, angle: 0 }]);
    expect(t.hits).toHaveLength(0);
  });
  it('periscope: two 45 degree mirrors carry a beam up and across', () => {
    const mirrors = [{ x: 400, y: 400, len: 160, angle: -45 }, { x: 400, y: 100, len: 160, angle: -45 }];
    const tr = traceRay({ x: 100, y: 400 }, { x: 1, y: 0 }, mirrors);
    expect(tr.hits).toHaveLength(2);
    const end = tr.points[tr.points.length - 1];
    expect(pathHits(tr.points, { x: 800, y: 100 }, 5)).toBe(true);
    expect(end.x).toBeGreaterThan(400);
  });
  it('targetFromSolution puts the target on the solved path', () => {
    const src = { x: 100, y: 80 }; const dir = norm({ x: 1, y: 0.6 });
    const mirrors = [{ x: 450, y: 290, len: 180, angle: 0 }];
    const target = targetFromSolution(src, dir, mirrors, [20], 300);
    const solved = traceRay(src, dir, [{ ...mirrors[0], angle: 20 }]);
    expect(pathHits(solved.points, target, 1)).toBe(true);
    const wrong = traceRay(src, dir, [{ ...mirrors[0], angle: 60 }]);
    expect(pathHits(wrong.points, target, 30)).toBe(false);
  });
  it('mirror normal is perpendicular to the mirror line', () => {
    const n = mirrorNormal({ x: 0, y: 0, len: 10, angle: 30 });
    expect(n.x * Math.cos(Math.PI / 6) + n.y * Math.sin(Math.PI / 6)).toBeCloseTo(0);
  });
});

describe('ray diagram marking (ruler + arrow + direction)', () => {
  const base = { source: { x: 100, y: 200 }, target: { x: 800, y: 200 }, holes: [{ x: 400, y: 200, r: 25 }] };
  it('accepts a straight ray through the holes with an arrow', () => {
    expect(checkRay({ ...base, line: { a: { x: 100, y: 200 }, b: { x: 800, y: 200 } }, arrow: { at: { x: 450, y: 200 } } }).ok).toBe(true);
  });
  it('rejects a missing arrow', () => {
    const r = checkRay({ ...base, line: { a: { x: 100, y: 200 }, b: { x: 800, y: 200 } }, arrow: null });
    expect(r.ok).toBe(false); expect(r.msg).toMatch(/ARROW/);
  });
  it('rejects a ray drawn from the eye back to the lamp', () => {
    const r = checkRay({ ...base, line: { a: { x: 800, y: 200 }, b: { x: 100, y: 200 } }, arrow: { at: { x: 450, y: 200 } } });
    expect(r.ok).toBe(false); expect(r.msg).toMatch(/FROM the light source/);
  });
  it('rejects a bent route that misses a hole', () => {
    const r = checkRay({ ...base, line: { a: { x: 100, y: 200 }, b: { x: 800, y: 200 } }, holes: [{ x: 400, y: 320, r: 25 }], arrow: { at: { x: 450, y: 200 } } });
    expect(r.ok).toBe(false); expect(r.msg).toMatch(/straight lines/);
  });
  it('rejects nothing drawn', () => { expect(checkRay({ ...base, line: null, arrow: null }).ok).toBe(false); });
});

describe('shadows', () => {
  it('moving towards the lamp makes a bigger shadow, away makes it smaller', () => {
    const near = shadowHeight(100, 0, 200, 900); const far = shadowHeight(100, 0, 600, 900);
    expect(near).toBeGreaterThan(far);
  });
  it('midday shadows are shorter than morning/evening, and shorter in summer than winter', () => {
    for (const s of ['summer', 'winter'] as const) {
      const noon = shadowLength(100, sunElevation(12, s));
      expect(noon).toBeLessThan(shadowLength(100, sunElevation(8, s)));
      expect(noon).toBeLessThan(shadowLength(100, sunElevation(16, s)));
    }
    expect(shadowLength(100, sunElevation(12, 'summer'))).toBeLessThan(shadowLength(100, sunElevation(12, 'winter')));
  });
});

describe('evaporation, matter, colour', () => {
  it('best conditions dry fastest', () => {
    const best = dryingSpeed(BEST);
    for (const k of ['humidity', 'temp', 'area', 'wind'] as const) {
      const alt = { ...BEST, [k]: k === 'humidity' ? 'high' : k === 'temp' ? 'cool' : k === 'area' ? 'bunched' : 'still' } as any;
      expect(dryingSpeed(alt)).toBeLessThan(best);
    }
  });
  it('water states', () => {
    expect(waterState(-5)).toBe('solid'); expect(waterState(20)).toBe('liquid'); expect(waterState(100)).toBe('gas');
  });
  it('a red brick looks black in blue light; white looks like the light; black stays black', () => {
    const brick: [number, number, number] = [0.9, 0.05, 0.05]; const white: [number, number, number] = [1, 1, 1]; const black: [number, number, number] = [0.02, 0.02, 0.02];
    const blue: [number, number, number] = [0, 0, 1]; const red: [number, number, number] = [1, 0, 0];
    expect(describeColour(seenColour(brick, blue))).toBe('black');
    expect(describeColour(seenColour(brick, red))).toBe('red');
    expect(describeColour(seenColour(white, blue))).toBe('blue');
    expect(describeColour(seenColour(black, [1, 1, 1]))).toBe('black');
    expect(describeColour(seenColour(white, [1, 1, 1]))).toBe('white');
  });
});

describe('weighted question picker', () => {
  const bank = Array.from({ length: 30 }, (_, i) => ({ ref: ['a', 'b', 'c'][i % 3], id: i }));
  it('returns n unique questions', () => {
    const q = weightedPick(bank, () => 1, 10);
    expect(q).toHaveLength(10); expect(new Set(q.map(x => x.id)).size).toBe(10);
  });
  it('favours weak notes', () => {
    let weak = 0; let n = 0;
    for (let i = 0; i < 200; i++) { const q = weightedPick(bank, r => (r === 'a' ? 8 : 1), 6); weak += q.filter(x => x.ref === 'a').length; n += 6; }
    expect(weak / n).toBeGreaterThan(0.45);
  });
});
