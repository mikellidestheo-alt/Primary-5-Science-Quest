import Phaser from 'phaser';
import { queue } from '../systems/preload';

export class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  preload() {
    queue(this, ['scr_title']);
  }
  create() {
    const go = () => this.scene.start('Title');
    if (document.fonts?.load) Promise.all([document.fonts.load('40px "Luckiest Guy"'), document.fonts.load('600 20px Fredoka')]).then(go, go); else go();
  }
}
