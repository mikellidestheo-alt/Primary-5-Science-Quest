# Background music: master prompt for your music agent/generator

Paste the whole block below. It asks for 8 loops + 3 stingers. Each track has its own style line.
Save every file as the exact name given (MP3, 44.1 kHz stereo, 192 kbps or better) and drop them in
`public/assets/audio/music/`. The game plays them automatically when present, and falls back to a built-in
synth tune for any that are missing.

```
Create instrumental background music for a funny cartoon time-travel science adventure game for kids aged 8-11
("Elia & the Time-Wobble": a girl and her kooky inventor friend hop through Ancient Egypt, the Ice Age, a Pirate
Island and a Medieval Castle). Overall style: KOOKY CARTOON FUNK - bouncy, playful, a little bit silly, never
scary, never sad. Think slap-bass grooves, wah-wah guitar, clavinet, punchy brass stabs, tight drums with
handclaps, plus cartoon colours: woodblocks, kazoo, slide whistle, theremin, glockenspiel, xylophone, pizzicato
strings, bicycle-bell and boing sounds used sparingly.

Rules for EVERY track:
- Instrumental only. No vocals, no spoken words, no choir "ahh" vocals.
- It must LOOP SEAMLESSLY: make it a self-contained loop that starts and ends on the same chord and groove,
  no fade-in, no fade-out, no long intro, no big ending, no silence at the end. Length 60-90 seconds.
- It plays UNDER dialogue and puzzle sounds: keep it light and groovy, melody in the mid/high range, not too
  busy, no loud sudden hits or risers, consistent volume (about -16 LUFS), nothing harsh or shrill.
- Do not imitate any specific artist, song, film or video-game soundtrack. Original melodies only.
- Clean, bright, warm, family-friendly production. Major or mixolydian feel unless stated.

Make these tracks (file name : style):

1. music_title.mp3 - MAIN THEME. 112 BPM. Triumphant but goofy funk. A catchy theremin + brass melody over a
   slap-bass groove, glockenspiel sparkles, a confident "adventure is starting" feel.

2. music_lab.mp3 - THE PROFESSOR'S LAB. 104 BPM. Mad-scientist funk. Bubbly clavinet riff, wobbly synth bass,
   glass-clink and test-tube percussion, tiny electronic bleeps, occasional kazoo, playful and slightly
   chaotic but tidy and rhythmic. Curious and busy.

3. music_map.mp3 - TIME TUNNEL (menu between eras). 108 BPM. Swirly psychedelic funk, phaser guitar, rolling
   synth arpeggios, soft whoosh textures, dreamy but groovy. Floaty and mysterious-but-friendly.

4. music_egypt.mp3 - ANCIENT EGYPT. 100 BPM. Sneaky "funky pharaoh" groove in a harmonic-minor / phrygian-dominant
   flavour, but cheerful. Funk bass, darbuka and hand drums, wah guitar, a reedy flute/kazoo-like lead, short
   brass stabs. Tip-toeing, curious, comedic.

5. music_ice.mp3 - ICE AGE. 96 BPM. Chilly but cosy comic funk. Marimba and glockenspiel melody, pizzicato
   tip-toe strings, sleigh bells, deep tom "mammoth stomps" on the beat, warm round bass. Bouncy and a bit
   clumsy, like slipping on ice.

6. music_pirate.mp3 - PIRATE ISLAND. 108 BPM, swung feel. Reggae-funk meets sea-shanty. Steel drums, accordion,
   tuba-like bass, off-beat guitar skank, woodblock and tambourine, a jolly whistled/kazoo melody.
   Sunny, silly and breezy.

7. music_castle.mp3 - MEDIEVAL CASTLE. 100 BPM. Pompous-but-silly medieval funk. Harpsichord and lute riffs on
   a funk drum groove, slap bass, recorder lead, mock-royal brass fanfare stabs, tambourine. Fussy, comical,
   proud.

8. music_finale.mp3 - FINAL REPAIR (boss). 124 BPM. Fast, urgent, exciting funk that still feels fun. Driving
   slap-bass and drums, ticking-clock percussion, wah guitar, big brass hits, a rising "we can do this" energy
   that never gets scary. Loops cleanly.

Also make these short one-shot STINGERS (they do NOT loop, they end cleanly, no fade):
9.  stinger_task_win.mp3 - 3 seconds. Happy funky brass flourish + glockenspiel sparkle, "you did it!".
10. stinger_chapter_clear.mp3 - 10 seconds. Bigger triumphant funk fanfare with cheering-brass and a
    sparkly ending.
11. stinger_game_complete.mp3 - 20 seconds. Full celebratory finale: main-theme melody on brass and
    theremin, big happy ending chord.
```

## Notes
- If your tool can't guarantee seamless loops, ask for "a 4-bar or 8-bar loop" then repeat it; or trim in any
  audio editor at a zero-crossing at a bar line and I'll cross-fade the loop point in code.
- Use `-16 LUFS` normalisation if your tool offers it, so tracks are equally loud.
- Check the licence of your music generator allows use in a game you share. For family/class use this is
  usually fine, but publishing publicly can need a paid plan.
