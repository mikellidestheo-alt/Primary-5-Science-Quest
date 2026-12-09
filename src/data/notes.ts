/** The revision list from "P5 Science Test 1 - Revision Notes", one entry per heading. */
export interface Note { id: string; unit: 1 | 2 | 6; unitName: string; title: string; bullets: string[] }

export const UNIT_NAMES: Record<number, string> = { 1: 'Unit 1 – Light', 2: 'Unit 2 – States of Matter', 6: 'Unit 6 – Shadows' };

export const NOTES: Note[] = [
  { id: '1.1/1.3', unit: 1, unitName: UNIT_NAMES[1], title: 'How does light travel and how do we see things?',
    bullets: ['Sources of light', 'Objects that reflect light are not sources of light',
      'Light ray diagrams (must be drawn with a ruler and include arrows)', 'Light travels in straight lines'] },
  { id: '1.2/1.4', unit: 1, unitName: UNIT_NAMES[1], title: 'How does light reflect and which surfaces reflect light well?',
    bullets: ['Law of reflection (angle of incidence = angle of reflection)',
      'Smooth objects (mirrors, metal, still water) reflect light in one direction.',
      'Rough objects (cardboard, stone) scatter light into many directions.'] },
  { id: '1.5', unit: 1, unitName: UNIT_NAMES[1], title: 'How do we see things in mirrors?', bullets: ['How do periscopes work?'] },
  { id: '2.1', unit: 2, unitName: UNIT_NAMES[2], title: 'What are heat and temperature?', bullets: ['Sources of heat', 'Measurements of temperature.'] },
  { id: '2.2/2.7', unit: 2, unitName: UNIT_NAMES[2], title: 'What is boiling point and melting point?',
    bullets: ['Particle diagrams', 'Different substances boil/melt at different temperatures.',
      'More heat = more energy; particles move farther apart.', 'Less heat = less energy; particles move closer together.'] },
  { id: '2.3/2.6', unit: 2, unitName: UNIT_NAMES[2], title: 'What is evaporation and condensation?',
    bullets: ['Liquids can evaporate at any temperature under their boiling point.', 'Liquids evaporate from the surface.',
      'Condensation is a result of cooling gas turning into liquid.'] },
  { id: '2.4', unit: 2, unitName: UNIT_NAMES[2], title: 'Factors affecting evaporation', bullets: ['Humidity, temperature, surface area and wind.'] },
  { id: '2.5', unit: 2, unitName: UNIT_NAMES[2], title: 'What is left when a liquid evaporates from a solution?',
    bullets: ['Solutions = solvent (liquid) and solute (dissolved solid)', 'Evaporation leaves behind the solute.'] },
  { id: '2.8', unit: 2, unitName: UNIT_NAMES[2], title: 'The water cycle',
    bullets: ['Movement of water from the Earth’s surface to the atmosphere and back',
      'Evaporation, condensation, precipitation (rain, hail, snow, sleet), collection.'] },
  { id: '6.1/6.3', unit: 6, unitName: UNIT_NAMES[6], title: 'How much light passes through different materials and how do they form shadows?',
    bullets: ['Opaque – dark shadow; translucent – light shadow; transparent – no shadow.',
      'Why are objects made with opaque, translucent or transparent material?'] },
  { id: '6.2', unit: 6, unitName: UNIT_NAMES[6], title: 'How do we see colour?',
    bullets: ['White light is made up of the seven colours of the rainbow.',
      'Objects of a certain colour will only reflect that light ray. For example, a red brick will only reflect red light rays; all other light is absorbed.',
      'White objects reflect all light rays.', 'Black objects absorb all light rays.'] },
  { id: '6.4', unit: 6, unitName: UNIT_NAMES[6], title: 'How can we make a shadow change in size?',
    bullets: ['Moving away from the light source = smaller shadow', 'Moving towards the light source = larger shadow.'] },
  { id: '6.5', unit: 6, unitName: UNIT_NAMES[6], title: 'How do shadows change during the day?',
    bullets: ['Summer = shorter shadows during midday; winter = longer shadows during midday.',
      'Morning and evening shadows are longer than midday shadows.'] },
  { id: '6.6', unit: 6, unitName: UNIT_NAMES[6], title: 'How do we measure light intensity?',
    bullets: ['Light is measured in Lux (Lx) and measured with a light meter.', 'Brighter areas = higher Lux; dimmer areas = lower Lux.'] }
];

export const NOTE_BY_ID: Record<string, Note> = Object.fromEntries(NOTES.map(n => [n.id, n]));
