import Phaser from 'phaser';
import { ASSETS, url, has } from '../assets';
import { W, H } from '../config';
import { layer, h } from '../ui/stage';
import { queue, roomTextures, warm } from '../systems/preload';
import { uiState, wait } from '../ui/state';
import { dialogue, Line } from '../ui/dialogue';
import { hud, toast, banner, CRYSTALS } from '../ui/hud';
import { runTask } from '../ui/panel';
import { openNotebook } from '../ui/notebook';
import { sound } from '../systems/audio';
import { save } from '../systems/save';
import { Character } from '../rig/Character';
import { CHAPTERS, LAB_ROOM, FINALE_ROOM } from '../data/chapters';
import { TASK_BY_ID } from '../data/tasks';
import { QUIZBANK } from '../data/quizbank';
import { weightedPick } from '../puzzles/logic';
import type { PropDef, RoomDef, TaskDef, Verb } from '../data/types';

interface RoomData { chapter: string; room: number; intro?: boolean }
const VERB_ASSET: Record<Verb, string> = { look: 'act_look', use: 'act_use', talk: 'act_talk', grab: 'act_grab' };
const GENERIC_LOOK = ['Hmm, interesting!', 'I can’t see anything unusual about that.', 'That looks sciency!'];

export class Room extends Phaser.Scene {
  data0!: RoomData;
  room!: RoomDef;
  elia!: Character;
  prof!: Character;
  private sprites = new Map<string, Phaser.GameObjects.Image>();
  private marks = new Map<string, Phaser.GameObjects.Container>();
  private npcTimers: Phaser.Time.TimerEvent[] = [];
  private busyAction = false;

  constructor() { super('Room'); }
  init(d: RoomData) { this.data0 = d; this.sprites.clear(); this.marks.clear(); this.busyAction = false; }

  private get chapter() { return this.data0.chapter === 'lab' ? null : this.data0.chapter === 'finale' ? null : CHAPTERS[this.data0.chapter]; }

  preload() {
    const c = this.data0.chapter;
    this.room = c === 'lab' ? LAB_ROOM : c === 'finale' ? FINALE_ROOM : CHAPTERS[c].rooms[this.data0.room];
    queue(this, roomTextures(this.room));
  }

