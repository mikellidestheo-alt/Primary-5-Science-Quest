import Phaser from 'phaser';
import { layer, h } from '../ui/stage';
import { url } from '../assets';
import { sound } from '../systems/audio';
import { save } from '../systems/save';
import { hud } from '../ui/hud';
import { dialogue } from '../ui/dialogue';
import { TASKS } from '../data/tasks';
import { W, H } from '../config';
import { queue } from '../systems/preload';

export class Ending extends Phaser.Scene {
  private ui?: HTMLElement;
  constructor() { super('Ending'); }
  preload() { queue(this, ['scr_ending']); }
  create() {
    hud.hide();
    this.add.image(W / 2, H / 2, 'scr_ending').setDisplaySize(W, H);
    this.cameras.main.fadeIn(600);
    sound.music(null);
    const stars = TASKS.reduce((s, t) => s + save.task(t.id).stars, 0);
    this.ui = h('div', 'title-wrap');
    this.ui.innerHTML = `<div class="title-logo" style="font-size:80px">The End… for now!</div>
      <div class="hud-chip" style="margin-top:14px;font-size:30px"><img src="${url('w_star_full')}" style="height:34px;vertical-align:middle"> ${stars} / ${TASKS.length * 3} stars</div>
      <div class="title-buttons"><button class="btn orange" data-a="again">⟲ Back to the map</button><button class="btn purple" data-a="book">📓 Notebook</button><button class="btn" data-a="title">⌂ Title</button></div>`;
    layer('title').appendChild(this.ui);
    this.ui.addEventListener('click', async e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b) return; sound.unlock(); sound.click();
      if (b.dataset.a === 'book') (await import('../ui/notebook')).openNotebook();
      else this.scene.start(b.dataset.a === 'again' ? 'Map' : 'Title');
    });
    this.events.once('shutdown', () => this.ui?.remove());
    void dialogue.say([
      { who: 'elia', text: 'We did it, Professor! The machine is fixed and we’re home just in time.', mood: 'proud' },
      { who: 'prof', text: 'Thanks to you, Elia, the finest scientist in any century! Now… who’s ready for the test?', mood: 'happy' },
      { who: 'elia', text: 'Me! Light, states of matter and shadows. Bring it on!', mood: 'determined' }
    ]);
  }
}
