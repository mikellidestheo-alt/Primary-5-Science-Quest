import type { QuizQ } from '../puzzles/quiz';

const q = (ref: string, qu: string, options: string[], answer: number, explain: string, img?: string): QuizQ => ({ ref, q: qu, options, answer, explain, img });

/** Question bank: every revision note has at least three questions. Used by Talk puzzles, notebook practice and the finale test. */
export const QUIZBANK: QuizQ[] = [
  // ---- 1.1 / 1.3 light travel and seeing
  q('1.1/1.3', 'Which of these is a SOURCE of light?', ['The Moon', 'A mirror', 'A lit candle', 'A white wall'], 2, 'A candle makes its own light. The Moon, mirrors and walls only reflect light from other sources.'),
  q('1.1/1.3', 'How does light travel?', ['In curved lines', 'In straight lines', 'In zig-zags', 'In circles'], 1, 'Light travels in straight lines. That is why we can’t see round corners, and why an object that blocks light makes a shadow.'),
  q('1.1/1.3', 'When you draw a light ray diagram, what must you always do?', ['Use a ruler and add arrows', 'Draw freehand with no arrows', 'Use a curved line', 'Colour it in'], 0, 'Light ray diagrams are drawn with a ruler (straight lines) and must include arrows to show the direction light travels.'),
  q('1.1/1.3', 'We can see a book because…', ['The book makes its own light', 'Light reflects off the book into our eyes', 'Our eyes send out light', 'The book absorbs all light'], 1, 'The book is not a source; it reflects light from a source, and that light enters our eyes.'),
  // ---- 1.2 / 1.4 reflection
  q('1.2/1.4', 'The law of reflection says…', ['Angle of incidence = angle of reflection', 'Light bends when it reflects', 'Angle of incidence is bigger than reflection', 'Light stops at the mirror'], 0, 'Angle of incidence = angle of reflection, measured from the normal.'),
  q('1.2/1.4', 'Which surface reflects light in ONE direction?', ['Rough cardboard', 'Stone', 'Still water', 'A woolly jumper'], 2, 'Smooth surfaces like mirrors, metal and still water reflect light in one direction, giving a clear image.'),
  q('1.2/1.4', 'Why can’t you see your face in a stone wall?', ['Stone absorbs all light', 'Rough surfaces scatter light in many directions', 'Stone is a light source', 'Stone is transparent'], 1, 'Rough objects scatter light into many directions, so no clear image forms.'),
  q('1.2/1.4', 'A ray hits a mirror at an angle of incidence of 35°. What is the angle of reflection?', ['70°', '55°', '35°', '0°'], 2, 'They are always equal, so it is 35°.'),
  // ---- 1.5 periscope
  q('1.5', 'A simple periscope uses…', ['Two mirrors in a tube', 'One lens', 'A glass block', 'A prism only'], 0, 'A periscope has two parallel mirrors, angled at 45°, so light is reflected twice and we can see over obstacles.'),
  q('1.5', 'What is a periscope used for?', ['Seeing over or around an obstacle', 'Making things bigger', 'Measuring temperature', 'Making shadows'], 0, 'It lets you see over walls and around corners, for example from a submarine.'),
  q('1.5', 'In a periscope each mirror is tilted at…', ['10°', '45°', '90°', '0°'], 1, 'Mirrors at 45° turn the light ray through a right angle each time.'),
  // ---- 2.1 heat and temperature
  q('2.1', 'Which of these is a source of heat?', ['The Sun', 'An ice cube', 'A snowman', 'A fridge shelf'], 0, 'The Sun, fire and electric heaters give out heat.'),
  q('2.1', 'What do we use to measure temperature?', ['A ruler', 'A thermometer', 'A light meter', 'A balance'], 1, 'A thermometer measures temperature in degrees Celsius (°C).'),
  q('2.1', 'What unit is temperature measured in?', ['Lux', 'Grams', 'Degrees Celsius (°C)', 'Centimetres'], 2, 'Temperature is measured in degrees Celsius.'),
  // ---- 2.2 / 2.7 melting / boiling
  q('2.2/2.7', 'At what temperature does pure water boil?', ['0 °C', '50 °C', '100 °C', '200 °C'], 2, 'Water boils at 100 °C and freezes/melts at 0 °C.'),
  q('2.2/2.7', 'What happens to particles when a solid is heated?', ['They gain energy and move further apart', 'They lose energy', 'They stop moving', 'They disappear'], 0, 'More heat = more energy, so particles move faster and farther apart.'),
  q('2.2/2.7', 'In which state are the particles furthest apart?', ['Solid', 'Liquid', 'Gas', 'They are all the same'], 2, 'In a gas, particles are far apart and move quickly in all directions.'),
  q('2.2/2.7', 'Butter melts at a lower temperature than iron. This shows that…', ['All substances melt at 0 °C', 'Different substances melt at different temperatures', 'Iron is a liquid', 'Butter is a gas'], 1, 'Different substances have different melting and boiling points.'),
  // ---- 2.3 / 2.6 evaporation and condensation
  q('2.3/2.6', 'Evaporation happens from the…', ['Bottom of the liquid', 'Surface of the liquid', 'Middle of the liquid', 'Container'], 1, 'Liquids evaporate from the surface.'),
  q('2.3/2.6', 'Condensation is when…', ['A gas cools and turns into a liquid', 'A liquid warms and turns into gas', 'A solid melts', 'A liquid freezes'], 0, 'Condensation: cooling gas (water vapour) turns into liquid.'),
  q('2.3/2.6', 'Why do cold glasses get water droplets on the outside?', ['Water leaks through the glass', 'Water vapour in the air cools and condenses', 'The glass makes water', 'Ice melts inside'], 1, 'Water vapour in the air touches the cold glass, cools, and condenses into droplets.'),
  q('2.3/2.6', 'Can a liquid evaporate below its boiling point?', ['No, never', 'Yes, at any temperature under its boiling point', 'Only at exactly 100 °C', 'Only when frozen'], 1, 'Liquids can evaporate at any temperature below their boiling point, just more slowly when cooler.'),
  // ---- 2.4 factors
  q('2.4', 'Which helps washing dry FASTER?', ['High humidity', 'A windy day', 'Scrunching it up', 'Cold weather'], 1, 'Wind blows water vapour away so more can evaporate.'),
  q('2.4', 'Which is NOT a factor affecting evaporation?', ['Temperature', 'Surface area', 'Colour of the liquid', 'Humidity'], 2, 'The four factors are humidity, temperature, surface area and wind.'),
  q('2.4', 'Water in a wide tray evaporates faster than in a tall glass because…', ['It has a larger surface area', 'It is colder', 'It has less water', 'It is darker'], 0, 'A larger surface area lets more water escape at once.'),
  q('2.4', 'Compared with dry air, damp air makes evaporation…', ['Faster', 'Slower', 'The same', 'Impossible'], 1, 'High humidity means the air already holds lots of water vapour, so evaporation is slower.'),
  // ---- 2.5 solutions
  q('2.5', 'In salt water, the SOLVENT is…', ['The salt', 'The water', 'The cup', 'The air'], 1, 'The solvent is the liquid that dissolves; the solute is the dissolved solid.'),
  q('2.5', 'What is left when seawater evaporates?', ['Nothing', 'Salt', 'Sand', 'More water'], 1, 'Evaporation leaves behind the solute (salt).'),
  q('2.5', 'Sugar dissolved in tea is the…', ['Solute', 'Solvent', 'Solid block', 'Gas'], 0, 'The dissolved solid is the solute.'),
  // ---- 2.8 water cycle
  q('2.8', 'What is the correct order of the water cycle?', ['Evaporation, condensation, precipitation, collection', 'Precipitation, evaporation, collection, condensation', 'Condensation, collection, evaporation, precipitation', 'Collection, precipitation, condensation, evaporation'], 0, 'Water evaporates, condenses into clouds, falls as precipitation and is collected.'),
  q('2.8', 'Which of these is NOT precipitation?', ['Rain', 'Hail', 'Sleet', 'Fog on the ground'], 3, 'Rain, hail, snow and sleet are precipitation.'),
  q('2.8', 'What gives the water cycle its energy to evaporate water?', ['The Moon', 'The Sun', 'Wind only', 'Volcanoes'], 1, 'The Sun’s heat evaporates water from seas, lakes and puddles.'),
  q('2.8', 'Clouds form when water vapour…', ['Evaporates', 'Cools and condenses', 'Freezes into ice cubes', 'Dissolves'], 1, 'Rising water vapour cools in the sky and condenses into tiny droplets, making clouds.'),
  // ---- 6.1 / 6.3 opaque etc
  q('6.1/6.3', 'Which material makes a DARK shadow?', ['Opaque', 'Translucent', 'Transparent', 'All of them'], 0, 'Opaque materials block all light, so the shadow is dark.'),
  q('6.1/6.3', 'Which material makes NO shadow?', ['Opaque', 'Translucent', 'Transparent', 'Wood'], 2, 'Transparent materials, like clear glass, let almost all light through.'),
  q('6.1/6.3', 'A net curtain is…', ['Opaque', 'Translucent', 'Transparent', 'A light source'], 1, 'Translucent materials let some light through, giving a light, fuzzy shadow.'),
  q('6.1/6.3', 'Why are windows made from transparent material?', ['To let light through so we can see out', 'To block the light', 'To make shadows', 'To reflect light'], 0, 'Transparent windows let light in and let us see through.'),
  // ---- 6.2 colour
  q('6.2', 'White light is made up of…', ['Only white', 'The seven colours of the rainbow', 'Only red and blue', 'No colours'], 1, 'White light contains all the colours of the rainbow.'),
  q('6.2', 'A red brick looks red because it…', ['Reflects only red light and absorbs the rest', 'Reflects all light', 'Absorbs red light', 'Makes red light'], 0, 'Objects only reflect their own colour of light.'),
  q('6.2', 'What do black objects do to light?', ['Reflect all of it', 'Absorb all of it', 'Make it red', 'Let it through'], 1, 'Black objects absorb all light rays.'),
  q('6.2', 'White objects…', ['Reflect all light rays', 'Absorb all light rays', 'Reflect only blue', 'Are light sources'], 0, 'White objects reflect all colours of light.'),
  // ---- 6.4 shadow size
  q('6.4', 'To make your shadow BIGGER, move…', ['Towards the light source', 'Away from the light source', 'Sideways', 'Further from the screen only'], 0, 'Moving towards the light source makes the shadow larger.'),
  q('6.4', 'Moving away from the light source makes the shadow…', ['Bigger', 'Smaller', 'Disappear', 'Blurry'], 1, 'Further from the light = smaller shadow.'),
  q('6.4', 'A puppet is close to a lamp. Compared to when it is far away, its shadow is…', ['Larger', 'Smaller', 'Exactly the same', 'Lighter'], 0, 'Closer to the light blocks a wider cone of light, so the shadow is larger.'),
  // ---- 6.5 shadows during the day
  q('6.5', 'When are shadows SHORTEST?', ['Sunrise', 'Midday', 'Evening', 'Midnight'], 1, 'The Sun is highest at midday, so shadows are shortest.'),
  q('6.5', 'Midday shadows in summer compared with winter are…', ['Longer', 'Shorter', 'The same', 'Missing'], 1, 'In summer the Sun is higher, so midday shadows are shorter than in winter.'),
  q('6.5', 'Why are morning and evening shadows long?', ['The Sun is low in the sky', 'The Sun is overhead', 'It is cold', 'The Moon is up'], 0, 'A low Sun makes long shadows.'),
  // ---- 6.6 lux
  q('6.6', 'Light intensity is measured in…', ['Lux (Lx)', 'Degrees', 'Grams', 'Litres'], 0, 'The unit is the lux (Lx).'),
  q('6.6', 'Which instrument measures light intensity?', ['Thermometer', 'Light meter', 'Ruler', 'Protractor'], 1, 'A light meter reads the intensity of light in lux.'),
  q('6.6', 'A brighter area has a…', ['Higher lux reading', 'Lower lux reading', 'Lux reading of zero', 'Temperature reading'], 0, 'Brighter areas = higher lux.'),
];

export const quizFor = (refs: string[]) => QUIZBANK.filter(x => refs.includes(x.ref));
