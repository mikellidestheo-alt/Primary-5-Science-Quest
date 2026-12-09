import { BASE } from './config';

export interface AssetInfo { file: string; w: number; h: number; ox: number; oy: number; kind: string }
export let ASSETS: Record<string, AssetInfo> = {};

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export async function loadManifest(): Promise<void> {
  const res = await fetch(BASE + 'assets/assets.json');
  ASSETS = await res.json();
}

/** URL for an asset id (use in <img>) */
export function url(id: string): string {
  const a = ASSETS[id];
  if (!a) { console.warn('missing asset', id); return BLANK; }
  return BASE + a.file;
}

export function has(id: string): boolean { return !!ASSETS[id]; }

/** <img> html helper */
export function img(id: string, cls = '', style = ''): string {
  return `<img src="${url(id)}" class="${cls}" style="${style}" alt="" draggable="false">`;
}