  create() {
    const c = this.data0.chapter;
    const art: Record<string, string> = { egypt: 'eg', ice: 'ice', pirate: 'pi', castle: 'ca' };
    warm(new RegExp(`^((elia|prof)_p_|act_|w_|prop_${art[c] ?? 'lab'}_)`));
    this.add.image(W / 2, H / 2, this.room.bg).setDisplaySize(W, H).setDepth(-10);
    this.cameras.main.fadeIn(350);
    sound.music(this.room.music as any);
    for (const p of this.room.props) this.makeProp(p);
    const fl = this.room.floor as [number, number];
    this.elia = new Character(this, 'elia', this.room.start.elia[0], this.room.start.elia[1], fl);
    this.prof = new Character(this, 'prof', this.room.start.prof[0], this.room.start.prof[1], fl, 285);
    this.prof.faceTowards(this.elia.x);
    this.refreshMarks();
    this.showHud();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: unknown[]) => this.onFloorTap(p, over));
    this.events.once('shutdown', () => { this.closeWheel(); hud.hide(); this.npcTimers.forEach(t => t.remove()); });
    if (this.data0.intro && this.room === (c === 'lab' || c === 'finale' ? this.room : CHAPTERS[c].rooms[0])) this.time.delayedCall(450, () => this.runIntro());
    (window as any).__room = this;
  }

  private showHud() {
    const labDone = save.isDone('lab_sources');
    hud.show({
      onNotebook: () => { if (!uiState.blocked) openNotebook(); },
      onMap: labDone ? () => { if (!uiState.blocked) this.go('Map'); } : undefined,
      crystals: true
    });
  }

  // ------------------------------------------------------------------ props
  private isNpc(p: PropDef) { return p.asset.startsWith('npc_'); }
  private makeProp(p: PropDef) {
    if (p.arrow) { this.makeArrow(p); return; }
    const a = ASSETS[p.asset]; if (!a) return;
    const img = this.add.image(p.x, p.y, p.asset).setOrigin(a.ox ?? 0.5, a.oy ?? 1);
    img.setScale(p.h / a.h); img.setDepth(p.y); if (p.flip) img.setFlipX(true);
    this.sprites.set(p.id, img);
    if (p.float) this.tweens.add({ targets: img, y: p.y - 14, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    if (this.isNpc(p) || p.id === 'machine') {
      this.tweens.add({ targets: img, scaleY: img.scaleY * 1.015, scaleX: img.scaleX * 0.99, duration: 1200 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    if (p.deco) return;
    // generous hit area
    const pad = 24; const w = img.displayWidth / img.scaleX; const hh = img.displayHeight / img.scaleY;
    img.setInteractive(new Phaser.Geom.Rectangle(-pad / img.scaleX, -pad / img.scaleY, w + 2 * pad / img.scaleX, hh + 2 * pad / img.scaleY), Phaser.Geom.Rectangle.Contains);
    img.input!.cursor = 'pointer';
    img.on('pointerdown', (ptr: Phaser.Input.Pointer, _lx: number, _ly: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation(); this.onPropTap(p, ptr);
    });
    img.on('pointerover', () => this.showTip(p));
    img.on('pointerout', () => this.hideTip());
  }

  private makeArrow(p: PropDef) {
    const g = this.add.graphics().setDepth(1000);
    const dir = p.arrow === 'right' ? 1 : -1;
    const pts = [new Phaser.Math.Vector2(-30, -26), new Phaser.Math.Vector2(6, -26), new Phaser.Math.Vector2(6, -46), new Phaser.Math.Vector2(46, 0), new Phaser.Math.Vector2(6, 46), new Phaser.Math.Vector2(6, 26), new Phaser.Math.Vector2(-30, 26)];
    g.fillStyle(0xffd23f, 1).lineStyle(6, 0x4a2c1a, 1);
    g.beginPath(); g.moveTo(pts[0].x, pts[0].y); pts.slice(1).forEach(q => g.lineTo(q.x, q.y)); g.closePath(); g.fillPath(); g.strokePath();
    g.setPosition(p.x, p.y).setScale(dir, 1);
    g.setInteractive(new Phaser.Geom.Rectangle(-50, -60, 100, 120), Phaser.Geom.Rectangle.Contains);
    g.on('pointerdown', (_p: any, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => { ev.stopPropagation(); if (!uiState.blocked && !this.busyAction) void this.useProp(p); });
    this.tweens.add({ targets: g, x: p.x + dir * 12, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.sprites.set(p.id, g as any);
  }

  private tipEl?: HTMLElement;
  private showTip(p: PropDef) {
    this.hideTip(); if (!p.label || uiState.blocked) return;
    const s = this.sprites.get(p.id)!;
    this.tipEl = h('div', 'label-tip', p.label);
    this.tipEl.style.left = p.x + 'px'; this.tipEl.style.top = Math.max(40, s.getBounds().top - 6) + 'px';
    layer('tips').appendChild(this.tipEl);
  }
  private hideTip() { this.tipEl?.remove(); this.tipEl = undefined; }

  /** sparkle over unfinished task props, tick over done ones */
  refreshMarks() {
    this.marks.forEach(m => m.destroy()); this.marks.clear();
    for (const p of this.room.props) {
      const tid = p.task ?? p.use?.task ?? p.talk?.task; if (!tid || p.arrow) continue;
      const s = this.sprites.get(p.id); if (!s) continue;
      const done = tid === 'finale_test' ? save.data.gameComplete : save.isDone(tid);
      const top = s.getBounds().top;
      const c = this.add.container(p.x, Math.max(30, top - 28)).setDepth(2000);
      if (done) { c.add(this.add.image(0, 0, 'w_tick').setDisplaySize(44, 44)); }
      else {
        const key = has('fx_sparkle_5') ? 'fx_sparkle_5' : 'fx_sparkle_1';
        const sp = this.add.image(0, 0, key).setScale(2.2); c.add(sp);
        this.tweens.add({ targets: sp, angle: 360, duration: 3600, repeat: -1 });
        this.tweens.add({ targets: c, y: c.y - 10, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        const glow = this.add.image(0, 0, 'fx_glow_a').setDisplaySize(90, 90).setTint(0xffe27a).setAlpha(0.55).setBlendMode(Phaser.BlendModes.ADD); c.addAt(glow, 0);
        this.tweens.add({ targets: glow, alpha: 0.15, duration: 800, yoyo: true, repeat: -1 });
      }
      this.marks.set(p.id, c);
    }
  }

  // ------------------------------------------------------------------ input
  private onFloorTap(ptr: Phaser.Input.Pointer, over: unknown[] = []) {
    if (over.length) return;            // a prop / arrow took this tap
    if ((ptr.event as Event | undefined)?.target && (ptr.event as Event).target !== this.game.canvas) return;   // tap landed on the DOM overlay
    if (uiState.blocked || this.busyAction) return;
    this.closeWheel();
    const [a, b] = this.room.floor;
    if (ptr.y < a - 60) return;
    sound.unlock();
    this.walkElia(Phaser.Math.Clamp(ptr.x, 50, W - 50), Phaser.Math.Clamp(ptr.y, a, b));
  }

  private async walkElia(x: number, y: number) {
    this.elia.walkTo(x, y).then(() => this.followProf());
    this.time.delayedCall(350, () => this.followProf());
  }
  private followProf() {
    const side = this.elia.facing === 1 ? -1 : 1;
    const tx = Phaser.Math.Clamp(this.elia.x + side * 130, 50, W - 50);
    const ty = Phaser.Math.Clamp(this.elia.y + 14, this.room.floor[0], this.room.floor[1]);
    if (Math.hypot(tx - this.prof.x, ty - this.prof.y) > 40) { this.prof.faceTowards(tx); void this.prof.walkTo(tx, ty, 300).then(() => this.prof.faceTowards(this.elia.x)); }
  }

  private onPropTap(p: PropDef, ptr: Phaser.Input.Pointer) {
    if (uiState.blocked || this.busyAction) return;
    sound.unlock(); this.hideTip(); sound.pop();
    this.openWheel(p);
    void ptr;
  }

  private verbsFor(p: PropDef): Verb[] {
    const v: Verb[] = ['look'];
    const tid = p.task;
    if (p.use || (tid && !this.isNpc(p))) v.push('use');
    if (p.talk || (tid && this.isNpc(p))) v.push('talk');
    if (p.grab) v.push('grab');
    return v;
  }

  private openWheel(p: PropDef) {
    this.closeWheel();
    const s = this.sprites.get(p.id)!; const b = s.getBounds();
    const cx = Phaser.Math.Clamp(p.x, 130, W - 130); const cy = Phaser.Math.Clamp(b.top + b.height * 0.35, 150, 460);
    const verbs = this.verbsFor(p);
    const root = layer('wheel');
    const scrim = h('div', ''); scrim.style.cssText = 'position:absolute;inset:0;pointer-events:auto';
    const wheel = h('div', 'wheel'); wheel.style.left = cx + 'px'; wheel.style.top = cy + 'px';
    const n = verbs.length; const R = 92;
    verbs.forEach((v, i) => {
      const ang = (-90 - (n - 1) * 25 + i * 50) * Math.PI / 180;
      const btn = h('button', 'verb', `<img src="${url(VERB_ASSET[v])}" alt=""><span>${v[0].toUpperCase() + v.slice(1)}</span>`);
      btn.style.left = Math.cos(ang) * R + 'px'; btn.style.top = Math.sin(ang) * R + 'px'; btn.style.animationDelay = i * 0.04 + 's';
      btn.onclick = e => { e.stopPropagation(); sound.click(); this.closeWheel(); void this.doVerb(p, v); };
      wheel.appendChild(btn);
    });
    scrim.addEventListener('pointerdown', e => { e.stopPropagation(); this.closeWheel(); });
    root.append(scrim, wheel);
    this.wheelParts = [scrim, wheel];
  }
  private wheelParts: HTMLElement[] = [];
  private closeWheel() { this.wheelParts.forEach(e => e.remove()); this.wheelParts = []; }

  // ------------------------------------------------------------------ actions
  private standPos(p: PropDef): [number, number] {
    const a = ASSETS[p.asset]; const halfW = a ? (a.w / a.h) * p.h / 2 : 60;
    const side = p.x < W / 2 ? 1 : -1;
    const x = Phaser.Math.Clamp(p.x + side * (halfW + 90), 70, W - 70);
    return [x, Phaser.Math.Clamp(p.y + 10, this.room.floor[0], this.room.floor[1])];
  }

  private async goTo(p: PropDef) {
    const [x, y] = this.standPos(p);
    this.busyAction = true;
    await this.elia.walkTo(x, y);
    this.elia.faceTowards(p.x);
    this.followProf();
  }

  async say(lines: Line[]) {
    await dialogue.say(lines, {
      start: who => { if (who === 'elia') this.elia.talkStart(); else if (who === 'prof') this.prof.talkStart(); },
      end: () => { this.elia.talkEnd(); this.prof.talkEnd(); }
    });
    this.elia.talkEnd(); this.prof.talkEnd();
  }

  private async doVerb(p: PropDef, v: Verb) {
    if (this.busyAction) return;
    try {
      await this.goTo(p);
      if (v === 'look') {
        await this.say(p.look ?? [{ who: 'elia', text: GENERIC_LOOK[Math.floor(Math.random() * GENERIC_LOOK.length)], mood: 'thinking' }]);
      } else if (v === 'grab') {
        await this.elia.emote('pickup', 700); await this.say(p.grab ?? [{ who: 'elia', text: 'I’d better leave that where it is.', mood: 'thinking' }]);
      } else await this.useProp(p, v);
    } finally { this.busyAction = false; }
  }

  private async useProp(p: PropDef, verb: Verb = 'use') {
    if (p.arrow || p.use?.goto !== undefined || p.use?.leave) {
      this.busyAction = true;
      if (p.arrow) { await this.elia.walkTo(p.x + (p.arrow === 'right' ? -80 : 80), Phaser.Math.Clamp(p.y + 110, this.room.floor[0], this.room.floor[1])); }
      sound.whoosh();
      if (p.use?.leave) this.go('Map'); else if (p.use?.goto !== undefined) this.go('Room', { chapter: this.data0.chapter, room: p.use.goto });
      return;
    }
    const talkSay = verb === 'talk' ? p.talk?.say : undefined; const useSay = verb === 'use' ? p.use?.say : undefined;
    const say = talkSay ?? useSay; if (say) await this.say(say);
    const tid = p.task ?? (verb === 'talk' ? p.talk?.task : p.use?.task) ?? p.use?.task ?? p.talk?.task;
    if (!tid) return;
    await this.elia.emote(this.isNpc(p) ? 'talk_open' : 'use', 500);
    await this.runTaskId(tid, p);
  }

  async runTaskId(tid: string, p?: PropDef) {
    let task: TaskDef | undefined = TASK_BY_ID[tid];
    let noHints = false;
    if (tid === 'finale_test') { task = this.buildFinaleTask(); noHints = true; }
    if (!task) return;
    const was = save.isDone(tid);
    if (task.intro && !was) await this.say(task.intro);
    const r = await runTask(task, { noHints });
    this.refreshMarks();
    if (!r.solved) return;
    // keep the HUD (map / notebook) and the room quiet until the celebration, crystal and scene change are over
    uiState.block();
    try {
      await this.celebrate(p);
      if (task.outro && !was) await this.say(task.outro);
      if (tid === 'lab_sources') { if (!was || !save.data.introSeen) await this.afterLab(); }
      else if (tid === 'finale_test') await this.afterFinale();
      else await this.checkChapterDone();
    } finally { uiState.unblock(); }
  }

  private buildFinaleTask(): TaskDef {
    const refs = [...new Set(QUIZBANK.map(q => q.ref))];
    const qs = weightedPick(QUIZBANK, ref => { const m = save.mastery(ref); return m === null ? 1 : 1.2 - m + 0.1; }, 10);
    return {
      id: 'finale_test', chapter: 'finale', title: 'Final Test Check', refs,
      prompt: 'Ten questions to calibrate the Chrono-Wobbler! The Professor has picked extra ones about the things you found tricky. No hints this time.',
      puzzle: { type: 'quiz', mode: 'test', questions: qs, heading: 'Test Check' }, hints: [],
      fact: { title: 'Test Check complete', text: 'You revised all three units: Light, States of Matter and Shadows. Well done!' }
    };
  }

  private async celebrate(p?: PropDef) {
    sound.sparkle();
    const x = p ? p.x : this.elia.x; const y = p ? p.y - 120 : this.elia.y - 150;
    for (let i = 0; i < 14; i++) {
      const key = has(`fx_sparkle_${1 + (i % 12)}`) ? `fx_sparkle_${1 + (i % 12)}` : 'fx_sparkle_1';
      const s = this.add.image(x, y, key).setDepth(3000).setScale(Phaser.Math.FloatBetween(1.5, 3));
      this.tweens.add({ targets: s, x: x + Phaser.Math.Between(-160, 160), y: y + Phaser.Math.Between(-130, 90), alpha: 0, angle: Phaser.Math.Between(-180, 180), duration: 900, ease: 'Cubic.out', onComplete: () => s.destroy() });
    }
    void this.elia.emote('cheer', 900); void this.prof.emote('cheer', 900);
    await wait(900);
  }

  private async checkChapterDone() {
    const ch = this.chapter; if (!ch) return;
    if (!ch.tasks.every(t => save.isDone(t))) {
      const left = ch.tasks.filter(t => !save.isDone(t)).length;
      toast(`${left} fix-it task${left > 1 ? 's' : ''} left in ${ch.name}`); return;
    }
    if (save.data.chaptersDone.includes(ch.id)) return;
    await this.say(ch.outro);
    await this.awardCrystal(ch.id);
    // chapters can be played in any order, so count what has actually been found
    const n = save.data.crystals.length;
    const line = n >= 4 ? 'All four crystals! Let’s get back to the lab, Professor!' : n === 3 ? 'Three down, just one to go!' : n === 2 ? 'That’s two! Two more to find!' : 'One down, three to go!';
    await this.say([{ who: 'elia', text: line, mood: 'proud' }]);
    this.go('Map');
  }

  private async awardCrystal(id: string) {
    const asset = CRYSTALS.find(c => c.chapter === id)!.asset;
    sound.crystal(); sound.stinger('chapter_clear');
    const img = this.add.image(W / 2, H / 2, asset).setDepth(5000).setScale(0);
    const k = 260 / ASSETS[asset].h;
    this.tweens.add({ targets: img, scale: k, duration: 500, ease: 'Back.out' });
    void banner('Crystal found!');
    await wait(2200);
    this.tweens.add({ targets: img, x: 70 + CRYSTALS.findIndex(c => c.chapter === id) * 52, y: 40, scale: k * 0.18, duration: 600, ease: 'Cubic.in' });
    await wait(650); img.destroy();
    save.addCrystal(id); save.chapterDone(id); hud.refreshCrystals();
  }

  private async afterLab() {
    this.sprites.get('machine')?.setTexture('machine_glow');
    await this.say([
      { who: 'prof', text: 'Splendid! She’s purring. Now hold on tight…', mood: 'manic' },
      { who: 'machine', text: 'WOBBLE-WOBBLE-HICCUP!' },
      { who: 'prof', text: 'Oh no. The four power crystals have shot off through time! We must find them all!', mood: 'panicked' },
      { who: 'elia', text: 'Then let’s go and get them back. Time to do some science!', mood: 'determined' }
    ]);
    save.set('introSeen', true); sound.whoosh();
    this.go('Map');
  }

  private async afterFinale() {
    save.set('gameComplete', true);
    this.sprites.get('machine')?.setTexture('machine_glow');
    sound.stinger('game_complete');
    this.go('Ending');
  }

  private async runIntro() {
    const c = this.data0.chapter;
    if (c === 'lab') {
      await this.say([
        { who: 'prof', text: 'Elia! Just in time! Behold my greatest invention: the Chrono-Wobbler 3000!', mood: 'manic' },
        { who: 'elia', text: 'It’s a… telephone box with a washing machine stuck on it?', mood: 'cheeky' },
        { who: 'prof', text: 'It’s a time machine! But it only runs on light from a real light SOURCE. Tap the machine and help me feed it!', mood: 'happy' }
      ]);
    } else if (c === 'finale') {
      await this.say([
        { who: 'prof', text: 'The crystals are back, but she’s smoking and the dials are all wonky!', mood: 'panicked' },
        { who: 'elia', text: 'What does she need, Professor?', mood: 'thinking' },
        { who: 'prof', text: 'A Test Check! Ten science questions to recalibrate her. Tap the machine when you’re ready. No hints this time. You’ve got this!', mood: 'proud' }
      ]);
    } else if (this.chapter) await this.say(this.chapter.intro);
  }

  go(scene: string, data?: any) {
    this.closeWheel(); this.hideTip();
    this.cameras.main.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(scene, data));
  }
}
