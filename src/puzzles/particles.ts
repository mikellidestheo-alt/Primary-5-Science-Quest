import type { PuzzleFactory } from './types';
import { el } from './dom';
import { url } from '../assets';
import { waterState, MatterState } from './logic';
import { mountQuiz } from './quiz';
import { sound } from '../systems/audio';

const LABEL: Record<MatterState, string> = { solid: 'Solid (ice)', liquid: 'Liquid (water)', gas: 'Gas (steam)' };
const COLOUR: Record<MatterState, string> = { solid: '#8fd8ff', liquid: '#4aa8ff', gas: '#ffa57a' };

/** Heat slider drives an animated particle box (solid / liquid / gas), then pick the matching particle diagram. */
export const particleSlider: PuzzleFactory = (root, p, api) => {
  const phases: { kind: 'set' | 'pick' | 'quiz'; goal?: MatterState; text: string }[] = p.phases;
  let phase = 0; let temp = p.start ?? -15; let raf = 0; let dead = false; let nextTimer = 0;
  const W = 460, H = 300, N = 30, cols = 6;
  const wrap = el('div', ''); wrap.style.cssText = 'flex:1;display:flex;gap:22px;min-height:0'; root.appendChild(wrap);
  const left = el('div', ''); left.style.cssText = 'width:480px'; wrap.appendChild(left);
  const right = el('div', ''); right.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:8px;min-height:0'; wrap.appendChild(right);
  const cv = el('canvas'); cv.width = W; cv.height = H; cv.style.cssText = 'width:460px;height:300px;border:5px solid var(--ink);border-radius:22px;background:linear-gradient(#f2fbff,#d6f0ff)'; left.appendChild(cv);
  const ctx = cv.getContext('2d')!;
  const info = el('div', ''); info.style.cssText = 'font:700 26px var(--body-font);text-align:center;margin-top:6px'; left.appendChild(info);
  const goalTxt = el('div', ''); goalTxt.style.cssText = 'font:600 25px/1.25 var(--body-font)'; right.appendChild(goalTxt);
  const ctrl = el('div', ''); right.appendChild(ctrl);
  const slider = el('input', 'slider') as HTMLInputElement; slider.type = 'range'; slider.min = '-30'; slider.max = '130'; slider.value = String(temp);
  const marks = el('div', ''); marks.style.cssText = 'position:relative;height:30px;font:600 18px var(--body-font)';
  const pos = (t: number) => `${((t + 30) / 160) * 100}%`;
  marks.innerHTML = `<span style="position:absolute;left:${pos(0)};transform:translateX(-50%)">0 °C<br>melts / freezes</span><span style="position:absolute;left:${pos(100)};transform:translateX(-60%)">100 °C<br>boils</span>`;
  const energy = el('div', ''); energy.style.cssText = 'font:600 20px var(--body-font);margin-top:34px';
  const ebar = el('div', 'bar'); ebar.style.cssText += ';flex:none;width:100%;margin-top:4px'; const efill = el('i'); ebar.appendChild(efill);
  ctrl.append(slider, marks, energy, ebar);
  const area = el('div', ''); area.style.cssText = 'flex:1;min-height:0;overflow:auto'; right.appendChild(area);

  type P = { x: number; y: number; vx: number; vy: number; sx: number; sy: number };
  const ps: P[] = Array.from({ length: N }, (_, i) => {
    const sx = 55 + (i % cols) * 70; const sy = 98 + Math.floor(i / cols) * 40;
    return { x: sx, y: sy, vx: 0, vy: 0, sx, sy };
  });
  const energyOf = (t: number) => Math.round(((t + 30) / 160) * 100);
  const frame = () => {
    if (dead) return; raf = requestAnimationFrame(frame);
    const st = waterState(temp); const speed = st === 'solid' ? 0 : st === 'liquid' ? 1.1 + (temp / 100) * 0.9 : 3 + (temp - 100) / 15;
    const top = st === 'gas' ? 14 : st === 'liquid' ? 92 : 0;
    ctx.clearRect(0, 0, W, H);
    ps.forEach(q => {
      if (st === 'solid') { q.x += (q.sx - q.x) * 0.15 + (Math.random() - 0.5) * 1.6; q.y += (q.sy - q.y) * 0.15 + (Math.random() - 0.5) * 1.6; q.vx = q.vy = 0; }
      else {
        if (!q.vx && !q.vy) { q.vx = (Math.random() - 0.5) * 2; q.vy = (Math.random() - 0.5) * 2; }
        const m = Math.hypot(q.vx, q.vy) || 1; q.vx += (Math.random() - 0.5) * 0.7; q.vy += (Math.random() - 0.5) * 0.7;
        const k = speed / (Math.hypot(q.vx, q.vy) || m); q.vx *= k; q.vy *= k; q.x += q.vx; q.y += q.vy;
        if (q.x < 16) { q.x = 16; q.vx = Math.abs(q.vx); } if (q.x > W - 16) { q.x = W - 16; q.vx = -Math.abs(q.vx); }
        if (q.y < top + 14) { q.y = top + 14; q.vy = Math.abs(q.vy); } if (q.y > H - 16) { q.y = H - 16; q.vy = -Math.abs(q.vy); }
        if (st === 'liquid' && q.y < top + 14) q.y += 4;
      }
      ctx.fillStyle = COLOUR[st]; ctx.strokeStyle = '#4a2c1a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(q.x, q.y, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q.x - 4, q.y - 3, 3.4, 0, 7); ctx.arc(q.x + 4, q.y - 3, 3.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#4a2c1a'; ctx.beginPath(); ctx.arc(q.x - 4, q.y - 3, 1.5, 0, 7); ctx.arc(q.x + 4, q.y - 3, 1.5, 0, 7); ctx.fill();
    });
  };
  const upd = () => {
    temp = Number(slider.value); const st = waterState(temp);
    info.textContent = `${temp} °C — ${LABEL[st]}`; info.style.color = st === 'solid' ? '#1a7fbf' : st === 'liquid' ? '#1f6fd0' : '#c85a00';
    energy.textContent = `Heat energy: ${energyOf(temp) < 33 ? 'low' : energyOf(temp) < 66 ? 'medium' : 'high'}`; efill.style.width = energyOf(temp) + '%';
  };
  slider.addEventListener('input', () => { upd(); });
  slider.addEventListener('change', () => sound.tap());

  const diagrams: Record<MatterState, string> = { solid: 'prop_ice_particles_solid', liquid: 'prop_ice_particles_liquid', gas: 'prop_ice_particles_gas' };
  const startPhase = () => {
    const ph = phases[phase]; goalTxt.textContent = ph.text; area.innerHTML = '';
    if (ph.kind === 'set') { ctrl.style.display = ''; api.setCanCheck(true); }
    else if (ph.kind === 'pick') {
      ctrl.style.display = 'none'; api.hideCheck();
      const row = el('div', ''); row.style.cssText = 'display:flex;gap:12px;justify-content:center'; let picked = false;
      (['solid', 'liquid', 'gas'] as MatterState[]).sort(() => Math.random() - 0.5).forEach(s => {
        const c = el('div', 'card'); c.style.cssText = 'width:168px;height:190px;cursor:pointer'; c.innerHTML = `<img src="${url(diagrams[s])}" alt="">`;
        c.onclick = () => {
          sound.unlock(); if (picked || c.classList.contains('wrong')) return;   // a double tap must not skip the next phase
          if (s === ph.goal) { picked = true; c.classList.add('right'); api.right('Yes! ' + (s === 'gas' ? 'Gas particles are far apart and move fast.' : s === 'liquid' ? 'Liquid particles touch but can slide past each other.' : 'Solid particles are packed tightly in fixed places.')); nextTimer = window.setTimeout(() => { if (dead) return; phase++; startPhase(); }, 1100); }
          else { c.classList.add('wrong'); api.wrong('Look at how close together the particles are, and how much room they have to move.'); }
        };
        row.appendChild(c);
      });
      area.appendChild(row);
    } else {
      // the quiz gets the whole panel: the particle box is no longer needed and its column squeezed the Next button out of view
      ctrl.style.display = 'none'; api.hideCheck(); goalTxt.textContent = ''; goalTxt.style.display = 'none'; left.style.display = 'none';
      mountQuiz(area, { questions: p.finalQuiz, heading: 'Big idea' }, api);
    }
  };
  upd(); frame(); startPhase();
  return {
    check() {
      const ph = phases[phase]; const st = waterState(temp);
      if (ph.kind !== 'set') return { ok: false, msg: 'Pick a diagram first!' };
      if (st === ph.goal) { phase++; startPhase(); return { ok: false, partial: true, msg: ph.goal === 'liquid' ? 'The ice melted into water — the particles gained energy and can slide around.' : ph.goal === 'gas' ? 'Steam! Lots of heat energy, so the particles fly far apart.' : 'Frozen again: less heat energy, so the particles move closer together and stay put.' }; }
      return { ok: false, msg: `Not yet — right now it’s a ${st}. ${ph.goal === 'liquid' ? 'Ice melts at 0 °C and water boils at 100 °C, so aim between them.' : ph.goal === 'gas' ? 'Water boils (turns to gas) at 100 °C.' : 'Water freezes at 0 °C or below.'}` };
    },
    destroy() { dead = true; cancelAnimationFrame(raf); clearTimeout(nextTimer); }
  };
};
