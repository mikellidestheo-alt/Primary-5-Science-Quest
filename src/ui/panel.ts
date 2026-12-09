import { layer, h } from './stage';
import { url } from '../assets';
import { sound } from '../systems/audio';
import { save } from '../systems/save';
import { uiState } from './state';
import type { TaskDef } from '../data/types';
import type { PuzzleApi, PuzzleInstance } from '../puzzles/types';
import { PUZZLES } from '../puzzles';

export interface RunOpts { noHints?: boolean }
export interface RunResult { solved: boolean; stars: number }

const ERA_ICON: Record<string, string> = {
  lab: 'topic_light', egypt: 'topic_light', ice: 'topic_matter', pirate: 'topic_water', castle: 'topic_shadow', finale: 'emblem_1'
};

export function starsFor(wrong: number, hints: number): number {
  const s = wrong + hints;
  return s === 0 ? 3 : s <= 2 ? 2 : 1;
}

export function runTask(task: TaskDef, opts: RunOpts = {}): Promise<RunResult> {
  return new Promise(resolve => {
    const root = layer('panel');
    uiState.block();
    const scrim = h('div', 'scrim');
    const panel = h('div', 'pz paper');
    const icon = task.icon ?? ERA_ICON[task.chapter] ?? 'topic_light';
    panel.innerHTML = `
      <div class="pz-head"><img class="era" src="${url(icon)}" alt=""><div class="pz-title">${task.title}</div>
        <button class="btn round red small" data-a="close" title="Close">✕</button></div>
      <div class="pz-prompt">${task.prompt}</div>
      <div class="pz-body"></div>
      <div class="pz-foot">
        <div class="pz-prof"><img src="${url('prof_p_happy')}" alt=""><div class="say">${opts.noHints ? 'Good luck, Elia! No hints this time.' : 'Take your time, Elia. Tap the lightbulb if you want a hint!'}</div></div>
        ${opts.noHints ? '' : '<button class="btn teal" data-a="hint">💡 Hint</button>'}
        <button class="btn green" data-a="check">✔ Check</button>
      </div>`;
    root.append(scrim, panel);

    const body = panel.querySelector('.pz-body') as HTMLElement;
    const say = panel.querySelector('.say') as HTMLElement;
    const profImg = panel.querySelector('.pz-prof img') as HTMLImageElement;
    const checkBtn = panel.querySelector('[data-a=check]') as HTMLButtonElement;
    let wrong = 0; let hintsUsed = 0; let finished = false; let closed = false; let canCheck = true; let result: RunResult | null = null;

    const mood = (m: string) => { profImg.src = url(`prof_p_${m}`); };
    const api: PuzzleApi = {
      refs: task.refs,
      mark(ok, refs) { if (closed || finished) return; save.recordAnswer(refs ?? task.refs, ok); if (!ok) wrong++; },
      say(msg, kind = 'info') { if (closed) return; say.textContent = msg; say.className = 'say ' + (kind === 'info' ? '' : kind); },
      // every api call is ignored once the panel is closed, so a puzzle's pending timer can't solve or score a closed task
      wrong(msg, refs) { if (closed || finished) return; wrong++; save.recordAnswer(refs ?? task.refs, false); sound.bad(); mood('confused'); api.say(msg, 'bad'); },
      right(msg, refs) { if (closed || finished) return; save.recordAnswer(refs ?? task.refs, true); sound.good(); mood('happy'); if (msg) api.say(msg, 'good'); },
      solve(msg) { if (finished || closed) return; finished = true; success(msg); },
      setCanCheck(v) { canCheck = v; checkBtn.style.display = ''; checkBtn.classList.toggle('disabled', !v); },
      hideCheck() { checkBtn.style.display = 'none'; }
    };
    const factory = PUZZLES[task.puzzle.type];
    let inst: PuzzleInstance;
    if (!factory) { body.innerHTML = `<p>Unknown puzzle: ${task.puzzle.type}</p>`; inst = {}; }
    else inst = factory(body, task.puzzle, api);
    if (!inst.check) api.hideCheck();

    const close = (r: RunResult) => {
      if (closed) return; closed = true;
      inst.destroy?.(); scrim.remove(); panel.remove(); uiState.unblock(); resolve(r);
    };

    function success(msg?: string) {
      // the task itself counts as a right answer for its notes (quizzes already counted theirs)
      if (task.puzzle.type !== 'quiz') save.recordAnswer(task.refs, true);
      const stars = opts.noHints ? starsFor(wrong, 0) : starsFor(wrong, hintsUsed);
      result = { solved: true, stars };
      if (!task.id.startsWith('practice')) save.completeTask(task.id, stars, wrong, hintsUsed);
      sound.stinger('task_win');
      inst.destroy?.();
      body.innerHTML = '';
      panel.querySelector('.pz-foot')!.innerHTML = '';
      const done = h('div', '', `
        <div style="text-align:center;margin-top:4px">
          <div class="title-font" style="font-size:54px;color:var(--green-d);text-shadow:2px 2px 0 #fff">${msg ?? 'Brilliant!'}</div>
          <div class="stars" style="justify-content:center;margin:6px 0">${[0, 1, 2].map(i => `<img src="${url('w_star_full')}" class="${i < stars ? 'pop' : 'off'}" style="animation-delay:${i * 0.25}s" alt="">`).join('')}</div>
        </div>
        <div class="fact" style="margin:12px auto;max-width:900px"><b>📓 Added to your notebook: ${task.fact.title}</b><br>${task.fact.text}
          <small>Revision notes: ${task.refs.join(' · ')}</small></div>
        <div style="text-align:center;margin-top:14px"><button class="btn green" data-a="done">Continue ▶</button></div>`);
      body.appendChild(done);
      [0, 1, 2].forEach(i => { if (i < stars) setTimeout(() => sound.star(i), 300 + i * 250); });
      done.querySelector('[data-a=done]')!.addEventListener('click', () => { sound.click(); close({ solved: true, stars }); });
    }

    panel.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest('button[data-a]') as HTMLElement | null;
      if (!b || closed) return;
      sound.unlock();
      const a = b.dataset.a;
      // after a win the ✕ works like Continue
      if (a === 'close') { sound.click(); close(result ?? { solved: false, stars: 0 }); return; }
      if (finished) return;
      else if (a === 'hint') {
        const hint = task.hints[Math.min(hintsUsed, task.hints.length - 1)];
        hintsUsed++; sound.pop(); mood('sneaky'); api.say('💡 ' + hint, 'info');
      } else if (a === 'check') {
        if (!canCheck) { api.say('Finish the puzzle first, then press Check!', 'info'); return; }
        const r = inst.check!();
        if (r.ok) api.solve(r.msg);
        else if (r.partial) api.right(r.msg);
        else api.wrong(r.msg ?? 'Not quite — have another look!');
      }
    });
  });
}
