import Phaser from 'phaser';
import { layer, h } from '../ui/stage';
import { sound } from '../systems/audio';
import { save } from '../systems/save';
import { openParent } from '../ui/parent';
import { hud, toast } from '../ui/hud';
import { fullscreen } from '../systems/fullscreen';
import { W, H } from '../config';

export class Title extends Phaser.Scene {
  private ui?: HTMLElement;
  constructor() { super('Title'); }
  create() {
    hud.hide();
    const bg = this.add.image(W / 2, H / 2, 'scr_title').setDisplaySize(W, H);
    this.tweens.add({ targets: bg, scale: bg.scale * 1.03, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.cameras.main.fadeIn(400);
    sound.music('title');
    const started = Object.keys(save.data.tasks).length > 0 || save.data.introSeen;
    const root = layer('title');
    this.ui = h('div', 'title-wrap');
    this.ui.innerHTML = `
      <div class="title-logo"><small>Elia &amp; the</small>Time-Wobble</div>
      <div class="title-buttons">
        <button class="btn orange big" data-a="play">${started ? '▶ Continue' : '▶ Play'}</button>
        ${started ? '<button class="btn teal" data-a="new">New game</button>' : ''}
        <button class="btn purple" data-a="book">📓 Notebook</button>
        <button class="btn" data-a="parent">👪 Parent</button>
      </div>
      ${fullscreen.standalone ? '' : `<button class="btn round" data-a="fs" title="Full screen" style="position:absolute;left:16px;top:14px">${fullscreen.isOn ? '🡼' : '⛶'}</button>`}
      <div style="position:absolute;right:16px;top:12px;font:500 18px var(--body-font);color:#fff;text-shadow:0 2px 0 #000">Primary 5 Science: Light · States of Matter · Shadows</div>
      <a href="https://historygamesroom.com/games/elia-and-the-time-wobble" style="pointer-events:auto;position:absolute;right:10px;bottom:8px;padding:10px;font:500 18px var(--body-font);color:#fff;text-shadow:0 2px 0 #000">About this game</a>`;
    root.appendChild(this.ui);
    this.ui.addEventListener('click', async e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b) return;
      sound.unlock(); sound.click();
      const a = b.dataset.a;
      if (a === 'play') this.play();
      else if (a === 'new') { if (confirm('Start again from the beginning? This erases saved progress.')) { save.reset(); this.play(); } }
      else if (a === 'fs') { const m = await fullscreen.toggle(); if (m) toast(m); }
      else if (a === 'book') (await import('../ui/notebook')).openNotebook();
      else if (a === 'parent') openParent(() => this.scene.restart());
    });
    this.events.once('shutdown', () => this.ui?.remove());
    if (new URLSearchParams(location.search).has('parent')) openParent();
  }
  private play() {
    this.cameras.main.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (!save.data.introSeen) this.scene.start('Room', { chapter: 'lab', room: 0, intro: true });
      else this.scene.start('Map');
    });
  }
}
