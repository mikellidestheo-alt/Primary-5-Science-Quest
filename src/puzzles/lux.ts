import type { PuzzleFactory } from './types';
import { el } from './dom';
import { url } from '../assets';
import { mountSequence } from './sequence';
import { mountQuiz } from './quiz';
import { sound } from '../systems/audio';

/**
 * Light meter: move a lamp closer/further and read lux; then order places by brightness; then a quiz.
 * params: { text, lamp?:img, lampLux:number, places:[{id,label,img?,lux}], finalQuiz? }
 */
export const luxMeter: PuzzleFactory = (root, p, api) => {
  let stage = 0; let seq: { check?: () => any } | undefined;
  const wrap = el('div', ''); wrap.style.cssText = 'flex:1;display:flex;flex-direction:column;gap:8px;min-height:0'; root.appendChild(wrap);
  const luxAt = (d: number) => Math.round((p.lampLux ?? 4000) / (d * d));
  const measure = () => {
    wrap.innerHTML = ''; api.hideCheck();
    wrap.appendChild(el('div', '', `<div style="font:600 25px/1.25 var(--body-font)">${p.text}</div>`));
    const row = el('div', ''); row.style.cssText = 'display:flex;gap:26px;align-items:center;flex:1';
    const left = el('div', ''); left.style.cssText = 'flex:1;position:relative;height:210px;border:5px solid var(--ink);border-radius:22px;background:#2a2142;overflow:hidden';
    const lamp = el('img'); (lamp as HTMLImageElement).src = url(p.lamp ?? 'prop_ca_lamp'); lamp.style.cssText = 'position:absolute;left:10px;bottom:10px;height:120px';
    const glow = el('div'); glow.style.cssText = 'position:absolute;left:0;bottom:0;width:100%;height:100%;pointer-events:none';
    const meter = el('img'); (meter as HTMLImageElement).src = url('prop_ca_lightmeter'); meter.style.cssText = 'position:absolute;bottom:10px;height:110px;transition:left .1s';
    left.append(glow, lamp, meter);
    const side = el('div', ''); side.style.cssText = 'width:300px;text-align:center';
    const read = el('div', ''); read.style.cssText = 'font:800 52px var(--title-font, var(--body-font));color:var(--purple-d)';
    const unit = el('div', '', 'lux'); unit.style.cssText = 'font:600 24px var(--body-font)';
    const slider = el('input', 'slider') as HTMLInputElement; slider.type = 'range'; slider.min = '1'; slider.max = '10'; slider.step = '0.5'; slider.value = '6';
    side.append(read, unit, el('div', '', '<small style="font:500 18px var(--body-font)">Drag to move the light meter</small>'), slider);
    row.append(left, side); wrap.appendChild(row);
    let seen = new Set<number>();
    const upd = () => {
      const d = Number(slider.value); const lx = luxAt(d); seen.add(Math.round(d));
      meter.style.left = `${70 + d * 28}px`; read.textContent = String(lx);
      glow.style.background = `radial-gradient(circle at 12% 80%, rgba(255,230,120,${Math.min(0.7, 0.15 + lx / 800)}), transparent 70%)`;
    };
    slider.addEventListener('input', upd); upd();
    const next = el('button', 'btn green', 'I see the pattern ▶'); next.style.cssText = 'align-self:flex-end';
    next.onclick = () => { if (seen.size < 3) { api.say('Move the meter to a few different spots first, Elia!', 'info'); return; } sound.click(); stage = 1; order(); };
    wrap.appendChild(next);
  };
  const order = () => {
    wrap.innerHTML = '';
    const sorted = [...p.places].sort((a: any, b: any) => b.lux - a.lux);
    wrap.appendChild(el('div', '', `<div style="font:600 25px/1.25 var(--body-font)">${p.orderText ?? 'Put these places in order, from the BRIGHTEST (most lux) to the dimmest.'}</div>`));
    seq = mountSequence(wrap, { items: p.places.map((x: any) => ({ id: x.id, label: x.label, img: x.img })), order: sorted.map((x: any) => x.id), slotLabels: sorted.map((_: any, i: number) => (i === 0 ? 'Brightest' : i === sorted.length - 1 ? 'Dimmest' : '')), cardW: 150, cardH: 130 }, {
      ...api, solve: () => api.solve()
    });
  };
  measure();
  return {
    check() {
      if (stage !== 1 || !seq?.check) return { ok: false };
      const r = seq.check();
      if (r.ok && p.finalQuiz) {
        stage = 2; seq = undefined; wrap.innerHTML = ''; api.hideCheck();
        mountQuiz(wrap, { questions: p.finalQuiz, heading: 'Lux check' }, api);
        return { ok: false, partial: true, msg: 'Brightest to dimmest: higher lux = brighter. Now a few quick questions!' };
      }
      return r;
    }
  };
};
