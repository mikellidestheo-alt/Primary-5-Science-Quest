// Fails if any art id used by the game is missing from public/assets/assets.json, or any referenced file is absent.
import fs from 'fs'; import path from 'path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const assets = JSON.parse(fs.readFileSync(path.join(root, 'public/assets/assets.json'), 'utf8'));
let bad = 0;
for (const [id, a] of Object.entries(assets)) if (!fs.existsSync(path.join(root, 'public', a.file))) { bad++; console.error('✗ missing file for', id, a.file); }
// ids referenced in source ('prop_xx', 'npc_xx', 'bg_xx' ... string literals)
const used = new Set();
const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.ts$/.test(e.name) && !/test/.test(e.name)) { for (const m of fs.readFileSync(p, 'utf8').matchAll(/['"`]((?:prop|npc|bg|scr|elia|prof|machine|crystal|emblem|topic|act|w|fx)_[a-z0-9_]+)['"`]/g)) used.add(m[1]); } });
walk(path.join(root, 'src'));
for (const id of used) if (!assets[id] && !/_$/.test(id) && !['elia_p_', 'prof_p_'].includes(id)) { if (/^(elia|prof)_(p_)?$/.test(id)) continue; bad++; console.error('✗ referenced but not in assets.json:', id); }
const music = ['title', 'lab', 'map', 'egypt', 'ice', 'pirate', 'castle', 'finale'].map(t => `music_${t}.mp3`).concat(['stinger_task_win.mp3', 'stinger_chapter_clear.mp3', 'stinger_game_complete.mp3']);
for (const f of music) if (!fs.existsSync(path.join(root, 'public/assets/audio/music', f))) console.warn('! optional audio missing (synth fallback used):', f);
console.log(`${Object.keys(assets).length} assets, ${used.size} ids referenced in source`);
process.exit(bad ? 1 : 0);
