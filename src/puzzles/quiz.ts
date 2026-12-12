import type { PuzzleApi, PuzzleFactory } from './types';
import { el } from './dom';
import { url } from '../assets';
import { shuffle } from '../ui/state';
import { save } from '../systems/save';
import { sound } from '../systems/audio';

export interface QuizQ { q: string; options: string[]; answer: number; explain: string; ref: string; img?: string }
export interface QuizOpts { questions: QuizQ[]; shuffleQ?: boolean; mode?: 'practice' | 'test'; onDone?: () => void; heading?: string }

/** Multiple-choice questions with immediate feedback (practice) or end-of-test review (test). */
export function mountQuiz(root: HTMLElement, o: QuizOpts, api: PuzzleApi) {
  const qs = (o.shuffleQ ? shuffle(o.questions) : o.questions.slice());
  const test = o.mode === 'test';
  let idx = 0; let right = 0; const missed: QuizQ[] = [];
  const wrap = el('div', ''); wrap.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;overflow-y:auto';
  root.appendChild(wrap);

  const render = () => {
    wrap.innerHTML = '';
    if (idx >= qs.length) return finish();
    const q = qs[idx];
    const order = shuffle(q.options.map((t, i) => ({ t, i })));
    const head = el('div', '', `<span class="chip">${o.heading ?? 'Question'} ${idx + 1} of ${qs.length}</span>`);
    const body = el('div', '');
    body.style.cssText = 'display:flex;gap:18px;align-items:center;margin-top:8px';
    if (q.img) body.appendChild(Object.assign(el('img'), { src: url(q.img) }) as HTMLImageElement), (body.firstChild as HTMLElement).style.cssText = 'height:150px;object-fit:contain';
    const col = el('div', ''); col.style.flex = '1';
    col.appendChild(el('div', '', `<div style="font:600 27px/1.25 var(--body-font);margin:6px 0">${q.q}</div>`));
    // explanation and Next share one row, so a long explanation can never push the button out of the panel
    const foot = el('div', ''); foot.style.cssText = 'display:flex;align-items:center;gap:14px;margin-top:6px;min-height:30px';
    const feedback = el('div', ''); feedback.style.cssText = 'font:500 21px/1.3 var(--body-font);flex:1;min-width:0';
    const nextWrap = el('div', ''); nextWrap.style.cssText = 'flex:none';
    foot.append(feedback, nextWrap);
    let answered = false; let firstTry = true;
    const btns = order.map(o2 => {
      const b = el('button', 'opt', o2.t);
      b.onclick = () => {
        if (answered) return; sound.unlock();
        if (o2.i === q.answer) {
          answered = true; b.classList.add('right'); btns.forEach(x => (x.disabled = true));
          if (test) { if (firstTry) { save.recordAnswer([q.ref], true); right++; } else missed.push(q); }
          else { if (firstTry) right++; else missed.push(q); api.right(q.explain, [q.ref]); feedback.innerHTML = '✅ ' + q.explain; }
          if (test) sound.click();
          const n = el('button', 'btn green small', idx + 1 >= qs.length ? 'Finish ▶' : 'Next ▶'); n.onclick = () => { idx++; render(); };
          nextWrap.appendChild(n);
          n.scrollIntoView?.({ block: 'nearest' });   // belt and braces: never leave the button out of sight
        } else {
          b.classList.add('wrong'); b.disabled = true;
          if (test) { firstTry = false; save.recordAnswer([q.ref], false); api.mark(false, []); sound.click(); feedback.textContent = 'Not that one — try again.'; }
          else { firstTry = false; api.wrong('Not quite! Have another think, Elia.', [q.ref]); feedback.textContent = '❌ Have another go!'; }
        }
      };
      return b;
    });
    // answers in a 2x2 grid so all four, the feedback and the Next button fit without scrolling
    const grid = el('div', 'opt-grid'); btns.forEach(b => grid.appendChild(b));
    col.appendChild(grid); col.appendChild(foot);
    body.appendChild(col); wrap.append(head, body);
  };

  const finish = () => {
    wrap.innerHTML = '';
    if (test) {
      const box = el('div', '', `<div class="title-font" style="font-size:44px;color:var(--purple-d)">Score: ${right} / ${qs.length}</div>`);
      if (missed.length) {
        box.appendChild(el('div', '', '<div style="font:600 22px var(--body-font);margin:8px 0">Let’s review the ones that tripped you up:</div>'));
        missed.forEach(m => box.appendChild(el('div', 'fact', `<b>${m.q}</b><br>${m.options[m.answer]} — ${m.explain}<small>Note ${m.ref}</small>`)));
      } else box.appendChild(el('div', '', '<div style="font:600 24px var(--body-font)">Perfect score! You are a science superstar! ⭐</div>'));
      const c = el('button', 'btn green', 'Continue ▶'); c.style.marginTop = '10px'; c.onclick = () => (o.onDone ? o.onDone() : api.solve(`Score ${right}/${qs.length}`));
      box.appendChild(c); wrap.appendChild(box);
    } else if (o.onDone) o.onDone(); else api.solve('All correct!');
  };
  render();
}

export const quiz: PuzzleFactory = (root, p, api) => {
  api.hideCheck();
  mountQuiz(root, { questions: p.questions, shuffleQ: p.shuffleQ, mode: p.mode, heading: p.heading }, api);
  return {};
};
