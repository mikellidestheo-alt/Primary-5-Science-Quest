import Phaser from 'phaser';
import { ASSETS, RIGS, RigInfo } from '../assets';
import { sound } from '../systems/audio';

export type CharId = 'elia' | 'prof';
const WALK = [1, 2, 3, 4];

/** Pose-swap character: feet-anchored sprite, walk cycle, talk flap, emote poses, squash & stretch. */
export class Character {
  readonly sprite: Phaser.GameObjects.Image;
  readonly shadow: Phaser.GameObjects.Ellipse;
  facing: 1 | -1 = 1;
  private pose = 'idle';
  private baseH: number;
  private floor: [number, number];
  private walking: Phaser.Tweens.Tween | null = null;
  private frameTimer?: Phaser.Time.TimerEvent;
  private talkTimer?: Phaser.Time.TimerEvent;
  private idleTween?: Phaser.Tweens.Tween;
  private emoteTimer?: Phaser.Time.TimerEvent;
  private busy = false;
  private walkIdx = 0;
  /** cut-out walk rig (body + two swinging legs); falls back to swapping walk frames when absent */
  private rig?: { c: Phaser.GameObjects.Container; legb: Phaser.GameObjects.Image; legf: Phaser.GameObjects.Image; info: RigInfo; phase: number };

  constructor(private scene: Phaser.Scene, readonly id: CharId, x: number, y: number, floor: [number, number], baseH = 270) {
    this.baseH = baseH; this.floor = floor;
    this.shadow = scene.add.ellipse(x, y, 120, 26, 0x000000, 0.28);
    this.sprite = scene.add.image(x, y, `${id}_idle`);
    this.applyPose('idle'); this.place(x, y); this.startIdle();
    this.buildRig();
  }

  private buildRig() {
    const info = RIGS[this.id];
    if (!info || !['body', 'legb', 'legf'].every(n => this.scene.textures.exists(`${this.id}_rig_${n}`))) return;
    const mk = (n: 'body' | 'legb' | 'legf') => {
      const p = info.pieces[n]; const img = this.scene.add.image(0, 0, `${this.id}_rig_${n}`);
      if (p.px === undefined || p.py === undefined) img.setOrigin(0, 0).setPosition(p.x - info.footX, p.y - info.footY);
      else img.setOrigin((p.px - p.x) / img.width, (p.py - p.y) / img.height).setPosition(p.px - info.footX, p.py - info.footY);  // pivot = hip
      return img;
    };
    const legb = mk('legb'), legf = mk('legf'), body = mk('body');
    const c = this.scene.add.container(this.x, this.y, [legb, legf, body]).setVisible(false);
    this.rig = { c, legb, legf, info, phase: 0 };
  }

  /** pose the rig: the legs swing in opposite directions and swap over each step; the body rises as they pass,
   *  using the lift table so the lowest foot stays on the floor */
  private placeRig(x: number, y: number) {
    const r = this.rig!; const s = this.scaleFor('walk', y); const k = (1 - Math.cos(r.phase)) / 2;
    r.legb.setAngle(-r.info.spread * k); r.legf.setAngle(r.info.spread * k);
    const L = r.info.lift; const i = ((Math.round((r.phase / (2 * Math.PI)) * L.length) % L.length) + L.length) % L.length;
    r.c.setPosition(x, y + L[i] * s).setScale(this.facing * s, s).setDepth(y);
  }
  private showRig(on: boolean) {
    if (!this.rig) return;
    this.rig.c.setVisible(on); this.sprite.setVisible(!on);
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }
  get isBusy() { return this.busy; }

  private depthScale(y: number) {
    const [a, b] = this.floor; const t = Phaser.Math.Clamp((y - a) / Math.max(1, b - a), 0, 1);
    return 0.78 + 0.3 * t;
  }
  private scaleFor(pose: string, y: number) {
    const idle = ASSETS[`${this.id}_idle`]; const k = this.baseH / idle.h;
    return k * this.depthScale(y);
  }
  private applyPose(pose: string) {
    const key = `${this.id}_${pose}`; const a = ASSETS[key] ?? ASSETS[`${this.id}_idle`];
    this.pose = pose; this.sprite.setTexture(ASSETS[key] ? key : `${this.id}_idle`);
    this.sprite.setOrigin(this.facing === 1 ? a.ox : 1 - a.ox, a.oy);
    this.sprite.setFlipX(this.facing === -1);
  }
  private place(x: number, y: number) {
    this.sprite.setPosition(x, y); this.shadow.setPosition(x, y - 2);
    const s = this.scaleFor(this.pose, y); this.sprite.setScale(s); this.shadow.setScale(this.depthScale(y));
    this.sprite.setDepth(y); this.shadow.setDepth(y - 1);
  }
  setPose(pose: string) { this.applyPose(pose); this.place(this.x, this.y); }
  face(dir: 1 | -1) { if (this.facing !== dir) { this.facing = dir; this.applyPose(this.pose); } }
  faceTowards(x: number) { this.face(x >= this.x ? 1 : -1); }
  teleport(x: number, y: number) { this.stopWalk(); this.place(x, y); }
  setVisible(v: boolean) { this.sprite.setVisible(v); this.shadow.setVisible(v); }

