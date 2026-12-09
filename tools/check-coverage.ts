// Fails if any revision note has no task, no practice-quiz question, or any task references an unknown note.
import { NOTES, NOTE_BY_ID } from '../src/data/notes';
import { TASKS } from '../src/data/tasks';
import { QUIZBANK } from '../src/data/quizbank';
import { CHAPTERS } from '../src/data/chapters';

let bad = 0;
const fail = (m: string) => { bad++; console.error('✗', m); };
for (const n of NOTES) {
  const t = TASKS.filter(x => x.refs.includes(n.id)); const q = QUIZBANK.filter(x => x.ref === n.id);
  if (!t.length) fail(`note ${n.id} has no task`);
  if (q.length < 3) fail(`note ${n.id} has only ${q.length} quiz questions (need ≥3)`);
  console.log(`${n.id.padEnd(8)} tasks:${String(t.length).padStart(2)} quiz:${String(q.length).padStart(2)}  ${n.title}`);
}
for (const t of TASKS) { for (const r of t.refs) if (!NOTE_BY_ID[r]) fail(`task ${t.id} references unknown note ${r}`); if (t.hints.length < 3) fail(`task ${t.id} needs a 3-step hint ladder`); }
for (const q of QUIZBANK) { if (!NOTE_BY_ID[q.ref]) fail(`quiz "${q.q}" has unknown ref ${q.ref}`); if (q.answer < 0 || q.answer >= q.options.length) fail(`quiz "${q.q}" answer index out of range`); }
const inChapters = new Set(Object.values(CHAPTERS).flatMap(c => c.tasks));
for (const t of TASKS) if (t.chapter !== 'lab' && !inChapters.has(t.id)) fail(`task ${t.id} is not in any chapter`);
for (const c of Object.values(CHAPTERS)) for (const id of c.tasks) { if (!TASKS.find(t => t.id === id)) fail(`chapter ${c.id} lists missing task ${id}`);
  const placed = c.rooms.flatMap(r => r.props).some(p => p.task === id); if (!placed) fail(`task ${id} has no hotspot in chapter ${c.id}`); }
console.log(`\n${TASKS.length} tasks, ${QUIZBANK.length} quiz questions, ${NOTES.length} notes`);
process.exit(bad ? 1 : 0);
