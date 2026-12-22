import Phaser from 'phaser';
import { ASSETS, url } from '../assets';
import { BASE } from '../config';
import { layer, h } from '../ui/stage';
import type { RoomDef } from '../data/types';

// Pictures load when they are needed, not all at the start, so a whole class can open the game on one Wi-Fi.
// Phaser needs a texture BEFORE a scene draws it: every scene calls queue() in its preload().
// Pictures used as <img> in panels and dialogue load by themselves; warm() fetches them early in the background.

const ids = (re: RegExp) => Object.keys(ASSETS).filter(id => re.test(id));

/** every texture a room can draw: scenery, props, both heroes' poses, sparkles, tick and crystals */
export function roomTextures(room: RoomDef): string[] {
  const props = room.props.map(p => p.asset).filter(Boolean);
  return [...new Set([room.bg, ...props, ...ids(/^(elia|prof)_(?!p_)/), ...ids(/^(fx_sparkle_|crystal_)/), 'fx_glow_a', 'w_tick',
    ...(props.some(p => p.startsWith('machine_')) ? ids(/^machine_/) : [])])];
}

/** queue the textures that are not in memory yet, with a loading bar if there is anything to fetch */
export function queue(scene: Phaser.Scene, wanted: string[]): void {
  const todo = wanted.filter(id => ASSETS[id] && !scene.textures.exists(id));
  if (!todo.length) return;
  const box = h('div', '', `<div class="title-font" style="position:absolute;left:0;right:0;top:250px;text-align:center;font-size:64px;color:#ffd23f;-webkit-text-stroke:6px #4a2c1a;paint-order:stroke fill">Elia &amp; the Time-Wobble</div>
    <div class="bar" style="position:absolute;left:340px;right:340px;top:400px;width:600px"><i style="width:0"></i></div>
    <div style="position:absolute;left:0;right:0;top:440px;text-align:center;font:600 24px var(--body-font);color:#fff">Winding up the Chrono-Wobbler…</div>`);
  box.style.cssText = 'position:absolute;inset:0;background:linear-gradient(#2a1745,#5a2a8a);pointer-events:none';
  layer('loading').appendChild(box);
  const bar = box.querySelector<HTMLElement>('.bar i')!;
  const progress = (p: number) => { bar.style.width = p * 100 + '%'; };
  scene.load.on('progress', progress);
  scene.load.once('complete', () => { scene.load.off('progress', progress); box.remove(); });
  for (const id of todo) scene.load.image(id, BASE + ASSETS[id].file);
}

const warmed = new Set<string>();
/** fetch panel pictures and portraits quietly, a few at a time, so they are ready when a panel opens */
export function warm(re: RegExp): void {
  const list = ids(re).filter(id => !warmed.has(id)); list.forEach(id => warmed.add(id));
  const next = () => { const id = list.shift(); if (!id) return; const i = new Image(); i.onload = i.onerror = next; i.src = url(id); };
  for (let k = 0; k < 3; k++) next();
}
