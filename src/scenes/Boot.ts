import Phaser from 'phaser';
import { ASSETS } from '../assets';
import { BASE } from '../config';
import { layer, h } from '../ui/stage';

export class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    const root = layer('loading');
    const box = h('div', '', `<div class="title-font" style="position:absolute;left:0;right:0;top:250px;text-align:center;font-size:64px;color:#ffd23f;-webkit-text-stroke:6px #4a2c1a;paint-order:stroke fill">Elia &amp; the Time-Wobble</div>
      <div class="bar" style="position:absolute;left:340px;right:340px;top:400px;width:600px"><i id="loadbar" style="width:0"></i></div>
      <div id="loadtxt" style="position:absolute;left:0;right:0;top:440px;text-align:center;font:600 24px var(--body-font);color:#fff">Winding up the Chrono-Wobbler…</div>`);
    box.style.cssText = 'position:absolute;inset:0;background:linear-gradient(#2a1745,#5a2a8a);pointer-events:none';
    root.appendChild(box);
    this.load.on('progress', (p: number) => { (document.getElementById('loadbar') as HTMLElement).style.width = p * 100 + '%'; });
    this.load.on('complete', () => box.remove());
    for (const [id, a] of Object.entries(ASSETS)) this.load.image(id, BASE + a.file);
  }
  create() {
    const go = () => this.scene.start('Title');
    if (document.fonts?.load) Promise.all([document.fonts.load('40px "Luckiest Guy"'), document.fonts.load('600 20px Fredoka')]).then(go, go); else go();
  }
}
