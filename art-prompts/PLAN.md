# Elia & the Time-Wobble: P5 Science Test 1 revision game

## Context
Elia (Primary 5) has a science test on **Unit 1 Light, Unit 2 States of Matter and Unit 6 Shadows**. The attached notes are science, not maths, so every puzzle is built from those revision bullets. The game is a Day-of-the-Tentacle-flavoured cartoon browser game in which a cartoon Elia helps a kooky, Einstein-ish inventor fix real-world problems. The repo (`Primary-5-Science-Quest`) is empty, so this is a greenfield build.

**Decisions made**
- Hi-res painted cartoon look (not pixel art). Touch-first, mouse also works.
- **One aspect ratio for every image: 16:9 (1920x1080 or larger), delivered as JPEG.**
- **No TTS.** See section 3 for why Kokoro doesn't fit.
- The master art prompt is below. It is self-contained so your image agent can loop over the manifest.

---

## 1. Story and structure

**Premise:** Professor Ignatius Fizzwhistle's invention, the **Chrono-Wobbler 3000**, hiccups and scatters its 4 power crystals across history. Elia and the Professor visit each era, fix a real problem with science, and win a crystal back.

| Chapter | Era and real problem | Revision notes covered |
|---|---|---|
| **Lab (hub, tutorial)** | Machine hiccups. Quick puzzle: "which of these makes its own light?" | 1.1 |
| **1. Ancient Egypt** | The tomb is pitch dark and the Pharaoh banned torches. Bounce sunlight in with mirrors and peek over the guarded wall. | 1.1-1.5: sources vs reflectors, straight-line rays, ruler ray diagrams with arrows, law of reflection, smooth vs rough, periscope |
| **2. Ice Age** | The Professor is frozen in ice and the machine battery is stuck in it. | 2.1 heat sources and thermometers, 2.2/2.7 melting and boiling points, particle diagrams, more or less energy |
| **3. Pirate Island** | Stranded with no drinking water, and the washing won't dry. | 2.3-2.6 evaporation and condensation, factors (humidity, temperature, surface area, wind), solute and solvent, salt left behind, 2.8 water cycle (rain, hail, snow, sleet) |
| **4. Medieval Castle** | The shadow-puppet feast is a flop, the stained-glass window is the wrong colour, the sundial is broken. | 6.1/6.3 opaque, translucent, transparent, 6.2 colour, 6.4 shadow size, 6.5 shadows through day and season, 6.6 lux and light meter |
| **Finale: Lab** | Boss repair: a mixed "Test Check" weighted toward her weak spots. | all |

Each chapter has 4-6 short "Fix-it" tasks (1-3 minutes each), about 20-25 in total, framed as problems to fix rather than quiz questions.

### Puzzle components (reusable)
`SortDrag` (sources, heat sources, opaque/translucent/transparent, solute/solvent) | `RayDraw` (ruler snap plus arrowhead, rejects freehand or no arrow) | `MirrorAngle` (incidence = reflection) | `SurfaceMatch` (smooth vs rough) | `PeriscopeBuild` | `Thermometer` | `ParticleSlider` | `ConditionPicker` (humidity, temperature, surface area, wind) | `SolarStill` | `Sequence` (water cycle) | `ShadowSlider` (distance, time of day, season) | `ColourFilter` | `LuxMeter` | `Quiz`.

**Learning layer**
- Each task in `tasks.json` carries `noteRef` IDs (1.1 ... 6.6).
- Wrong answers get a 3-step hint ladder from the Professor, and the last hint quotes the note wording.
- Each task ends with a fact card that drops into the **Professor's Notebook** (a revision recap).
- Per-chapter **Test Mode**: no hints, scored.
- **Parent view** shows mastery per note, with weak spots in red. It is stored in `localStorage` only, so there are no accounts and no data leaves the device.
- A coverage script fails the build if any revision bullet has no task.

> Question wording should be checked against the Student Book and Workbook pages named in the notes. I only have the bullet list.

---

## 2. Tech stack and reuse

