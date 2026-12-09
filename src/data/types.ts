import type { Line } from '../ui/dialogue';

export interface TaskDef {
  id: string;
  chapter: string;               // lab | egypt | ice | pirate | castle | finale
  title: string;
  prompt: string;
  refs: string[];                // revision note ids (see notes.ts)
  puzzle: { type: string; [k: string]: any };
  hints: string[];               // 3-step hint ladder, last one quotes the note wording
  fact: { title: string; text: string };
  intro?: Line[];
  outro?: Line[];
  icon?: string;                 // asset id shown in the panel header
}

export type Verb = 'look' | 'use' | 'talk' | 'grab';

export interface PropDef {
  id: string;
  asset: string;
  x: number; y: number;          // baseline (feet) position on the 1280x720 stage
  h: number;                     // display height in px
  flip?: boolean;
  label?: string;
  look?: Line[];                 // what Elia says when looking
  use?: { task?: string; say?: Line[]; goto?: number; leave?: boolean };
  talk?: { task?: string; say?: Line[] };
  grab?: Line[];
  task?: string;                 // shortcut: using OR talking triggers this task (makes it glow until done)
  deco?: boolean;                // pure decoration (no hotspot)
  float?: boolean;               // bob up and down
  arrow?: 'left' | 'right';      // exit arrow drawn instead of an asset (use.goto)
  hidden?: boolean;
}

export interface RoomDef {
  id: string;
  bg: string;
  floor: [number, number];       // y range Elia can walk in
  start: { elia: [number, number]; prof: [number, number] };
  props: PropDef[];
  music?: string;
}

export interface ChapterDef {
  id: string;
  name: string;
  subtitle: string;
  era: string;
  crystal: string;               // asset id
  music: string;
  rooms: RoomDef[];
  tasks: string[];
  intro: Line[];
  outro: Line[];
  portal: { x: number; y: number };
}
