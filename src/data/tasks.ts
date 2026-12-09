import type { TaskDef } from './types';
import { quizFor } from './quizbank';
import type { QuizQ } from '../puzzles/quiz';

type T = Omit<TaskDef, 'chapter'> & { chapter?: string };
const pick = (refs: string[], n: number): QuizQ[] => quizFor(refs).slice(0, n);
const pickAll = (refs: string[], per: number): QuizQ[] => refs.flatMap(r => quizFor([r]).slice(0, per));

const mk = (chapter: string, list: T[]): TaskDef[] => list.map(t => ({ ...t, chapter }));

export const TASKS: TaskDef[] = [
  // ============================================================ LAB (tutorial)
  ...mk('lab', [{
    id: 'lab_sources', title: 'Wobbler Warm-up: Light Sources', refs: ['1.1/1.3'],
    prompt: 'The Chrono-Wobbler only runs on light from a real light SOURCE. Sort the lab gadgets: which make their own light and which only reflect it?',
    puzzle: { type: 'sortDrag', successMsg: 'The machine hums happily!', items: [
      { id: 'lamp', img: 'prop_lab_lamp', label: 'Lamp', bucket: 'source' },
      { id: 'candle', img: 'prop_lab_candle', label: 'Candle', bucket: 'source' },
      { id: 'jar', img: 'prop_lab_glowjar', label: 'Glow bugs', bucket: 'source' },
      { id: 'torch', img: 'prop_lab_torch', label: 'Torch', bucket: 'source' },
      { id: 'mirror', img: 'prop_lab_mirror', label: 'Mirror', bucket: 'reflect' },
      { id: 'moon', img: 'prop_lab_moonposter', label: 'Moon poster', bucket: 'reflect' }],
      buckets: [{ id: 'source', label: 'Makes its own light' }, { id: 'reflect', label: 'Only reflects light' }] },
    hints: ['Ask yourself: would it still glow in a pitch-black room?', 'A mirror and a picture of the Moon don’t make light. They bounce light that comes from somewhere else.', 'Objects that reflect light are NOT sources of light. A source of light makes its own light.'],
    fact: { title: 'Light sources', text: 'A source of light makes its own light (Sun, lamp, candle, torch). Objects that reflect light, like the Moon or a mirror, are not sources of light.' }
  }]),

  // ============================================================ EGYPT (Light)
  ...mk('egypt', [
    {
      id: 'eg_torch_ray', title: 'Light Ray to the Papyrus', refs: ['1.1/1.3'],
      prompt: 'The Pharaoh’s torch lights the papyrus on the far wall, but the scribe can’t see how. Use the RULER to draw the light ray from the torch to the papyrus through the hole in the card, then add an ARROW showing which way the light travels.',
      puzzle: { type: 'rayDraw', source: { x: 110, y: 170, img: 'prop_lab_torch', size: 120 }, target: { x: 890, y: 170, img: 'prop_eg_papyrus', size: 130 }, holes: [{ x: 500, y: 170, r: 30 }] },
      hints: ['Light travels in straight lines, so no wobbly curves!', 'Pick the ruler tool and drag from the torch to the papyrus. The ray must pass through the hole.', 'Light ray diagrams must be drawn with a ruler and include arrows. Add the arrowhead pointing away from the light source.'],
      fact: { title: 'Light ray diagrams', text: 'Light travels in straight lines. Draw light rays with a ruler and always add an arrow to show the direction.' }
    },
    {
      id: 'eg_surfaces', title: 'Shiny or Scattered?', refs: ['1.2/1.4'],
      prompt: 'Which Egyptian treasures can make a clear reflection? Sort them: SMOOTH surfaces reflect light in one direction, ROUGH surfaces scatter it in many directions.',
      puzzle: { type: 'sortDrag', items: [
        { id: 'mask', img: 'prop_eg_goldmask', label: 'Gold mask', bucket: 'smooth' },
        { id: 'bronze', img: 'prop_eg_mirror_bronze', label: 'Bronze mirror', bucket: 'smooth' },
        { id: 'pot', img: 'prop_eg_claypot', label: 'Clay pot', bucket: 'rough' },
        { id: 'stone', img: 'prop_eg_sandstone', label: 'Sandstone', bucket: 'rough' }],
        buckets: [{ id: 'smooth', label: 'Smooth', sub: 'one direction' }, { id: 'rough', label: 'Rough', sub: 'many directions' }] },
      hints: ['Which of these could you see your face in?', 'Polished metal is smooth. Stone and clay feel bumpy.', 'Smooth objects (mirrors, metal, still water) reflect light in one direction. Rough objects (cardboard, stone) scatter light into many directions.'],
      fact: { title: 'Smooth vs rough', text: 'Smooth objects (mirrors, metal, still water) reflect light in one direction. Rough objects (cardboard, stone) scatter light into many directions.' }
    },
    {
      id: 'eg_sunbeam', title: 'Sunbeam into the Tomb', refs: ['1.2/1.4'],
      prompt: 'The chamber is pitch dark! Turn the bronze mirror so the sunbeam bounces onto the sun symbol on the wall. Remember the law of reflection.',
      puzzle: { type: 'mirrorAngle', dark: true, source: { x: 110, y: 151, dir: { x: 1, y: 0.3 }, img: 'prop_pi_sun', size: 130 }, mirrors: [{ x: 440, y: 250, len: 170, angle: 25 }], solution: [-5], target: { fromSolution: true, dist: 300, r: 36, img: 'prop_eg_target' }, successMsg: 'The tomb is lit!' },
      hints: ['Use the turn buttons to rotate the mirror and watch the beam move.', 'Look at the angles i and r. When are they equal?', 'Law of reflection: the angle of incidence = the angle of reflection. Turn the mirror until the beam bounces onto the target.'],
      fact: { title: 'Law of reflection', text: 'Angle of incidence = angle of reflection. A ray bounces off a mirror at the same angle it arrived.' }
    },
    {
      id: 'eg_periscope', title: 'Peek over the Guard Wall', refs: ['1.5'],
      prompt: 'A guard wall blocks the view of the golden mask! Build a periscope: tilt BOTH mirrors so the light from the mask bounces up and over the wall to Elia’s eye.',
      puzzle: { type: 'mirrorAngle', source: { x: 110, y: 250, dir: { x: 1, y: 0 }, img: 'prop_eg_goldmask', size: 110 }, mirrors: [{ x: 330, y: 250, len: 120, angle: 20 }, { x: 330, y: 100, len: 120, angle: 70 }], solution: [-45, -45], target: { fromSolution: true, dist: 500, r: 38, img: 'elia_p_surprised' }, obstacle: { img: 'prop_eg_guardwall', x: 560, y: 340, w: 200, h: 220 }, successMsg: 'It works! A periscope!' },
      hints: ['Light has to turn a corner twice: first up, then across.', 'A periscope has two mirrors that are parallel to each other.', 'A periscope uses two parallel mirrors tilted at 45°, so the light is reflected twice and you can see over an obstacle.'],
      fact: { title: 'Periscopes', text: 'A periscope has two parallel mirrors at 45°. Light reflects off the first, travels down the tube, and reflects off the second into your eye, so you can see over or around obstacles.' }
    },
    {
      id: 'eg_pharaoh', title: 'The Pharaoh’s Riddles', refs: ['1.1/1.3', '1.2/1.4', '1.5'],
      prompt: 'The Pharaoh will lift the torch ban if you answer his light riddles!',
      puzzle: { type: 'quiz', questions: pickAll(['1.1/1.3', '1.2/1.4', '1.5'], 2) },
      hints: ['Think about how light behaves.', 'Which answers match what you learned in the tomb?', 'Check your Professor’s Notebook for Unit 1 – Light.'],
      fact: { title: 'Pharaoh’s riddles solved', text: 'Light travels in straight lines, reflects off smooth surfaces in one direction, and a periscope uses two mirrors.' }
    }
  ]),

  // ============================================================ ICE AGE (States of Matter)
  ...mk('ice', [
    {
      id: 'ice_heat', title: 'Find the Heat!', refs: ['2.1'],
      prompt: 'The Professor is freezing! Which of these things are sources of heat that could help thaw him out?',
      puzzle: { type: 'sortDrag', items: [
        { id: 'fire', img: 'prop_ice_firepit', label: 'Campfire', bucket: 'heat' },
        { id: 'spring', img: 'prop_ice_hotspring', label: 'Hot spring', bucket: 'heat' },
        { id: 'pot', img: 'prop_ice_pot', label: 'Pot on flames', bucket: 'heat' },
        { id: 'cube', img: 'prop_ice_icecube', label: 'Ice cube', bucket: 'no' },
        { id: 'iron', img: 'prop_ice_ironbar', label: 'Cold iron bar', bucket: 'no' }],
        buckets: [{ id: 'heat', label: 'Source of heat' }, { id: 'no', label: 'Not a heat source' }] },
      hints: ['A heat source gives out heat. What does the Sun or a fire do?', 'An ice cube takes heat in, it doesn’t give it out.', 'Sources of heat give out heat, e.g. the Sun, fire, hot springs and electric heaters.'],
      fact: { title: 'Sources of heat', text: 'Sources of heat include the Sun, fires, hot springs and electric heaters. Cold things such as ice are not sources of heat.' }
    },
    {
      id: 'ice_thermo', title: 'Read the Thermometer', refs: ['2.1'],
      prompt: 'Read each thermometer carefully. Big numbers are every 10 °C, and each small mark is 2 °C.',
      puzzle: { type: 'thermometer', min: 0, max: 100, rounds: [
        { temp: 22, scene: 'A cup of meltwater has been warming up by the fire.' },
        { temp: 46, scene: 'Warm water from the hot spring is bubbling.' },
        { temp: 84, scene: 'The soup pot over the campfire is almost boiling!' }] },
      hints: ['Find where the red liquid ends, then look at the number below it.', 'Count up from the nearest big number: each small mark is 2 °C.', 'Temperature is measured with a thermometer in degrees Celsius (°C).'],
      fact: { title: 'Measuring temperature', text: 'A thermometer measures temperature in degrees Celsius (°C). Read the scale at the top of the liquid.' }
    },
    {
      id: 'ice_melt', title: 'Melting Order', refs: ['2.2/2.7'],
      prompt: 'The Professor’s battery is frozen in an ice block! Different substances melt at different temperatures. Line these up from the one that melts at the LOWEST temperature to the HIGHEST.',
      puzzle: { type: 'sequence', cardW: 150, cardH: 124, slotLabels: ['Lowest', '', '', 'Highest'], items: [
        { id: 'ice', img: 'prop_ice_icecube', label: 'Ice' }, { id: 'butter', img: 'prop_ice_butter', label: 'Butter' },
        { id: 'wax', img: 'prop_ice_wax', label: 'Candle wax' }, { id: 'iron', img: 'prop_ice_ironbar', label: 'Iron' }],
        order: ['ice', 'butter', 'wax', 'iron'] },
      hints: ['Ice melts at 0 °C, which is the lowest of all four.', 'Butter melts in a warm room. Wax needs more heat. Iron needs a furnace.', 'Different substances boil or melt at different temperatures. Ice (0 °C) < butter < wax < iron.'],
      fact: { title: 'Melting points', text: 'Different substances melt and boil at different temperatures. Ice melts at 0 °C, butter and wax at higher temperatures, and iron only at a very high temperature.' }
    },
    {
      id: 'ice_particles', title: 'Wobble the Particles', refs: ['2.2/2.7'],
      prompt: 'Heat the ice with the slider and watch the particles. Then match the particle diagrams to the states of matter.',
      puzzle: { type: 'particles', start: -15, phases: [
        { kind: 'set', goal: 'liquid', text: 'Warm the ice until it melts into liquid water. Don’t let it boil!' },
        { kind: 'set', goal: 'gas', text: 'Keep going! Heat the water until it turns into steam (a gas).' },
        { kind: 'pick', goal: 'gas', text: 'Which particle diagram shows STEAM?' },
        { kind: 'pick', goal: 'solid', text: 'And which diagram shows the ICE?' },
        { kind: 'quiz', text: '' }],
        finalQuiz: pick(['2.2/2.7'], 3) },
      hints: ['Water melts at 0 °C and boils at 100 °C.', 'In a gas the particles are far apart; in a solid they are packed tightly.', 'More heat = more energy; particles move farther apart. Less heat = less energy; particles move closer together.'],
      fact: { title: 'Particles and energy', text: 'More heat = more energy, so particles move faster and farther apart (solid → liquid → gas). Less heat = less energy, so particles move closer together.' }
    },
    {
      id: 'ice_mammoth', title: 'Baby Mammoth’s Questions', refs: ['2.1', '2.2/2.7'],
      prompt: 'The curious baby mammoth has lots of questions about heat and melting!',
      puzzle: { type: 'quiz', questions: pickAll(['2.1', '2.2/2.7'], 2) },
      hints: ['Think back to the cave and the hot spring.', 'Water boils at 100 °C and melts at 0 °C.', 'Check the Unit 2 notes in your notebook.'],
      fact: { title: 'Mammoth quiz done', text: 'Heat sources give out heat; thermometers measure temperature; different substances have different melting and boiling points.' }
    }
  ]),

  // ============================================================ PIRATE ISLAND (Evaporation etc.)
  ...mk('pirate', [
    {
      id: 'pi_washing', title: 'Dry the Washing!', refs: ['2.4'],
      prompt: 'Captain Soggybeard’s shirt has been wet for a week! Choose the conditions that make washing dry FASTEST. Watch the shirt dry as you change them.',
      puzzle: { type: 'conditions' },
      hints: ['Four things matter: humidity, temperature, surface area and wind.', 'Think of a hot, breezy day. Is the air damp or dry?', 'Evaporation is fastest with low humidity, high temperature, large surface area and wind.'],
      fact: { title: 'Factors affecting evaporation', text: 'Evaporation is faster when humidity is low, temperature is higher, surface area is larger and there is wind.' }
    },
    {
      id: 'pi_still', title: 'Make Drinking Water', refs: ['2.3/2.6'],
      prompt: 'Stranded with only salty seawater! Build a solar still. Put the steps in order, from the Sun heating the seawater to a drop of fresh water in the cup.',
      puzzle: { type: 'sequence', cardW: 170, cardH: 140, slotLabels: ['1', '2', '3', '4'], items: [
        { id: 'sun', img: 'prop_pi_sun', label: 'Sun heats seawater' },
        { id: 'evap', img: 'prop_pi_bucket_seawater', label: 'Water evaporates from the surface' },
        { id: 'cond', img: 'prop_pi_plasticsheet', label: 'Vapour cools and condenses on the sheet' },
        { id: 'cup', img: 'prop_pi_cup', label: 'Drops run into the cup' }],
        order: ['sun', 'evap', 'cond', 'cup'] },
      hints: ['Heat comes first!', 'Evaporation turns liquid into gas; condensation turns gas back into liquid.', 'Condensation is a result of cooling gas turning into liquid. Liquids evaporate from the surface.'],
      fact: { title: 'Evaporation and condensation', text: 'Liquids evaporate from the surface at any temperature below their boiling point. Condensation happens when a gas cools and turns into a liquid.' }
    },
    {
      id: 'pi_salt', title: 'Salty Sea Mystery', refs: ['2.5'],
      prompt: 'Where did the salt go? Seawater is a SOLUTION. Sort the ingredients into SOLUTE (the dissolved solid) and SOLVENT (the liquid that dissolves it).',
      puzzle: { type: 'sortDrag', items: [
        { id: 'salt', img: 'prop_pi_salt', label: 'Salt', bucket: 'solute' },
        { id: 'sugar', label: 'Sugar', bucket: 'solute' },
        { id: 'water', img: 'prop_pi_cup', label: 'Water', bucket: 'solvent' },
        { id: 'coffee', label: 'Coffee granules', bucket: 'solute' }],
        buckets: [{ id: 'solute', label: 'Solute', sub: 'dissolved solid' }, { id: 'solvent', label: 'Solvent', sub: 'the liquid' }] },
      hints: ['The solvent is the liquid. The stuff that disappears into it is the solute.', 'Water dissolves salt, sugar and coffee granules.', 'Solutions = solvent (liquid) + solute (dissolved solid). Evaporation leaves behind the solute.'],
      fact: { title: 'Solutions', text: 'A solution is a solvent (liquid) with a solute (dissolved solid). When the liquid evaporates, the solute is left behind, like the salt from seawater.' }
    },
    {
      id: 'pi_cycle', title: 'Fix the Water Cycle', refs: ['2.8'],
      prompt: 'The island’s rain barrel is empty because the water cycle is jumbled up. Put the four stages in the right order, starting with evaporation.',
      puzzle: { type: 'sequence', cardW: 170, cardH: 140, slotLabels: ['1', '2', '3', '4'], items: [
        { id: 'evap', img: 'prop_pi_cycle_evaporation', label: 'Evaporation' }, { id: 'cond', img: 'prop_pi_cycle_condensation', label: 'Condensation' },
        { id: 'prec', img: 'prop_pi_cycle_precipitation', label: 'Precipitation' }, { id: 'coll', img: 'prop_pi_cycle_collection', label: 'Collection' }],
        order: ['evap', 'cond', 'prec', 'coll'] },
      hints: ['Water rises first, then makes clouds.', 'After clouds form, the water falls, and finally gathers in seas, lakes and rivers.', 'Evaporation, condensation, precipitation (rain, hail, snow, sleet), collection.'],
      fact: { title: 'The water cycle', text: 'Water moves from the Earth’s surface to the atmosphere and back: evaporation, condensation, precipitation (rain, hail, snow, sleet), collection.' }
    },
    {
      id: 'pi_precip', title: 'Weather Report', refs: ['2.8'],
      prompt: 'The parrot is squawking about the weather. Name the kind of precipitation falling from each cloud.',
      puzzle: { type: 'quiz', questions: [
        { ref: '2.8', q: 'What is falling from this cloud?', img: 'prop_pi_rain', options: ['Rain', 'Hail', 'Snow', 'Sleet'], answer: 0, explain: 'Drops of liquid water falling from clouds is rain.' },
        { ref: '2.8', q: 'What is falling from this cloud?', img: 'prop_pi_hail', options: ['Rain', 'Hail', 'Snow', 'Sleet'], answer: 1, explain: 'Hail is lumps of ice that fall from clouds.' },
        { ref: '2.8', q: 'What is falling from this cloud?', img: 'prop_pi_snow', options: ['Rain', 'Hail', 'Snow', 'Sleet'], answer: 2, explain: 'Snow is made of frozen ice crystals.' },
        { ref: '2.8', q: 'What is falling from this cloud?', img: 'prop_pi_sleet', options: ['Rain', 'Hail', 'Snow', 'Sleet'], answer: 3, explain: 'Sleet is a mix of rain and snow.' }] },
      hints: ['Precipitation is water falling from clouds.', 'Hail is hard lumps of ice. Sleet is half-melted snow mixed with rain.', 'Precipitation includes rain, hail, snow and sleet.'],
      fact: { title: 'Precipitation', text: 'Precipitation is water falling from clouds: rain, hail, snow or sleet.' }
    },
    {
      id: 'pi_captain', title: 'Captain’s Sea Quiz', refs: ['2.3/2.6', '2.4', '2.5', '2.8'],
      prompt: 'Answer Captain Soggybeard’s questions to get the crystal back!',
      puzzle: { type: 'quiz', questions: pickAll(['2.3/2.6', '2.4', '2.5', '2.8'], 1) },
      hints: ['Think about the washing line and the solar still.', 'Evaporation happens from the surface; condensation needs cooling.', 'Check the Unit 2 notes in your notebook.'],
      fact: { title: 'Captain’s quiz done', text: 'Evaporation from the surface, condensation when gas cools, solute left behind, and the four stages of the water cycle.' }
    }
  ]),

  // ============================================================ CASTLE (Shadows)
  ...mk('castle', [
    {
      id: 'ca_materials', title: 'Curtains and Windows', refs: ['6.1/6.3'],
      prompt: 'King Fussington wants a dark bedroom, a bright hall and a gentle glow. Sort the materials: OPAQUE (blocks all light), TRANSLUCENT (lets some light through) or TRANSPARENT (lets light through).',
      puzzle: { type: 'sortDrag', cardW: 120, items: [
        { id: 'velvet', img: 'prop_ca_curtain_opaque', label: 'Velvet curtain', bucket: 'opaque' },
        { id: 'brick', img: 'prop_ca_brick_red', label: 'Brick', bucket: 'opaque' },
        { id: 'net', img: 'prop_ca_curtain_net', label: 'Net curtain', bucket: 'translucent' },
        { id: 'glass', img: 'prop_ca_window_clear', label: 'Clear glass', bucket: 'transparent' }],
        buckets: [{ id: 'opaque', label: 'Opaque', sub: 'dark shadow' }, { id: 'translucent', label: 'Translucent', sub: 'light shadow' }, { id: 'transparent', label: 'Transparent', sub: 'no shadow' }] },
      hints: ['Can you see clearly through it? Partly? Not at all?', 'Net curtains blur the view. Clear glass doesn’t.', 'Opaque – dark shadow; translucent – light shadow; transparent – no shadow.'],
      fact: { title: 'Opaque, translucent, transparent', text: 'Opaque materials make a dark shadow; translucent materials make a light shadow; transparent materials make no shadow.' }
    },
    {
      id: 'ca_puppet_big', title: 'The Giant Dragon Shadow', refs: ['6.4'],
      prompt: 'The shadow-puppet show is a flop: the dragon’s shadow is tiny! Slide the puppet to make a HUGE, scary shadow on the screen.',
      puzzle: { type: 'shadow', mode: 'distance', puppet: 'prop_ca_puppet_dragon', goal: 'bigger', text: 'Move the dragon puppet so its shadow gets much bigger.' },
      hints: ['Try sliding the puppet both ways and watch the shadow.', 'Which way makes the shadow grow?', 'Moving towards the light source = larger shadow.'],
      fact: { title: 'Bigger shadows', text: 'Moving an object towards the light source makes its shadow larger.' }
    },
    {
      id: 'ca_puppet_small', title: 'A Tiny Knight', refs: ['6.4'],
      prompt: 'Now the knight’s shadow is too big for the stage! Shrink it so it looks like a tiny, far-away knight.',
      puzzle: { type: 'shadow', mode: 'distance', puppet: 'prop_ca_puppet_knight', goal: 'smaller', text: 'Move the knight puppet so its shadow gets smaller.' },
      hints: ['Slide the puppet and watch the shadow shrink or grow.', 'Which way makes the shadow smaller: nearer the lamp or nearer the screen?', 'Moving away from the light source = smaller shadow.'],
      fact: { title: 'Smaller shadows', text: 'Moving an object away from the light source makes its shadow smaller.' }
    },
    {
      id: 'ca_colour', title: 'The Stained-Glass Mix-up', refs: ['6.2'],
      prompt: 'The stained-glass window is the wrong colour! Choose the colour of light to shine on each object to get the look the King wants.',
      puzzle: { type: 'colour', rounds: [
        { obj: 'white', goal: 'blue', text: 'Make the WHITE tablecloth look BLUE.' },
        { obj: 'red', goal: 'black', text: 'Make the RED cloak look BLACK.' },
        { obj: 'green', goal: 'green', text: 'Make the GREEN flag look GREEN (try a coloured light!).' }],
        finalQuiz: pick(['6.2'], 3) },
      hints: ['A coloured object reflects only its own colour of light.', 'White objects reflect all light, so they take on the colour of the light shining on them.', 'A red brick only reflects red light; all other light is absorbed. White objects reflect all light rays; black objects absorb all light rays.'],
      fact: { title: 'How we see colour', text: 'White light is made of the seven colours of the rainbow. A coloured object reflects only its own colour; white objects reflect all colours; black objects absorb all colours.' }
    },
    {
      id: 'ca_sundial_short', title: 'Sundial: Midday Sun', refs: ['6.5'],
      prompt: 'The courtyard sundial is broken! Find the time and season that give the SHORTEST shadow.',
      puzzle: { type: 'shadow', mode: 'sun', goal: { shortest: true }, start: { hour: 9, season: 'winter' }, text: 'Set the time and season to make the shortest shadow.' },
      hints: ['Try different times and watch the length.', 'When is the Sun highest in the sky?', 'Summer = shorter shadows during midday. Morning and evening shadows are longer than midday shadows.'],
      fact: { title: 'Shadows through the day', text: 'Shadows are shortest at midday and longer in the morning and evening. At midday, summer shadows are shorter than winter shadows.' }
    },
    {
      id: 'ca_sundial_long', title: 'Sundial: Long Shadows', refs: ['6.5'],
      prompt: 'The jester wants a spooky, LONG shadow for his show. When is the Sun low in the sky?',
      puzzle: { type: 'shadow', mode: 'sun', goal: { longest: true }, start: { hour: 12, season: 'summer' }, text: 'Set the time and season to make a long shadow.' },
      hints: ['Low Sun means long shadows.', 'The Sun is lowest early in the morning, late in the afternoon and in winter.', 'Winter = longer shadows during midday. Morning and evening shadows are longer than midday shadows.'],
      fact: { title: 'Long shadows', text: 'A low Sun makes long shadows: early morning, evening and in winter.' }
    },
    {
      id: 'ca_lux', title: 'Measure the Light', refs: ['6.6'],
      prompt: 'The royal reading room needs brighter light. Use the light meter to see how lux changes, then rank the places by brightness.',
      puzzle: { type: 'lux', text: 'Slide the light meter closer to and further from the lamp. What happens to the lux reading?', lampLux: 3000, places: [
        { id: 'sun', label: 'Sunny courtyard', img: 'prop_pi_sun', lux: 50000 },
        { id: 'hall', label: 'Torch-lit hall', img: 'prop_ca_sconce', lux: 300 },
        { id: 'lamp', label: 'Desk lamp', img: 'prop_ca_lamp', lux: 800 },
        { id: 'dark', label: 'Dungeon corner', img: 'prop_ca_cloth_black', lux: 5 }],
        finalQuiz: pick(['6.6'], 3) },
      hints: ['Watch the number as you move the meter.', 'Closer to the light means a brighter reading.', 'Light is measured in lux (Lx) with a light meter. Brighter areas = higher lux; dimmer areas = lower lux.'],
      fact: { title: 'Measuring light', text: 'Light intensity is measured in lux (Lx) with a light meter. Brighter areas have higher lux readings; dimmer areas have lower lux readings.' }
    },
    {
      id: 'ca_king', title: 'King Fussington’s Test', refs: ['6.1/6.3', '6.2', '6.4', '6.5', '6.6'],
      prompt: 'The King will only hand over the crystal if you can answer his royal science questions.',
      puzzle: { type: 'quiz', questions: pickAll(['6.1/6.3', '6.2', '6.4', '6.5', '6.6'], 1) },
      hints: ['Think about shadows, colour and light meters.', 'Opaque blocks light; the Sun is highest at midday.', 'Check Unit 6 in your notebook.'],
      fact: { title: 'Royal test passed', text: 'Opaque/translucent/transparent, colour, shadow size, shadows through the day and measuring light in lux.' }
    }
  ])
];

export const TASK_BY_ID: Record<string, TaskDef> = Object.fromEntries(TASKS.map(t => [t.id, t]));
