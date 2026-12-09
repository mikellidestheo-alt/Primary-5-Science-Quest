import Phaser from 'phaser';
import { layer, h } from '../ui/stage';
import { url } from '../assets';
import { sound } from '../systems/audio';
import { save } from '../systems/save';
import { hud } from '../ui/hud';
import { dialogue } from '../ui/dialogue';
import { openNotebook } from '../ui/notebook';
import { CHAPTERS, CHAPTER_ORDER } from '../data/chapters';
import { TASK_BY_ID } from '../data/tasks';
import { W, H } from '../config';

const EMBLEM: Record<string, string> = { egypt: 'emblem_1', ice: 'emblem_2', pirate: 'emblem_3', castle: 'emblem_4' };

export class MapScene extends Phaser.Scene {
  private ui?: HTMLElement;
  constructor() { super('Map'); }
  create() {
    this.add.image(W / 2, H / 2, 'scr_timeline_map').setDisplaySize(W, H);
    this.cameras.main.fadeIn(400);
    sound.music('map');
    hud.show({ onNotebook: () => openNotebook(), onTitle: () => this.go('Title') });
    const root = layer('map'); this.ui = h('div', ''); this.ui.style.cssText = 'position:absolute;inset:0';
    CHAPTER_ORDER.forEach(id => {
      const c = CHAPTERS[id]; const done = save.data.chaptersDone.includes(id);
      const tasksDone = c.tasks.filter(t => save.isDone(t)).length;
      const stars = c.tasks.reduce((s, t) => s + save.task(t).stars, 0);
      const btn = h('button', `map-btn ${done ? 'done' : ''}`);
      btn.style.left = c.portal.x + 'px'; btn.style.top = c.portal.y + 'px'; btn.dataset.ch = id;
      btn.innerHTML = `<span class="ring"></span><span class="map-badge">${done ? '✔ ' : ''}${tasksDone}/${c.tasks.length} · ⭐${stars}</span>`;
      btn.onclick = () => { sound.unlock(); sound.whoosh(); this.go('Room', { chapter: id, room: 0, intro: true }); };
      const label = h('div', 'map-label', `${c.name}<br><span style="font-size:24px">${c.subtitle}</span>`);
      label.style.left = c.portal.x + 'px'; label.style.top = c.portal.y + 150 + 'px';
      this.ui!.append(btn, label);
      void EMBLEM;
    });
    const all = save.data.crystals.length >= 4;
    const foot = h('div', 'title-buttons'); foot.style.bottom = '22px';
    foot.innerHTML = `<button class="btn orange ${all ? 'big' : ''}" data-a="lab" style="${all ? '' : 'display:none'}">🔧 Back to the Lab! ▶</button><button class="btn" data-a="title">⌂ Title</button>`;
    foot.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b) return; sound.unlock(); sound.click();
      if (b.dataset.a === 'lab') this.go('Room', { chapter: 'finale', room: 0, intro: true });
      else this.go('Title');
    });
    this.ui.appendChild(foot); root.appendChild(this.ui);
    this.events.once('shutdown', () => { this.ui?.remove(); });
    if (!save.data.introSeen) save.set('introSeen', true);
    if (!(this.registry.get('mapHint'))) {
      this.registry.set('mapHint', true);
      dialogue.say(all
        ? [{ who: 'prof', text: 'All four crystals! Back to the lab, Elia. The machine needs a final Test Check!', mood: 'proud' }]
        : [{ who: 'prof', text: 'Four glowing portals, four stray crystals! Tap a time portal and let’s go!', mood: 'manic' }]);
    }
    void TASK_BY_ID; void url;
  }
  private go(scene: string, data?: any) {
    this.cameras.main.fadeOut(300);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(scene, data));
  }
}
