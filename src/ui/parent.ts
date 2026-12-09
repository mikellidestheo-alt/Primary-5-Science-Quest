import { openModal } from './modal';
import { NOTES, UNIT_NAMES } from '../data/notes';
import { TASKS } from '../data/tasks';
import { save } from '../systems/save';
import { h } from './stage';

/** Parent / teacher view: mastery per revision note, stored only in this browser. */
export function openParent(onReset?: () => void) {
  const { body, close } = openModal('👪 Parent view');
  const done = TASKS.filter(t => save.isDone(t.id)).length;
  const stars = TASKS.reduce((s, t) => s + save.task(t.id).stars, 0);
  body.appendChild(h('div', '', `<p style="font:500 21px/1.35 var(--body-font)">Progress is stored <b>only in this browser</b> on this device. No accounts, nothing is sent anywhere.<br>
    Fix-it tasks completed: <b>${done} / ${TASKS.length}</b> · Stars: <b>${stars} / ${TASKS.length * 3}</b> · Crystals: <b>${save.data.crystals.length} / 4</b></p>`));
  const weak: string[] = [];
  [1, 2, 6].forEach(unit => {
    body.appendChild(h('div', 'unit-h', UNIT_NAMES[unit]));
    NOTES.filter(n => n.unit === unit).forEach(n => {
      const m = save.mastery(n.id); const s = save.data.notes[n.id];
      const col = m === null ? '#bbb' : m < 0.6 ? '#e8503a' : m < 0.85 ? '#f0a020' : '#3cb44b';
      if (m !== null && m < 0.6) weak.push(`${n.id} ${n.title}`);
      const row = h('div', 'row');
      row.innerHTML = `<div style="width:520px;font:600 20px var(--body-font)">${n.id} · ${n.title}</div>
        <div class="bar" style="width:260px;flex:none"><i style="width:${m === null ? 0 : Math.max(6, m * 100)}%;background:${col}"></i></div>
        <div style="font:500 18px var(--body-font);width:140px">${s ? `${s.right} right, ${s.wrong} wrong` : 'not tried yet'}</div>`;
      body.appendChild(row);
    });
  });
  body.appendChild(h('div', 'fact', weak.length ? `<b>Needs more practice:</b> ${weak.join('; ')}` : '<b>No weak spots found yet.</b> Keep playing to build up the picture!'));
  const reset = h('button', 'btn red small', 'Reset all progress');
  reset.style.marginTop = '12px';
  reset.onclick = () => { if (confirm('Erase all progress on this device?')) { save.reset(); close(); onReset?.(); } };
  body.appendChild(reset);
}