| Need | Choice | Notes |
|---|---|---|
| Engine | **Phaser 3** (MIT) plus **Vite + TypeScript** | [Phaser](https://github.com/phaserjs/phaser). Pin the version. |
| Point-and-click | Own small layer. Reference [phaser-pnc](https://github.com/lewispollard/phaser-pnc) and [phaser-adventure-engine](https://github.com/jacopofar/phaser-adventure-engine) for ideas only. | Small, low-activity repos, so no dependency. |
| Puzzle panels and dialogue | HTML/CSS overlays on the canvas | Crisp text, touch-friendly, 9-slice frames |
| Character animation | **Pose-swap plus tween rig.** Each character is a set of full-body pose images (idle, 4 walk frames, talk, point, pick up, use, think, cheer, shocked...). The code swaps poses and adds squash and stretch, bobbing, tilting and expression-portrait swaps. | Fits the one-image-per-asset art pipeline. Layered-part rigs from separate AI images rarely match each other. **Avoid Spine** (a shipped game needs a paid licence). |
| Cut-out processing | `tools/key-magenta.mjs` (Node + sharp): removes the magenta key colour, with edge-erode and despill to counter JPEG fringing, auto-trims, and writes PNG/WebP | Replaces needing transparent output from the image tool |
| UI placeholders | Kenney [UI Pack](https://kenney.nl/assets/ui-pack) / [UI Pack Adventure](https://kenney.nl/assets/ui-pack-adventure) (CC0) | Only until your UI sheets arrive |
| Sound effects | Kenney audio packs (CC0), [OpenGameArt](https://opengameart.org/), Freesound | Check each licence and log it in `CREDITS.md` |
| Fonts | Google Fonts (OFL): *Luckiest Guy* or *Bangers* (titles), *Fredoka* (body) | The logo and title are rendered in code with the font, not baked into images |

**Layout:**
```
index.html  package.json  vite.config.ts  CREDITS.md
art-prompts/MASTER_PROMPT.md + manifest.json   <- saved from this plan first
art-raw/<id>.jpg                               <- your agent's output goes here
public/assets/{art,ui,audio,fonts}             <- processed PNG/WebP
src/{scenes,puzzles,ui,systems,data}
tools/{key-magenta.mjs, check-art.mjs, check-coverage.mjs}
```
**Placeholder-first rule:** `assets.ts` maps each manifest id (e.g. `bg_egypt_chamber`, `elia_idle`) to a file. A missing file renders a coloured labelled box, so the game runs before any art exists. You drop art in by id and `check-art.mjs` lists what is still missing.

---

## 3. Voices: verdict = no TTS
- **Kokoro** ([kokoro-js](https://npmjs.com/package/kokoro-js), Apache-licensed 82M weights). I checked its [voice list](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md): 54 voices, with **no child or young-girl voice**, and the only control is `speed`. No pitch, emotion or style control. A kooky professor and an 11-year-old Elia would both sound like generic adults, so it isn't fit for purpose.
- OpenAI's steerable TTS is [deprecated, shutting down 6 Jan 2027](https://developers.openai.com/api/docs/guides/text-to-speech), so it is out.
- Other options (ElevenLabs Voice Design and similar) would be paid, and I have not verified that they can make a convincing child voice. Per your rule, no TTS.
- **Instead:** subtitles always on, and a short cartoon "mumble" sound per speaker while their portrait animates (sound effects, not speech). `voice.ts` will be a stub that plays `public/assets/audio/voice/<lineId>.mp3` if it exists, so voices can be added later without changing the game. I will not clone your daughter's voice.

---

## 4. Milestones
1. **M0, art (you can start now).** Save `MASTER_PROMPT.md` and `manifest.json` to the repo. Your agent generates the Batch 1 reference images first.
2. **M1, vertical slice.** Vite and Phaser skeleton, placeholder asset system, `key-magenta.mjs`, pose-rig, dialogue box, action wheel. The Lab tutorial plus Egypt with 3 puzzle types, and save and progress.
3. **M2, content.** Remaining components, Ice Age, Pirate Island, Castle, notebook and hints.
4. **M3, finale and polish.** Weighted finale, parent view, sound effects, music, mumble blips, juice.
5. **M4, ship (only if you ask).** Static build, GitHub Pages or an offline PWA.

## 5. Verification
- Playwright smoke test (pre-installed here): every scene loads with zero console errors, and each puzzle is solvable through a test hook.
- Screenshots at an iPad viewport and a landscape phone, with tap targets of at least 44px.
- Vitest unit tests for the mirror reflection maths, thermometer tolerance, sequence checks and RayDraw rules.
- `check-coverage.mjs` confirms every note ID (1.1-1.5, 2.1-2.8, 6.1-6.6) has at least one task and a fact card.
- `check-art.mjs` confirms every manifest id has a file. `key-magenta.mjs` is checked on a sample (no magenta fringe at 200% zoom).
- Save and resume flow, and the parent view numbers.

## 6. Risks and notes
- **Not maths:** the notes are science. Tell me if she also needs maths.
- **Day of the Tentacle is LucasArts/Disney IP.** We borrow the *style* only. No characters, names or assets are copied, and the professor is original, not a likeness of any real person.
- **Photo of a child:** Elia is described in words in the prompt, so you needn't upload the photo to an image tool. Keep the photo out of the repo.
- **AI-image licensing** differs per tool. Check the terms if the game goes beyond personal or class use.
- **Text in AI images is unreliable**, so no image contains text. Titles, labels and numbers are drawn in code.
- JPEG has no transparency, so cut-outs use a magenta key. If the agent can output PNG for cut-outs, that is better, but JPEG is supported.

---

# MASTER ART PROMPT (give this whole section to your image agent)

You are generating the complete art set for a cartoon point-and-click science game called **"Elia & the Time-Wobble"**. Generate **one image per manifest row**, in the order of the batches. Build each image prompt as:

`[GLOBAL STYLE] + [CHARACTER BIBLE(S) named in the row's "uses" or id prefix] + [FRAMING RULE for the row's type] + [the row's SUBJECT]`

## 1. Output format (applies to every image)
- **Aspect ratio 16:9. Resolution 1920x1080 (or 2560x1440 if supported). JPEG, quality 90 or higher, sRGB.** Never change the ratio, even for tall or small subjects. Frame them inside the 16:9 canvas using the rules below.
- Save as `art-raw/<id>.jpg`, using the exact `id` from the manifest.
- **No text, letters, numbers, logos or watermarks in any image.**

## 2. Global style (include in EVERY prompt)
> Hi-res 2D painted cartoon in the style of 1990s point-and-click adventure games and Saturday-morning cartoons (Chuck Jones / Looney Tunes-inspired). Exaggerated wonky perspective, slanted walls, bent shelves and leaning props. Bold, slightly uneven dark-brown outlines (never pure black). Saturated candy-bright palette with warm lamplight and cool purple shadows. Simple painterly shading with a subtle gouache texture. Squash-and-stretch proportions, oversized heads and hands, noodle limbs, big expressive eyes. Friendly, funny and kid-safe (ages 8-11), nothing scary. Clean flat lighting. No photorealism, no 3D-render look, no pixel art, no text, no watermark.

**Avoid:** photorealistic faces, 3D render, anime-style sparkle eyes, thin vector outlines, text of any kind, real celebrity likenesses, copying any existing game's characters.

## 3. Framing rules by type
- **CUT** (a single character pose, prop or effect): the subject is centred and fills about 65-75% of the frame height with at least 10% padding on every side, nothing cropped. Background is **one plain, flat, solid magenta, #FF00FF**: no gradient, no vignette, no floor, no ground shadow, no texture. **No magenta, pink or purple-magenta anywhere in the subject.** Side-view poses face **right**.
- **PORTRAIT** (head and shoulders): centred, filling about 70% of the frame height, on the same flat magenta background.
- **SHEET** (model sheets, UI and effect sheets): several items laid out in a neat evenly spaced grid, each fully visible, with at least 8% of the frame between items, no overlaps, all at the same scale, on the same flat magenta background.
- **BG** (backgrounds and screens): full-bleed painted scene, **no magenta**. Eye-level camera. A flat clear walkable floor strip along the bottom third. **Empty of characters and loose interactive props** (unless the row says otherwise). Keep the centre and lower third uncluttered, since the game places characters and props there.

## 4. Consistency workflow (important)
1. Generate Batch 1 (the reference sheets) first. **Iterate until Elia looks right and a little like the real girl, then lock it.** Do the same for the Professor and the machine.
2. For every later image of that character, **attach the locked reference sheet as a reference image** and repeat the character bible text. All `elia_*` images use `elia_sheet`, all `prof_*` images use `prof_sheet`, and all `machine_*` and `crystal_*` images use `machine_sheet`.
3. Keep head size, line weight, outfit colours and proportions identical across every pose and portrait.
4. All props and backgrounds in a chapter share that era's palette.

## 5. Character bibles

**ELIA** (hero, 11). A stylised cartoon of a real girl, not a portrait. **Long straight dark-brown hair** past the shoulders with a **thick, full, straight-across fringe (bangs) down to the eyebrows**. **Big warm brown eyes**, **light freckles across nose and cheeks**, fair skin, a **wide, cheeky, warm smile**. Wears a **light-blue and white gingham zip-front school dress** with a small white collar and a white zip down the middle, white trainers, and **round lab goggles pushed up on her head**. Head about one third of her body height, big eyes, noodle arms and legs. Brave, curious, quick-witted.

**PROF** (Professor Ignatius Fizzwhistle, nutty professor and Elia's best friend). Tall, skinny, jittery eccentric inventor, an **original character, not based on any real person's likeness**. **Huge wild white hair** exploding sideways, **big bushy white moustache**, big round nose, **thick round glasses that magnify his eyes**. Rumpled **white lab coat** with scorch marks and pockets full of pens and spanners, crooked **bow tie**, baggy trousers, **mismatched socks and sandals**. Manic wide-eyed grin, hunched springy posture.

**MACHINE** (the Chrono-Wobbler 3000). A wonky home-built **time machine like a telephone box crossed with a washing machine**: round glass porthole door, copper pipes, dials and dangling cables, a **stack of four empty crystal sockets** on top, mismatched patched panels, a wobbly antenna with a tiny spinning propeller.

**CRYSTALS.** Chunky, glowing, faceted power crystals in four colours: red, blue, green, yellow.

**Era palettes.** Lab = mint green, copper, warm yellow. Egypt = gold, turquoise, terracotta. Ice Age = icy blue, white, fire orange. Pirate = teal, coral, sand. Castle = deep purple, torchlight orange, jewel-glass colours.

## 6. Manifest

### Batch 1: reference sheets (generate first, then lock)
| id | type | subject |
|---|---|---|
| elia_sheet | SHEET | ELIA model sheet: four full-body views side by side (front, three-quarter, side facing right, back), neutral standing pose, in a row |
| prof_sheet | SHEET | PROF model sheet: the same four views |
| machine_sheet | SHEET | MACHINE in front view, three-quarter view, and a close-up of its four empty crystal sockets and dials |

### Batch 2: Elia poses (CUT, ELIA, ref `elia_sheet`)
| id | subject |
|---|---|
| elia_idle | Standing relaxed, front three-quarter, hands by sides, small smile |
| elia_walk_1 | Side view facing right, walking, contact pose, front foot forward |
| elia_walk_2 | Side view facing right, walking, passing pose, body slightly raised, legs crossing |
| elia_walk_3 | Side view facing right, walking, contact pose, the other foot forward |
| elia_walk_4 | Side view facing right, walking, passing pose, legs crossing the other way |
| elia_talk_open | Mid-sentence, mouth open, one hand gesturing |
| elia_point | Arm stretched out pointing right, other hand on hip |
| elia_pickup | Crouching and reaching down with one hand |
| elia_use | One arm extended, turning a dial with fingers, tongue poking out in concentration |
| elia_think | One finger on chin, eyes looking up, head tilted |
| elia_cheer | Jumping in the air with both arms up, big open smile |
| elia_shocked | Frozen in shock, hair standing up, eyes huge, hands up |
| elia_sad | Slumped shoulders, head down, lip wobbling |
| elia_laugh | Bent slightly forward laughing, eyes squeezed shut |

### Batch 3: Elia portraits (PORTRAIT, ELIA, ref `elia_sheet`)
`elia_p_happy`, `elia_p_sad`, `elia_p_surprised`, `elia_p_thinking`, `elia_p_cheeky`, `elia_p_determined`, `elia_p_scared`, `elia_p_proud`. Each is head and shoulders with the named expression.

### Batch 4: Professor poses (CUT, PROF, ref `prof_sheet`)
`prof_idle`, `prof_walk_1`, `prof_walk_2`, `prof_walk_3`, `prof_walk_4` (same four walk-cycle definitions as Elia, side view facing right), `prof_talk_open`, `prof_point`, `prof_pickup`, `prof_use` (fiddling with a spanner), `prof_think`, `prof_cheer`, `prof_shocked`, `prof_panic` (arms flailing, hair fully on end).

### Batch 5: Professor portraits (PORTRAIT, PROF, ref `prof_sheet`)
`prof_p_manic`, `prof_p_panicked`, `prof_p_proud`, `prof_p_sneaky`, `prof_p_happy`, `prof_p_confused`.

### Batch 6: machine, crystals and era characters (CUT, ref `machine_sheet` where relevant)
| id | subject |
|---|---|
| machine_idle | MACHINE standing, door closed, calm |
| machine_glow | MACHINE glowing with swirling energy rings, door open a crack |
| machine_broken | MACHINE smoking, one panel hanging off, sparks, sockets empty |
| crystal_red / crystal_blue / crystal_green / crystal_yellow | One glowing CRYSTAL each, cartoon sparkle |
| npc_pharaoh | A grumpy but kind young Pharaoh in a striped headdress and gold collar, arms folded |
| npc_cat | A sleek sacred cat with gold collar, sitting, looking smug |
| npc_mammoth | A shaggy, curious baby mammoth with tiny tusks |
| npc_captain | A pirate captain with an enormous hat, wooden leg and a grin |
| npc_parrot | A gossiping pirate parrot, mid-squawk, on a perch |
| npc_king | A fussy short king with a huge crown and ermine robe |
| npc_jester | A nervous, tall, skinny court jester with a floppy striped hat |

### Batch 7: UI kit (SHEET, magenta background; no text in any element)
| id | subject |
|---|---|
| ui_panels | Puzzle panel frame (torn-paper style), notebook page frame, a blackboard frame, a dialogue-box frame. Each has a blank centre. |
| ui_bubbles | Speech bubble with a tail in pastel blue for Elia, one in pale yellow for the Professor, and a neutral white one. Blank inside. |
| ui_buttons | Three button styles (big primary, secondary, round icon), each in 4 states in a row: normal, hover, pressed, disabled. Blank faces. |
| ui_action_icons | Four round buttons: an eye (Look), a hand (Grab), a cog (Use), a mouth (Talk) |
| ui_widgets | Empty star and filled star, progress bar empty and full, toggle on and off, slider track with knob, tooltip box, lightbulb hint icon, tick badge, cross badge, padlock, inventory slot, speaker icon |
| ui_topic_icons | Four icons: light bulb with rays (Light), ice cube and flame (States of Matter), cloud with raindrops (Water Cycle), a puppet shadow (Shadows) |
| ui_cursors | Cartoon cursor set: arrow, magnifier, grabbing hand, cog, speech balloon |
| ui_puzzle_tools | Ruler (with plain tick marks, no numbers), thermometer body, protractor, light meter, mirror in a wooden frame (front and angled) |
| ui_logo_emblem | A wobbly emblem of a glowing crystal inside a clock face with swirling time sparkles. Wordless. |

### Batch 8: backgrounds and screens (BG, no magenta)
| id | subject | palette |
|---|---|---|
| bg_lab_hub | The Professor's cluttered, wonky laboratory with copper pipes, shelves of gadgets and a big empty spot in the centre where the machine will stand | Lab |
| bg_lab_finale | The same lab but after chaos: scorch marks, papers everywhere, one wall glowing with a time portal | Lab |
| bg_egypt_corridor | A narrow, pitch-dark tomb corridor with hieroglyph-style carvings (no readable text), one shaft of sunlight in the distance | Egypt |
| bg_egypt_chamber | A big tomb chamber with a tall sarcophagus alcove and a dark far wall, a high gap in the ceiling where sun could enter | Egypt |
| bg_ice_cave | A glittering ice cave with stalactites and cave-painting-style doodles (no text), soft blue light | Ice Age |
| bg_ice_lake | A frozen lake under a pale sky with snowy hills and a cracked ice shelf | Ice Age |
| bg_pirate_beach | A sunny desert-island beach with palm trees, a wrecked rowing boat, calm sea, and a sandy open area | Pirate |
| bg_pirate_deck | A tilted pirate ship deck with masts, ropes, barrels and a plank, seen from deck level | Pirate |
| bg_castle_hall | A medieval great hall with a long stage area, torch brackets, big arched windows, and bunting | Castle |
| bg_castle_yard | A sunny castle courtyard with a stone floor, high walls, and an empty stone pedestal in the middle | Castle |
| scr_title | Key art: wide shot of Elia and the Professor next to the machine with time swirls and four crystals floating, **leave the top-centre third empty for the title** | Lab and time swirl |
| scr_timeline_map | A wobbly rainbow time tunnel stretching into the distance with four glowing round portals, each hinting a different era, empty bottom for buttons | mixed |
| scr_ending | Elia and the Professor waving goodbye in the lab as the machine sparkles, with four crystals in its sockets | Lab |

### Batch 9: effects (SHEET, magenta background)
| id | subject |
|---|---|
| fx_poof | A cartoon smoke "poof" cloud in 6 frames, small to large to fading |
| fx_sparkle | Assorted glittery stars and sparkles in 6 sizes and colours |
| fx_steam | Four soft steam puffs in white and pale blue |
| fx_splash | A water drip, a droplet and a splash in 3 frames |
| fx_lightglow | A soft yellow round glow, a beam segment, and a lens-flare star |

### Batch 10: props (CUT, one prop per image, same style, palette of the chapter)

**Lab (palette Lab)**
`prop_lab_lamp`, `prop_lab_candle` (lit), `prop_lab_torch` (lit), `prop_lab_glowjar` (jar of glowing bugs), `prop_lab_mirror`, `prop_lab_moonposter` (poster of the moon, plain), `prop_lab_blackboard` (blank), `prop_lab_crystalrack` (empty rack with four slots)

**Egypt (palette Egypt)**
`prop_eg_mirror_bronze` (round polished bronze hand mirror, very shiny), `prop_eg_mirror_stand` (the same mirror on an adjustable stand), `prop_eg_sandstone` (rough block), `prop_eg_papyrus` (blank scroll), `prop_eg_goldmask` (shiny gold funerary mask), `prop_eg_claypot` (rough matt clay pot), `prop_eg_holecard` (cardboard card with a round hole), `prop_eg_periscope` (tube periscope with two angled mirrors visible), `prop_eg_torch_unlit`, `prop_eg_guardwall` (low stone wall with a guard's spear tip showing), `prop_eg_target` (a glowing carved sun symbol target on a stone block), `prop_eg_sarcophagus`

**Ice Age (palette Ice Age)**
`prop_ice_block` (large ice block with a shadowy figure silhouette and a battery frozen inside), `prop_ice_firepit`, `prop_ice_hotspring` (steaming pool), `prop_ice_thermometer` (large thermometer, tick marks only, no numbers), `prop_ice_battery` (chunky cartoon battery), `prop_ice_butter`, `prop_ice_wax` (candle-wax lump), `prop_ice_chocolate` (bar), `prop_ice_ironbar`, `prop_ice_icecube`, `prop_ice_pot` (cooking pot over flames), `prop_ice_particles_solid` (a cartoon diagram of tightly packed regular dots in a box), `prop_ice_particles_liquid` (dots loosely packed and touching in a box), `prop_ice_particles_gas` (dots far apart and spread out in a box). Particle dots are plain circles in a simple frame, no labels.

**Pirate Island (palette Pirate)**
`prop_pi_washline` (washing line between two poles), `prop_pi_shirt_wet` (dripping shirt), `prop_pi_shirt_dry` (dry fluffy shirt), `prop_pi_sun` (smiling cartoon sun), `prop_pi_shadetree` (palm with deep shade), `prop_pi_bowl` (big bowl), `prop_pi_plasticsheet` (clear plastic sheet with water droplets under it), `prop_pi_cup` (tin cup), `prop_pi_bucket_seawater` (bucket of blue seawater), `prop_pi_salt` (pile of white salt crystals), `prop_pi_raintank` (empty rain barrel), `prop_pi_volcano` (small island volcano with a cloud above), `prop_pi_cloud_storm`, `prop_pi_windswirl` (swirly wind gust), `prop_pi_rain`, `prop_pi_hail`, `prop_pi_snow`, `prop_pi_sleet` (each one cloud with its precipitation falling), `prop_pi_cycle_evaporation`, `prop_pi_cycle_condensation`, `prop_pi_cycle_precipitation`, `prop_pi_cycle_collection` (four scenes showing the water cycle stage, no arrows or text)

**Castle (palette Castle)**
`prop_ca_theatre` (little wooden shadow-puppet theatre with a white screen), `prop_ca_puppet_knight`, `prop_ca_puppet_dragon` (flat cardboard puppets on sticks), `prop_ca_lamp` (bright oil lamp), `prop_ca_curtain_opaque` (thick velvet curtain), `prop_ca_curtain_net` (see-through net curtain, translucent), `prop_ca_window_clear` (plain clear glass window), `prop_ca_window_stained` (stained-glass window in a pale mix of colours), `prop_ca_brick_red`, `prop_ca_cloth_white`, `prop_ca_cloth_black`, `prop_ca_sundial` (stone sundial with a pointed gnomon, no numbers), `prop_ca_lightmeter` (cartoon handheld light meter with a blank dial), `prop_ca_sconce` (wall torch bracket)

## 7. Counts and priority
About **150 images**: references 3, Elia 22, Professor 19, machine/crystals/NPCs 14, UI 9, backgrounds and screens 13, effects 5, props about 70.
**Generate in this order so the first playable slice appears soonest:** Batches 1, 2, 3, 4, 5, 7, then Lab and Egypt backgrounds from 8, `prop_lab_*` and `prop_eg_*` from 10, then the rest in story order (Ice Age, Pirate, Castle).
