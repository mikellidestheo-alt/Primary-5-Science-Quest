import { uiRoot, toStage } from '../ui/stage';

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e;
}

export const SVGNS = 'http://www.w3.org/2000/svg';
export function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element): SVGElementTagNameMap[K] {
  const e = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent?.appendChild(e); return e;
}

/** client coords -> SVG user coords (handles the scaled #ui overlay) */
export function svgPoint(svg: SVGSVGElement, e: { clientX: number; clientY: number }) {
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 };
  const p = pt.matrixTransform(m.inverse()); return { x: p.x, y: p.y };
}

export interface DragOpts {
  /** called on pointer-up; `dropped` true if it was a drag, false if a plain tap */
  onEnd: (dropped: boolean, clientX: number, clientY: number, target: Element | null) => void;
  onStart?: () => void;
}

/** make an element draggable with a ghost clone. Works with mouse + touch via pointer events. */
export function ghostDrag(node: HTMLElement, opts: DragOpts) {
  node.addEventListener('pointerdown', down => {
    if (down.button && down.button !== 0) return;
    down.preventDefault();
    const sx = down.clientX, sy = down.clientY; let ghost: HTMLElement | null = null; let moved = false;
    node.setPointerCapture(down.pointerId);
    const place = (cx: number, cy: number) => {
      if (!ghost) return; const s = toStage(cx, cy);
      ghost.style.left = s.x - ghost.offsetWidth / 2 + 'px'; ghost.style.top = s.y - ghost.offsetHeight / 2 + 'px';
    };
    const move = (e: PointerEvent) => {
      if (!moved && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) {
        moved = true; opts.onStart?.();
        ghost = node.cloneNode(true) as HTMLElement; ghost.classList.add('drag');
        ghost.style.width = node.offsetWidth + 'px'; ghost.style.height = node.offsetHeight + 'px';
        uiRoot.appendChild(ghost); node.style.opacity = '.25';
      }
      place(e.clientX, e.clientY);
    };
    const up = (e: PointerEvent) => {
      node.removeEventListener('pointermove', move); node.removeEventListener('pointerup', up); node.removeEventListener('pointercancel', up);
      node.style.opacity = '';
      let target: Element | null = null;
      if (ghost) { ghost.style.display = 'none'; target = document.elementFromPoint(e.clientX, e.clientY); ghost.remove(); }
      opts.onEnd(moved, e.clientX, e.clientY, target);
    };
    node.addEventListener('pointermove', move); node.addEventListener('pointerup', up); node.addEventListener('pointercancel', up);
  });
}
