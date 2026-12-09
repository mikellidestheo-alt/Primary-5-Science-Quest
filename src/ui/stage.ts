import { W, H } from '../config';

export const uiRoot = document.getElementById('ui') as HTMLElement;

/** Keep the 1280x720 DOM overlay glued exactly on top of the (letterboxed) Phaser canvas. */
export function layoutUI(canvas: HTMLCanvasElement) {
  const r = canvas.getBoundingClientRect();
  if (!r.width) return;
  const k = r.width / W;
  uiRoot.style.left = r.left + 'px';
  uiRoot.style.top = r.top + 'px';
  uiRoot.style.transform = `scale(${k})`;
  uiRoot.dataset.scale = String(k);
  uiRoot.dataset.h = String(H);
}

/** convert client (screen) coords to stage (1280x720) coords */
export function toStage(clientX: number, clientY: number): { x: number; y: number } {
  const r = uiRoot.getBoundingClientRect();
  const k = r.width / W || 1;
  return { x: (clientX - r.left) / k, y: (clientY - r.top) / k };
}

export function layer(name: string): HTMLElement {
  let el = uiRoot.querySelector<HTMLElement>(`.layer.${name}`);
  if (!el) {
    el = document.createElement('div');
    el.className = `layer ${name}`;
    uiRoot.appendChild(el);
  }
  return el;
}

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}
