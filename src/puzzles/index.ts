import type { PuzzleFactory } from './types';
import { quiz } from './quiz';
import { sortDrag } from './sortdrag';
import { sequence } from './sequence';
import { rayDraw } from './raydraw';
import { mirrorAngle } from './mirror';
import { thermometer } from './thermo';
import { particleSlider } from './particles';
import { conditionPicker } from './conditions';
import { shadowSlider } from './shadow';
import { colourFilter } from './colour';
import { luxMeter } from './lux';

export const PUZZLES: Record<string, PuzzleFactory> = {
  quiz, sortDrag, sequence, rayDraw, mirrorAngle, thermometer, particles: particleSlider, conditions: conditionPicker, shadow: shadowSlider, colour: colourFilter, lux: luxMeter
};
