import { layer, h } from './stage';
import { sound } from '../systems/audio';
import { uiState } from './state';

/** Generic paper modal with a close button; returns {body, close} */
export function openModal(title: string, cls = ''): { body: HTMLElement; close: () => void; el: HTMLElement } {
  const root = layer('panel'); uiState.block();
  const scrim = h('div', 'scrim');
  const m = h('div', `modal paper ${cls}`);
  m.innerHTML = `<div class="row"><h2 style="flex:1;margin:0">${title}</h2><button class="btn round red small" data-a="x">✕</button></div><div class="scroll"></div>`;
  root.append(scrim, m);
  const close = () => { scrim.remove(); m.remove(); uiState.unblock(); };
  m.querySelector('[data-a=x]')!.addEventListener('click', () => { sound.click(); close(); });
  return { body: m.querySelector('.scroll') as HTMLElement, close, el: m };
}
