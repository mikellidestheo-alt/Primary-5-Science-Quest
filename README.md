# Elia & the Time-Wobble

A cartoon point-and-click browser game that revises **Primary 5 Science Test 1**:
Unit 1 *Light*, Unit 2 *States of Matter*, Unit 6 *Shadows*.

Elia and her friend Professor Fizzwhistle chase four power crystals through Ancient Egypt, the Ice Age,
Pirate Island and a Medieval Castle. Every "fix-it" task is a real-world problem solved with the revision
notes, then a final Test Check recalibrates the time machine.

## Play

```bash
npm install
npm run dev        # http://localhost:5173
```

Works with touch (iPad / phone, landscape) and mouse. Progress is saved in the browser only (`localStorage`).

* Tap the floor to walk, tap a glowing object to open the action wheel (Look / Use / Talk / Grab).
* 🗺️ map, 📓 Professor's Notebook (revision notes, fact cards, practice quizzes per unit), 🎵 / 🔊 toggles.
* **Parent view**: button on the title screen (or open `/?parent`). Shows mastery per revision note and weak spots; can reset progress.
* Stars per task: 3 = no wrong answers and no hints.

## Put it online (GitHub Pages)

`.github/workflows/pages.yml` builds and publishes the game on every push to `main` (it runs the unit tests,
coverage and art checks first, so a broken build never goes live).

One-time setup in the repo on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
The game then lives at `https://<owner>.github.io/Primary-5-Science-Quest/`.

Full screen: the game goes full screen on the first tap (browsers don't allow it without a tap) and has a ⛶ button on the
title screen and in the top bar to switch it on/off. iPad Safari supports this; iPhone Safari doesn't, so there (or if the
button is blocked) use Add to Home Screen, which launches the game full screen.

On an iPad: open that link in Safari, tap Share → **Add to Home Screen**. It then opens full-screen like an app
(landscape). Sound starts after the first tap (an iPad rule). Progress is saved per device, so use the same
device/browser each time. The ring/silent switch on an iPad can mute web audio.

## Scripts

| command | what it does |
|---|---|
| `npm run build` | type-check + production build into `dist/` |
| `npm test` | Vitest unit tests for the science logic (reflection, shadows, evaporation, colour…) |
| `npm run check:coverage` | every revision note must have ≥1 task and ≥3 quiz questions; every task needs a hotspot |
| `npm run check:art` | every art id referenced by the code exists in `public/assets/assets.json` |
| `npm run e2e` | Playwright: solves **every task through the real UI**, plays lab → map → full chapter → finale → ending, checks tap targets at iPad/phone sizes. Needs `npx vite preview --port 4173` running. |
| `npm run art` | re-process `art-raw/*.jpg` → `public/assets` (magenta key, trim, slice UI sheets) |

## Where things are

```
src/data/        notes.ts (the revision list), tasks.ts (25 fix-it tasks), quizbank.ts, chapters.ts (rooms, hotspots, dialogue)
src/puzzles/     reusable puzzle components + logic.ts (tested science maths)
src/scenes/      Boot, Title, Map, Room (all chapters), Ending
src/rig/         Character: pose-swap + tween animation (walk cycle, talk, emotes)
src/ui/          dialogue, HUD, task panel (hints/stars), notebook, parent view
tools/           process_art.py, make_legs.py (walk rig), make_loops.py (music), check-coverage.ts, check-art.mjs
art-prompts/     the prompts used to generate the art (MASTER_PROMPT.md, manifest.json)
audio-prompts/   the prompts used to generate the music
```

## Changing content

* Add or edit a task in `src/data/tasks.ts`, place it on a prop in `src/data/chapters.ts`, list it in the chapter's `tasks`.
  `npm run check:coverage` then tells you if a revision note is uncovered.
* Question wording was written from the revision bullet list. **Check it against the Student Book / Workbook pages** your teacher named.

## Audio

* Music: `public/assets/audio/music/music_<title|lab|map|egypt|ice|pirate|castle|finale>.mp3` loops per era;
  `stinger_task_win / chapter_clear / game_complete.mp3` are one-shots. Any missing file falls back to a built-in synth tune.
* `python3 tools/make_loops.py <raw_dir> public/assets/audio/music` rebuilds seamless loops from raw songs
* `python3 tools/make_legs.py` cuts `elia_walk_1` / `prof_walk_1` into body + two legs (`*_rig_*.webp` and `assets/rigs.json`), so the characters walk with legs that swing from the hip. Re-run it if the walk art changes; `--preview DIR` renders a test strip. Without `rigs.json` the game falls back to swapping the walk frames.
  (`Track1..8.mp3` in era order + `Gold.mp3`, which is cut into the three stingers).
* No voice acting: dialogue is subtitled with cartoon mumble blips. (`voice.ts` hook intentionally not shipped yet.)

## Credits

Art and music were AI-generated from the prompts in `art-prompts/` and `audio-prompts/`. Check your generators'
licence terms before sharing the game publicly. Phaser 3 (MIT), Fredoka and Luckiest Guy fonts (OFL).
