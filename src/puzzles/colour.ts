import type { PuzzleFactory } from './types';
import { el } from './dom';
import { RGB, seenColour, describeColour } from './logic';
import { mountQuiz } from './quiz';
import { sound } from '../systems/audio';

const LIGHTS: Record<string, { name: string; rgb: RGB; css: string }> = {
  white: { name: 'White light', rgb: [1, 1, 1], css: '#fffbe6' },
  red: { name: 'Red light', rgb: [1, 0, 0], css: '#ff3b3b' },
  green: { name: 'Green light', rgb: [0, 1, 0], css: '#38d34a' },
  blue: { name: 'Blue light', rgb: [0, 0, 1], css: '#3b6bff' }
};
const OBJ: Record<string, { name: string; rgb: RGB; css: string }> = {
  red: { name: 'red cloak', rgb: [1, 0, 0], css: '#e02020' },
  green: { name: 'green flag', rgb: [0, 1, 0], css: '#20b030' },
  blue: { name: 'blue banner', rgb: [0, 0, 1], css: '#2050e0' },
  white: { name: 'white tablecloth', rgb: [1, 1, 1], css: '#ffffff' },
  yellow: { name: 'yellow crown', rgb: [1, 1, 0], css: '#f5d020' }
};
const SHOW: Record<string, string> = { black: '#14101a', white: '#fffbe6', red: '#e02020', green: '#20b030', blue: '#2050e0', yellow: '#f5d020', purple: '#a030d0', cyan: '#20c0d0' };

/**
 * Rounds: shine a coloured light on a coloured object; learn that an object only reflects its own colour
 * (and white objects take the colour of the light; the wrong light makes it look black).
 * params.rounds: [{ obj, goal, text }], params.finalQuiz?: QuizQ[]
 */
export const colourFilter: PuzzleFactory = (root, p, api) => {
  const rounds: { obj: string; goal: string; text: string }[] = p.rounds; let r = 0; let light = 'white'; let busy = false; let timer = 0;
  const wrap = el('div', ''); wrap.style.cssText = 'flex:1;display:flex;gap:26px;min-height:0'; root.appendChild(wrap);
  const left = el('div', ''); left.style.cssText = 'width:380px;text-align:center'; wrap.appendChild(left);
  const right = el('div', ''); right.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:10px;min-height:0'; wrap.appendChild(right);
  const stage = el('div', ''); stage.style.cssText = 'height:250px;border:5px solid var(--ink);border-radius:24px;background:#1b1530;position:relative;overflow:hidden;display:grid;place-items:center;transition:box-shadow .3s';
  const swatch = el('div', ''); swatch.style.cssText = 'width:170px;height:170px;border:5px solid var(--ink);border-radius:30px;transition:background .4s'; stage.appendChild(swatch);
  const lbl = el('div', ''); lbl.style.cssText = 'font:700 24px var(--body-font);margin-top:8px';
  left.append(stage, lbl);
  const render = () => {
    right.innerHTML = '';
    if (r >= rounds.length) {
      if (p.finalQuiz) { left.style.display = 'none'; api.hideCheck(); mountQuiz(right, { questions: p.finalQuiz, heading: 'Colour check' }, api); } else api.solve();
      return;
    }
    const ro = rounds[r]; const o = OBJ[ro.obj]; light = 'white'; busy = false;
    right.appendChild(el('div', '', `<span class="chip">Challenge ${r + 1} of ${rounds.length}</span><div style="font:600 26px/1.25 var(--body-font);margin-top:6px">${ro.text}</div>`));
    const row = el('div', ''); row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px';
    Object.entries(LIGHTS).forEach(([k, l]) => {
      const b = el('button', 'opt', `<span style="display:inline-block;width:26px;height:26px;border-radius:50%;background:${l.css};border:3px solid var(--ink);vertical-align:middle;margin-right:10px"></span>${l.name}`);
      if (k === light) b.classList.add('picked');
      b.onclick = () => { if (busy) return; light = k; sound.tap(); show(); row.querySelectorAll('button').forEach(x => x.classList.remove('picked')); b.classList.add('picked'); };
      row.appendChild(b);
    });
    right.appendChild(row);
    api.setCanCheck(true); show();
    function show() {
      const seen = seenColour(o.rgb, LIGHTS[light].rgb); const name = describeColour(seen);
      swatch.style.background = SHOW[name] ?? '#888'; stage.style.boxShadow = `inset 0 0 90px ${LIGHTS[light].css}`;
      lbl.textContent = `The ${o.name} looks ${name}.`;
    }
  };
  render();
  return {
    check() {
      if (busy || r >= rounds.length) return { ok: false, partial: true, msg: 'Nice! Here comes the next one…' };
      const ro = rounds[r]; const o = OBJ[ro.obj]; const name = describeColour(seenColour(o.rgb, LIGHTS[light].rgb));
      if (name === ro.goal) { r++; busy = true; api.setCanCheck(false); timer = window.setTimeout(render, 800); return { ok: false, partial: true, msg: name === 'black' ? 'Black! The object only reflects its own colour — with no light of that colour, there’s nothing to reflect.' : `Yes, it looks ${name}. Objects reflect their own colour of light and soak up the rest.` }; }
      return { ok: false, msg: `That makes it look ${name}, not ${ro.goal}. Think: a coloured object reflects only its own colour of light.` };
    },
    destroy() { clearTimeout(timer); }
  };
};
