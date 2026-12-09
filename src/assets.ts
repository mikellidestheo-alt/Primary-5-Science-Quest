import { BASE } from './config';

export interface AssetInfo { file: string; w: number; h: number; ox: number; oy: number; kind: string }
export let ASSETS: Record<string, AssetInfo> = {};

/** cut-out walk rigs made by tools/make_legs.py: body + two legs that swing from the hip (coordinates in walk-frame pixels) */
export interface RigPiece { x: number; y: number; px?: number; py?: number }
export interface RigInfo { frame: string; fw: number; fh: number; footX: number; footY: number; spread: number; stride: number; pieces: { body: RigPiece; legb: RigPiece; legf: RigPiece }; lift: number[] }
export let RIGS: Record<string, RigInfo> = {};

const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export async function loadManifest(): Promise<void> {
  const res = await fetch(BASE + 'assets/assets.json');
  ASSETS = await res.json();
  try { const r = await fetch(BASE + 'assets/rigs.json'); if (r.ok) RIGS = await r.json(); } catch { RIGS = {}; }   // optional: falls back to walk frames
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
