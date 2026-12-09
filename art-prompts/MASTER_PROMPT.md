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
