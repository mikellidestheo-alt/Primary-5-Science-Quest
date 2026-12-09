import Phaser from 'phaser';
import '@fontsource/luckiest-guy/400.css';
import '@fontsource/fredoka/400.css';
import '@fontsource/fredoka/600.css';
import './style.css';
import { W, H } from './config';
import { loadManifest } from './assets';
import { layoutUI } from './ui/stage';
import { sound } from './systems/audio';
import { fullscreen } from './systems/fullscreen';
import { Boot } from './scenes/Boot';
import { Title } from './scenes/Title';
import { MapScene } from './scenes/Map';
import { Room } from './scenes/Room';
import { Ending } from './scenes/Ending';
import { save } from './systems/save';
import { TASKS, TASK_BY_ID } from './data/tasks';
import { runTask } from './ui/panel';
import { QUIZBANK } from './data/quizbank';
import { uiState } from './ui/state';

async function start() {
  await loadManifest();
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: 'game', width: W, height: H, backgroundColor: '#2a1745',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    audio: { noAudio: true }, input: { activePointers: 2, windowEvents: false },
    render: { antialias: true, roundPixels: false },
    scene: [Boot, Title, MapScene, Room, Ending]
  });
  const relayout = () => layoutUI(game.canvas);
  game.events.on('ready', relayout);
  game.scale.on('resize', relayout);
  window.addEventListener('resize', () => setTimeout(relayout, 50));
  window.addEventListener('orientationchange', () => setTimeout(relayout, 300));
  setTimeout(relayout, 0); setTimeout(relayout, 300);
  fullscreen.autoOnFirstTap();
  fullscreen.onChange(() => { [50, 250, 600].forEach(t => setTimeout(() => { game.scale.refresh(); relayout(); }, t)); document.querySelectorAll('[data-a=fs]').forEach(b => { b.textContent = fullscreen.isOn ? '🡼' : '⛶'; }); });
  const unlock = () => { sound.unlock(); window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
  window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
  // test / debug hooks (used by tests/e2e.mjs)
  (window as any).__game = game;
  (window as any).__eliaDebug = { uiState, QUIZ: QUIZBANK, save, TASKS, runTask: (id: string, o?: any) => runTask(TASK_BY_ID[id], o), goto: (k: string, d?: any) => { game.scene.getScenes(true).forEach(sc => sc.scene.stop()); setTimeout(() => game.scene.start(k, d), 80); }, scenes: () => game.scene.getScenes(true).map(s => s.scene.key) };
}
void start();
