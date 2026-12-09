import { openModal } from './modal';
import { NOTES, UNIT_NAMES } from '../data/notes';
import { TASKS } from '../data/tasks';
import { QUIZBANK } from '../data/quizbank';
import { save } from '../systems/save';
import { runTask } from './panel';
import { shuffle } from './state';
import { sound } from '../systems/audio';
import { h } from './stage';
import type { TaskDef } from '../data/types';

/** Professor's Notebook: revision notes per unit, collected fact cards, practice quizzes. */
export function openNotebook() {
  const { body } = openModal('📓 Professor’s Notebook');
  [1, 2, 6].forEach(unit => {
    const notes = NOTES.filter(n => n.unit === unit);
    const head = h('div', 'row');
    head.innerHTML = `<div class="unit-h" style="flex:1;margin:14px 0 4px">${UNIT_NAMES[unit]}</div>`;
    const practice = h('button', 'btn teal small', '✏️ Practice quiz');
    practice.onclick = () => {
      sound.click();
      const refs = notes.map(n => n.id);
      const qs = shuffle(QUIZBANK.filter(q => refs.includes(q.ref))).slice(0, 10);
      const t: TaskDef = {
        id: `practice-unit${unit}`, chapter: 'lab', title: `Practice: ${UNIT_NAMES[unit]}`, refs,
        prompt: 'Quick-fire practice! Answer as many as you can.', puzzle: { type: 'quiz', questions: qs },
        hints: ['Read the question slowly.'], fact: { title: 'Practice done', text: 'Great practice! Check your weak spots in the notebook.' }
      };
      void runTask(t);
    };
    head.appendChild(practice); body.appendChild(head);
    notes.forEach(n => {
      const done = TASKS.filter(t => t.refs.includes(n.id) && save.isDone(t.id));
      const m = save.mastery(n.id);
      const card = h('div', 'fact');
      card.innerHTML = `<b>${n.title}</b> <small style="display:inline">Note ${n.id}${m !== null ? ` · ${Math.round(m * 100)}% right` : ''}</small>
        <ul style="margin:4px 0 6px 22px;padding:0">${n.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
        ${done.length ? done.map(t => `<div style="margin-top:4px">⭐ <b>${t.fact.title}:</b> ${t.fact.text}</div>`).join('') : '<small>Complete a Fix-it task to add a fact card here!</small>'}`;
      body.appendChild(card);
    });
  });
}
