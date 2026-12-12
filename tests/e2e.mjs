// End-to-end check: boots the built game (vite preview) and solves EVERY task through the real UI.
// usage: npm run build && (npx vite preview --port 4173 &) && node tests/e2e.mjs   [BASE_URL=http://localhost:4173/] [SHOTS=dir]
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const BASE = process.env.BASE_URL || 'http://localhost:4173/';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

const errors = []; let failures = 0;
const ok = (c, m) => { if (!c) { failures++; console.error('FAIL', m); } else console.log('ok  ', m); };

async function solve(page, task) {
  const P = task.puzzle; const t = P.type;
  const click = async (sel, text) => { const l = text ? page.locator(sel, { hasText: new RegExp('^\\s*' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$') }) : page.locator(sel); await l.first().click(); };
  const check = () => page.click('[data-a=check]');
  const quiz = async (qs) => { for (const q of qs) {
    await page.locator('.opt', { hasText: q.options[q.answer] }).first().click();
    // a real player can only tap what they can SEE: Next/Finish must sit fully inside the panel body, not clipped below it
    const nb = page.locator('button', { hasText: /Next|Finish/ }).first();
    const vis = await page.evaluate(() => { const b = [...document.querySelectorAll('.pz-body button')].find(x => /Next|Finish/.test(x.textContent)); const body = document.querySelector('.pz-body').getBoundingClientRect(); if (!b) return null; const r = b.getBoundingClientRect(); return { top: r.top - body.top, bottom: body.bottom - r.bottom, right: body.right - r.right }; });
    if (!vis || vis.top < -1 || vis.bottom < -1 || vis.right < -1) { failures++; console.error(`FAIL ${task.id}: Next button not fully visible after "${q.q.slice(0, 40)}"`, JSON.stringify(vis)); }
    await nb.click(); } };
  if (t === 'quiz') { await quiz(P.questions); if (P.mode === 'test') await page.locator('button', { hasText: 'Continue' }).click(); }
  else if (t === 'sortDrag') {
    for (const it of P.items) { await page.locator(`.tray .card[data-id="${it.id}"]`).click(); await page.locator(`.bucket[data-id="${it.bucket}"] h4`).click(); }
    await check();
  } else if (t === 'sequence') {
    for (const id of P.order) { const lab = P.items.find(i => i.id === id).label; await page.locator('.tray .card', { hasText: lab }).first().click(); }
    await check();
  } else if (t === 'thermometer') {
    for (const r of P.rounds) { await page.locator('.opt', { hasText: new RegExp(`^${r.temp} °C$`) }).click(); await page.waitForTimeout(1000); }
  } else if (t === 'conditions') {
    for (const l of ['Dry air', 'Hot', 'Spread out', 'Windy']) await click('.seg button', l);
    await check();
  } else if (t === 'mirrorAngle') {
    const groups = page.locator('.pz-body > div').first().locator('> div'); const n = P.mirrors.length;
    for (let i = 0; i < n; i++) {
      const diff = ((P.solution[i] - P.mirrors[i].angle + 540) % 360) - 180; const steps = Math.round(Math.abs(diff) / 5);
      const btn = groups.nth(i).locator('button').nth(diff < 0 ? 0 : 1);
      for (let k = 0; k < steps; k++) await btn.click();
    }
    await page.waitForTimeout(1600);
  } else if (t === 'rayDraw') {
    const svg = page.locator('svg.pz-svg'); const bb = await svg.boundingBox(); const s = Math.min(bb.width / 1000, bb.height / 340);
    const ox = bb.x + (bb.width - 1000 * s) / 2, oy = bb.y + (bb.height - 340 * s) / 2; const X = x => ox + x * s, Y = y => oy + y * s;
    await page.mouse.move(X(P.source.x), Y(P.source.y)); await page.mouse.down(); await page.mouse.move(X((P.source.x + P.target.x) / 2), Y((P.source.y + P.target.y) / 2), { steps: 6 }); await page.mouse.move(X(P.target.x), Y(P.target.y), { steps: 6 }); await page.mouse.up();
    await page.mouse.click(X(P.source.x + (P.target.x - P.source.x) * 0.3), Y(P.source.y + (P.target.y - P.source.y) * 0.3));
    await check();
  } else if (t === 'shadow') {
    const setRange = (v) => page.evaluate(v => { const e = document.querySelector('.pz-body input[type=range]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
    if (P.mode === 'distance') { await setRange(P.goal === 'bigger' ? 230 : 790); await check(); }
    else if (P.goal.shortest) { await setRange(12); await click('.seg button', '☀ Summer'); await check(); }
    else { await setRange(8); await click('.seg button', '❄ Winter'); await check(); }
  } else if (t === 'colour') {
    const names = { blue: 'Blue light', black: 'Blue light', green: 'Green light', red: 'Red light', white: 'White light' };
    for (const r of P.rounds) { await page.locator('.opt', { hasText: names[r.goal] }).first().click(); await check(); await page.waitForTimeout(900); }
    await quiz(P.finalQuiz);
  } else if (t === 'lux') {
    for (const v of [2, 5, 9]) await page.evaluate(v => { const e = document.querySelector('.pz-body input[type=range]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
    await page.locator('button', { hasText: 'I see the pattern' }).click();
    for (const pl of [...P.places].sort((a, b) => b.lux - a.lux)) await page.locator('.tray .card', { hasText: pl.label }).first().click();
    await check(); await page.waitForTimeout(300); await quiz(P.finalQuiz);
  } else if (t === 'particles') {
    const setRange = v => page.evaluate(v => { const e = document.querySelector('.pz-body input[type=range]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
    await setRange(50); await check(); await page.waitForTimeout(150); await setRange(115); await check(); await page.waitForTimeout(150);
    await page.locator('.pz-body .card:has(img[src*="gas"])').first().click(); await page.waitForTimeout(1300);
    await page.locator('.pz-body .card:has(img[src*="solid"])').first().click(); await page.waitForTimeout(1300);
    await quiz(P.finalQuiz);
  } else throw new Error('no solver for ' + t);
  await page.waitForSelector('[data-a=done]', { timeout: 6000 });
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.addInitScript(() => localStorage.setItem('elia-time-wobble-v1-fs', 'off'));   // no auto full screen: the test resizes the window
  page.on('console', m => { const x = m.text(); if (m.type() === 'error' || /missing asset/.test(x)) errors.push(x); });
  page.on('pageerror', e => errors.push('PAGEERR ' + e.message));
  await page.goto(BASE); await page.waitForFunction(() => window.__game?.scene.getScenes(true).some(s => s.scene.key === 'Title'), null, { timeout: 30000 });
  const tasks = await page.evaluate(() => window.__eliaDebug.TASKS);
  ok(tasks.length >= 20, `${tasks.length} tasks loaded`);

  // every task solvable through the UI, 3 stars when no mistakes, and recorded in the save
  for (const task of process.env.SKIP_TASKS ? [] : tasks.filter(t => !process.env.ONLY || t.id.startsWith(process.env.ONLY))) {
    await page.evaluate(id => { window.__eliaDebug.save.reset(); window.__eliaDebug.runTask(id); }, task.id);
    await page.waitForSelector('.pz', { timeout: 5000 });
    try { await solve(page, task); const stars = await page.locator('.stars img:not(.off)').count(); const done = await page.evaluate(id => window.__eliaDebug.save.isDone(id), task.id); ok(done && stars === 3, `solve ${task.id} (${task.puzzle.type}) stars=${stars}`); }
    catch (e) { failures++; console.error('FAIL solve', task.id, String(e).split('\n')[0]); if (SHOTS) await page.screenshot({ path: `${SHOTS}/fail_${task.id}.png` }); }
    await page.evaluate(() => { document.querySelectorAll('.scrim,.pz').forEach(e => e.remove()); window.__eliaDebug.uiState.blocking = 0; });
  }

  // ---- regression checks from the audit
  const reset = () => page.evaluate(() => { document.querySelectorAll('.scrim,.pz').forEach(e => e.remove()); window.__eliaDebug.uiState.blocking = 0; window.__eliaDebug.save.reset(); });
  const open = async id => { await reset(); await page.evaluate(id => { window.__eliaDebug.runTask(id); }, id); await page.waitForSelector('.pz', { timeout: 5000 }); };
  const isDone = id => page.evaluate(id => window.__eliaDebug.save.isDone(id), id);
  if (!process.env.ONLY) {
    // closing the panel while the "correct!" timer is pending must not complete the task
    await open('ice_thermo');
    const t1 = tasks.find(t => t.id === 'ice_thermo');
    await page.locator('.opt', { hasText: new RegExp(`^${t1.puzzle.rounds[0].temp} °C$`) }).click(); await page.click('[data-a=close]');
    await page.waitForTimeout(1200); ok(!(await isDone('ice_thermo')) && !(await page.locator('.pz').count()), 'closing mid-timer does not complete a task');
    ok(await page.evaluate(() => window.__eliaDebug.uiState.blocking === 0), 'closing a panel releases input');
    // double-tapping the right particle diagram must not skip a phase
    await open('ice_particles');
    const setRange = v => page.evaluate(v => { const e = document.querySelector('.pz-body input[type=range]'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, String(v));
    await setRange(50); await page.click('[data-a=check]'); await page.waitForTimeout(150); await setRange(115); await page.click('[data-a=check]'); await page.waitForTimeout(150);
    const gas = page.locator('.pz-body .card:has(img[src*="gas"])').first(); await gas.click(); await gas.click({ force: true }).catch(() => {}); await gas.click({ force: true }).catch(() => {});
    await page.waitForTimeout(1400);
    ok((await page.locator('.pz-body .card:has(img[src*="solid"])').count()) === 1 && /ICE/.test(await page.locator('.pz-body').innerText()), 'double tap on a particle card does not skip the next question');
    // double-pressing Check in the colour puzzle must not skip or crash
    await open('ca_colour');
    await page.locator('.opt', { hasText: 'Blue light' }).first().click(); await page.click('[data-a=check]'); await page.click('[data-a=check]'); await page.click('[data-a=check]');
    await page.waitForTimeout(1000);
    ok(/Challenge 2 of/.test(await page.locator('.pz-body').innerText()), 'double Check in colour puzzle moves on exactly one round');
    // the mirror can be turned by DRAGGING its orange handle (not just the buttons)
    await open('eg_sunbeam');
    const label = () => page.locator('.pz-body svg text', { hasText: 'i =' }).first().textContent();
    const before = await label();
    const hd = page.locator('.pz-body svg circle[style*="grab"]').first(); const hb = await hd.boundingBox();
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await page.mouse.down();
    for (let k = 1; k <= 12; k++) await page.mouse.move(hb.x + hb.width / 2 - k * 4, hb.y + hb.height / 2 - k * 9);
    await page.mouse.up();
    await page.waitForTimeout(100); const after = await label();
    const ang = s => Number((s.match(/i = (-?\d+)/) || [])[1]);
    ok(Math.abs(ang(after) - ang(before)) >= 15, `mirror handle drag turns the mirror several steps (${before} -> ${after})`);
    // the ✕ on the success screen acts like Continue
    await open('lab_sources'); const lt = tasks.find(t => t.id === 'lab_sources'); await solve(page, lt);
    await page.click('[data-a=close]'); await page.waitForTimeout(200);
    ok(!(await page.locator('.pz').count()) && await isDone('lab_sources'), '✕ after a win closes the panel and keeps the result');
    await reset();
  }

  // real gameplay: title -> lab intro -> tap machine -> wheel -> Use -> task -> map
  await page.evaluate(() => { window.__eliaDebug.save.reset(); window.__eliaDebug.goto('Title'); }); await page.waitForTimeout(600);
  await page.click('[data-a=play]');
  await page.waitForFunction(() => window.__game.scene.getScenes(true).some(s => s.scene.key === 'Room'));
  const skipDlg = async () => { let idle = 0; for (let i = 0; i < 60 && idle < 6; i++) { const d = page.locator('.dlg'); if (!(await d.count())) { idle++; await page.waitForTimeout(100); continue; } idle = 0; await d.first().click({ force: true, timeout: 800 }).catch(() => {}); await page.waitForTimeout(120); } };
  await page.waitForSelector('.dlg', { timeout: 8000 }); await skipDlg();
  const tap = async (id) => { const pos = await page.evaluate(id => { const r = window.__room; const s = r.sprites.get(id); const b = s.getBounds(); const cv = window.__game.canvas.getBoundingClientRect(); const k = cv.width / 1280; return { x: cv.left + (b.centerX) * k, y: cv.top + (b.centerY) * k }; }, id); await page.mouse.click(pos.x, pos.y); };
  await tap('machine'); await page.waitForSelector('.wheel .verb', { timeout: 3000 }).catch(async e => { console.error(JSON.stringify(await page.evaluate(() => ({ b: window.__eliaDebug.uiState.blocking, dlg: document.querySelectorAll('.dlg').length, busy: window.__room.busyAction, scenes: window.__eliaDebug.scenes(), room: window.__room.data0 })))); throw e; });
  ok(await page.locator('.wheel .verb').count() >= 2, 'action wheel shows verbs');
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/wheel.png` });
  await page.locator('.wheel .verb', { hasText: 'Use' }).click(); await page.waitForSelector('.pz', { timeout: 8000 });
  await solve(page, tasks.find(t => t.id === 'lab_sources')); await page.click('[data-a=done]');
  await page.waitForTimeout(500); await skipDlg();
  await page.waitForFunction(() => window.__game.scene.getScenes(true).some(s => s.scene.key === 'Map'), null, { timeout: 15000 });
  ok(true, 'lab task -> map scene');

  // finish a whole chapter through Room, expect a crystal and return to the map
  await page.evaluate(() => window.__eliaDebug.goto('Room', { chapter: 'egypt', room: 1 })); await page.waitForTimeout(1200);
  const egypt = tasks.filter(t => t.chapter === 'egypt');
  for (const task of egypt) {
    await page.evaluate(id => { window.__room.runTaskId(id); }, task.id);
    await page.waitForSelector('.pz', { timeout: 5000 }); await solve(page, task); await page.click('[data-a=done]'); await page.waitForTimeout(1300); await skipDlg();
  }
  await page.waitForFunction(() => window.__eliaDebug.save.data.crystals.includes('egypt'), null, { timeout: 15000 });
  ok(true, 'egypt chapter complete -> crystal awarded');
  await page.waitForSelector('.dlg', { timeout: 6000 });
  // the line is typed out letter by letter, so wait for it rather than guessing a delay
  const oneDown = await page.waitForFunction(() => /One down, three to go/.test(document.querySelector('.dlg .txt')?.textContent || ''), null, { timeout: 8000 }).then(() => true, () => false);
  ok(oneDown, 'first crystal gets the "one down" line');
  await skipDlg();
  await page.waitForFunction(() => window.__game.scene.getScenes(true).some(s => s.scene.key === 'Map'), null, { timeout: 15000 });

  // finale: weighted test, then ending
  await page.evaluate(() => { const s = window.__eliaDebug.save; ['egypt', 'ice', 'pirate', 'castle'].forEach(c => { s.addCrystal(c); s.chapterDone(c); }); window.__eliaDebug.goto('Room', { chapter: 'finale', room: 0 }); }); await page.waitForTimeout(1200);
  await page.evaluate(() => { window.__room.runTaskId('finale_test'); }); await page.waitForSelector('.pz');
  for (let i = 0; i < 10; i++) { const info = await page.evaluate(() => { const t = document.querySelector('.pz-body'); return t.innerText; });
    const bank = await page.evaluate(() => 0); void bank; const qtext = (await page.locator('.pz-body div[style*="font:600 27px"]').first().innerText()); const answer = await page.evaluate(q => { const all = window.__eliaDebug.QUIZ; const m = all.find(x => x.q === q); return m ? m.options[m.answer] : null; }, qtext); void info;
    if (!answer) { failures++; console.error('FAIL finale question not in bank', qtext); break; }
    await page.locator('.opt', { hasText: answer }).first().click(); await page.locator('button', { hasText: /Next|Finish/ }).first().click(); }
  await page.locator('button', { hasText: 'Continue' }).click(); await page.waitForSelector('[data-a=done]'); await page.click('[data-a=done]');
  await page.waitForFunction(() => window.__game.scene.getScenes(true).some(s => s.scene.key === 'Ending'), null, { timeout: 15000 });
  ok(true, 'finale test -> ending scene');
  if (SHOTS) { await page.waitForTimeout(800); await page.screenshot({ path: `${SHOTS}/ending.png` }); }

  // layout at iPad and phone sizes + tap target sizes
  for (const [name, vp] of [['ipad', { width: 1024, height: 768 }], ['phone', { width: 844, height: 390 }]]) {
    await page.setViewportSize(vp); await page.evaluate(() => window.__eliaDebug.goto('Room', { chapter: 'ice', room: 0 })); await page.waitForTimeout(1500);
    await page.evaluate(() => window.dispatchEvent(new Event('resize'))); await page.waitForTimeout(300);
    await page.evaluate(id => { window.__eliaDebug.runTask(id); }, 'ice_thermo'); await page.waitForSelector('.pz');
    const MIN = name === 'ipad' ? 44 : 34;
    const small = await page.evaluate(MIN =>  [...document.querySelectorAll('#ui button')].filter(b => b.offsetParent).map(b => { const r = b.getBoundingClientRect(); return { t: b.textContent.trim().slice(0, 14), w: r.width, h: r.height }; }).filter(b => b.w < MIN || b.h < MIN), MIN);
    ok(small.length === 0, `${name}: tap targets >= ${MIN}px (${JSON.stringify(small)})`);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}_panel.png` });
    await page.evaluate(() => { document.querySelectorAll('.scrim,.pz').forEach(e => e.remove()); window.__eliaDebug.uiState.blocking = 0; });
  }

  const real = errors.filter(e => !/GL Driver|GPU stall/.test(e));
  ok(real.length === 0, `no console errors (${real.slice(0, 3).join(' | ')})`);
  await browser.close();
  console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL E2E CHECKS PASSED'); process.exit(failures ? 1 : 0);
})();