  private startIdle() {
    this.idleTween?.stop(); this.sprite.setAngle(0);
    this.idleTween = this.scene.tweens.add({ targets: this.sprite, angle: { from: -0.8, to: 0.8 }, duration: 1300 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  private stopWalk() {
    this.walking?.stop(); this.walking = null; this.frameTimer?.remove(); this.frameTimer = undefined;
    this.scene.tweens.killTweensOf(this.sprite); this.showRig(false);
  }

  /** walk to a stage position, resolves on arrival (or when interrupted) */
  walkTo(x: number, y: number, speed = 330): Promise<void> {
    this.stopWalk(); this.cancelEmote();
    y = Phaser.Math.Clamp(y, this.floor[0], this.floor[1]);
    const dist = Math.hypot(x - this.x, y - this.y);
    if (dist < 6) { this.setPose('idle'); this.startIdle(); return Promise.resolve(); }
    this.idleTween?.stop(); this.busy = true;
    if (Math.abs(x - this.x) > 4) this.face(x > this.x ? 1 : -1);
    const start = { x: this.x, y: this.y };
    return new Promise(res => {
      this.walkIdx = 0; this.applyPose('walk_1');
      const rig = this.rig;
      if (rig) { rig.phase = 0; this.showRig(true); this.placeRig(start.x, start.y); }
      else this.frameTimer = this.scene.time.addEvent({ delay: 120, loop: true, callback: () => {
        this.walkIdx = (this.walkIdx + 1) % 4; this.applyPose('walk_' + WALK[this.walkIdx]);
        if (this.walkIdx % 2 === 0) sound.step();
      } });
      const t = { v: 0 }; let lx = start.x, ly = start.y;
      this.walking = this.scene.tweens.add({
        targets: t, v: 1, duration: (dist / speed) * 1000, ease: 'Sine.inOut',
        onUpdate: () => {
          const px = start.x + (x - start.x) * t.v; const py = start.y + (y - start.y) * t.v;
          if (rig) {
            // one step (half a leg cycle) per stride length travelled, so the planted foot doesn't skate
            const before = Math.floor(rig.phase / Math.PI);
            rig.phase += (Math.hypot(px - lx, py - ly) / (rig.info.stride * this.scaleFor('walk', py))) * Math.PI; lx = px; ly = py;
            if (Math.floor(rig.phase / Math.PI) !== before) sound.step();
            this.place(px, py); this.placeRig(px, py);
            return;
          }
          const bob = Math.abs(Math.sin(t.v * dist / 38)) * 7;
          this.place(px, py); this.sprite.y = py - bob;
        },
        onComplete: () => { this.stopWalk(); this.place(x, y); this.setPose('idle'); this.busy = false; this.startIdle(); res(); },
        onStop: () => { this.busy = false; res(); }
      });
    });
  }

  /** hold an emote pose for a moment, with a little squash/stretch pop */
  emote(pose: string, ms = 1100): Promise<void> {
    this.cancelEmote(); this.setPose(pose);
    const s = this.sprite.scaleX; const sy = this.sprite.scaleY;
    this.scene.tweens.add({ targets: this.sprite, scaleX: s * 1.12, scaleY: sy * 0.9, duration: 90, yoyo: true, onComplete: () => this.sprite.setScale(s, sy) });
    if (pose === 'cheer') this.scene.tweens.add({ targets: this.sprite, y: this.y - 34, duration: 220, yoyo: true, ease: 'Quad.out', repeat: 1 });
    return new Promise(res => {
      this.emoteTimer = this.scene.time.delayedCall(ms, () => { if (!this.talkTimer) this.setPose('idle'); res(); });
    });
  }
  private cancelEmote() { this.emoteTimer?.remove(); this.emoteTimer = undefined; }

  talkStart(emotion?: string) {
    this.talkEnd(); this.cancelEmote(); this.stopWalk(); this.busy = false;
    let open = false;
    this.talkTimer = this.scene.time.addEvent({ delay: 170, loop: true, callback: () => {
      open = !open; this.setPose(open ? 'talk_open' : (emotion && emotion !== 'idle' ? emotion : 'idle'));
      this.scene.tweens.add({ targets: this.sprite, scaleY: this.sprite.scaleY * (open ? 1.03 : 1), duration: 80, yoyo: true });
    } });
  }
  talkEnd() {
    const wasTalking = !!this.talkTimer;
    this.talkTimer?.remove(); this.talkTimer = undefined;
    // talkStart() stops any walk (and its tweens), so bring the idle sway back afterwards
    if (!this.busy) { this.setPose('idle'); if (wasTalking) this.startIdle(); }
  }

  destroy() { this.stopWalk(); this.talkEnd(); this.idleTween?.stop(); this.sprite.destroy(); this.shadow.destroy(); this.rig?.c.destroy(); }
}
