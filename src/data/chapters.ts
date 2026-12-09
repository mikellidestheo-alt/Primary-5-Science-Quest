import type { ChapterDef, RoomDef } from './types';

const L = (who: string, text: string, mood?: string) => ({ who, text, mood });

export const LAB_ROOM: RoomDef = {
  id: 'lab', bg: 'bg_lab_hub', floor: [470, 690], music: 'lab',
  start: { elia: [420, 600], prof: [300, 620] },
  props: [
    { id: 'jar', asset: 'prop_lab_glowjar', x: 150, y: 560, h: 110, deco: true, look: [L('elia', 'Glow-bugs in a jar! They don’t seem to mind.', 'happy')] },
    { id: 'lamp', asset: 'prop_lab_lamp', x: 1090, y: 650, h: 150, look: [L('prof', 'My desk lamp. A source of light, naturally!', 'happy')] },
    { id: 'candle', asset: 'prop_lab_candle', x: 1190, y: 660, h: 110, look: [L('elia', 'A lit candle. It gives off light AND heat.', 'thinking')] },
    { id: 'machine', asset: 'machine_idle', x: 700, y: 640, h: 380, label: 'Chrono-Wobbler 3000',
      task: 'lab_sources',
      look: [L('prof', 'The Chrono-Wobbler 3000! It travels through time, in theory. In practice it mostly wobbles.', 'manic'), L('elia', 'It’s making a funny hiccup noise, Professor.', 'surprised')] }
  ]
};

export const CHAPTERS: Record<string, ChapterDef> = {
  egypt: {
    id: 'egypt', name: 'Ancient Egypt', subtitle: 'Light', era: 'egypt', crystal: 'crystal_yellow', music: 'egypt', tasks: ['eg_torch_ray', 'eg_surfaces', 'eg_sunbeam', 'eg_periscope', 'eg_pharaoh'],
    portal: { x: 150, y: 240 },
    intro: [
      L('prof', 'Hiccup! The Wobbler dropped the yellow crystal in Ancient Egypt, 4,500 years ago!', 'panicked'),
      L('elia', 'It’s so dark in here, Professor. I can’t see anything!', 'scared'),
      L('prof', 'Of course! Torches are banned by the Pharaoh. We’ll have to be clever with LIGHT.', 'manic')
    ],
    outro: [L('pharaoh', 'You have lit my tomb with nothing but a mirror! Take the crystal, clever child.'), L('elia', 'Yellow crystal, found! One down, three to go!', 'proud')],
    rooms: [
      {
        id: 'egypt1', bg: 'bg_egypt_corridor', floor: [480, 690], music: 'egypt', start: { elia: [200, 600], prof: [90, 630] },
        props: [
          { id: 'torch', asset: 'prop_eg_torch_unlit', x: 330, y: 620, h: 190, task: 'eg_torch_ray', label: 'Unlit torch', look: [L('elia', 'An unlit torch. Banned by order of the Pharaoh!', 'sad')] },
          { id: 'mask', asset: 'prop_eg_goldmask', x: 700, y: 640, h: 170, task: 'eg_surfaces', label: 'Gold mask', look: [L('prof', 'Shiny gold! Smooth surfaces reflect beautifully.', 'happy')] },
          { id: 'exit', asset: '', arrow: 'right', x: 1190, y: 560, h: 90, label: 'Go deeper', use: { goto: 1 } }
        ]
      },
      {
        id: 'egypt2', bg: 'bg_egypt_chamber', floor: [480, 690], music: 'egypt', start: { elia: [200, 600], prof: [100, 620] },
        props: [
          { id: 'back', asset: '', arrow: 'left', x: 70, y: 560, h: 90, label: 'Back', use: { goto: 0 } },
          { id: 'cat', asset: 'npc_cat', x: 250, y: 650, h: 150, label: 'Sacred cat', look: [L('cat', 'Mrrrow. (This is MY chamber.)')], talk: { say: [L('cat', 'Mrrrow. (Mirrors? I’ve been staring at one for hours.)')] } },
          { id: 'mirror', asset: 'prop_eg_mirror_stand', x: 470, y: 650, h: 230, task: 'eg_sunbeam', label: 'Bronze mirror', look: [L('prof', 'A polished bronze mirror on an adjustable stand. A shaft of sunlight comes through the hole in the ceiling!', 'happy')] },
          { id: 'wall', asset: 'prop_eg_guardwall', x: 790, y: 660, h: 220, deco: true },
          { id: 'periscope', asset: 'prop_eg_periscope', x: 700, y: 660, h: 230, task: 'eg_periscope', label: 'Periscope tube', look: [L('elia', 'A tube with mirrors. What if I could see over that wall?', 'thinking')] },
          { id: 'pharaoh', asset: 'npc_pharaoh', x: 1060, y: 670, h: 330, task: 'eg_pharaoh', label: 'The Pharaoh', look: [L('pharaoh', 'Who dares enter my tomb? And with torches?!')] }
        ]
      }
    ]
  },
  ice: {
    id: 'ice', name: 'Ice Age', subtitle: 'States of Matter', era: 'ice', crystal: 'crystal_blue', music: 'ice', tasks: ['ice_heat', 'ice_thermo', 'ice_melt', 'ice_particles', 'ice_mammoth'],
    portal: { x: 456, y: 250 },
    intro: [
      L('prof', 'Brrrr! The blue crystal landed in the Ice Age and my teeth are chattering!', 'panicked'),
      L('elia', 'Look, the battery is frozen inside that big ice block!', 'surprised'),
      L('prof', 'We need heat! But which things give out heat, and how hot is hot enough?', 'manic')
    ],
    outro: [L('mammoth', 'Trumpety-toot! (The ice is melting! Thank you!)'), L('elia', 'Blue crystal found! Two down!', 'proud')],
    rooms: [
      {
        id: 'ice1', bg: 'bg_ice_cave', floor: [480, 690], music: 'ice', start: { elia: [200, 610], prof: [90, 630] },
        props: [
          { id: 'fire', asset: 'prop_ice_firepit', x: 300, y: 650, h: 190, task: 'ice_heat', label: 'Campfire', look: [L('elia', 'A cosy campfire. Fire is a source of heat!', 'happy')] },
          { id: 'thermo', asset: 'prop_ice_thermometer', x: 600, y: 660, h: 260, task: 'ice_thermo', label: 'Thermometer', look: [L('prof', 'A cave-sized thermometer! Count those little marks carefully.', 'happy')] },
          { id: 'block', asset: 'prop_ice_block', x: 940, y: 670, h: 330, task: 'ice_melt', label: 'Frozen battery', look: [L('elia', 'The battery is stuck deep inside the ice.', 'sad'), L('prof', 'Everything melts at its own temperature. Ice is the easy one!', 'manic')] },
          { id: 'exit', asset: '', arrow: 'right', x: 1200, y: 580, h: 90, label: 'To the frozen lake', use: { goto: 1 } }
        ]
      },
      {
        id: 'ice2', bg: 'bg_ice_lake', floor: [480, 690], music: 'ice', start: { elia: [200, 610], prof: [90, 630] },
        props: [
          { id: 'back', asset: '', arrow: 'left', x: 70, y: 580, h: 90, label: 'Back', use: { goto: 0 } },
          { id: 'spring', asset: 'prop_ice_hotspring', x: 360, y: 660, h: 190, task: 'ice_particles', label: 'Hot spring', look: [L('prof', 'Steaming hot! The particles in there are going wild.', 'manic')] },
          { id: 'mammoth', asset: 'npc_mammoth', x: 900, y: 670, h: 320, task: 'ice_mammoth', label: 'Baby mammoth', look: [L('mammoth', 'Trumpety-toot?')] }
        ]
      }
    ]
  },
  pirate: {
    id: 'pirate', name: 'Pirate Island', subtitle: 'Evaporation & Water Cycle', era: 'pirate', crystal: 'crystal_green', music: 'pirate', tasks: ['pi_washing', 'pi_still', 'pi_salt', 'pi_cycle', 'pi_precip', 'pi_captain'],
    portal: { x: 860, y: 270 },
    intro: [
      L('prof', 'Splendid! The green crystal splashed down on a pirate island!', 'happy'),
      L('elia', 'But we’re stranded with only salty sea water to drink.', 'sad'),
      L('prof', 'And the washing won’t dry. Science to the rescue!', 'manic')
    ],
    outro: [L('captain', 'Arr! Fresh water and dry socks! Take the crystal, me hearties!'), L('elia', 'Green crystal found! Three down!', 'proud')],
    rooms: [
      {
        id: 'pirate1', bg: 'bg_pirate_beach', floor: [470, 690], music: 'pirate', start: { elia: [200, 610], prof: [90, 640] },
        props: [
          { id: 'wash', asset: 'prop_pi_washline', x: 330, y: 640, h: 300, task: 'pi_washing', label: 'Washing line', look: [L('elia', 'These pirate socks have been wet for a week!', 'sad')] },
          { id: 'bowl', asset: 'prop_pi_bowl', x: 620, y: 670, h: 140, task: 'pi_still', label: 'Big bowl', look: [L('prof', 'A bowl, a cup and some plastic sheet… I can make drinking water from seawater!', 'manic')] },
          { id: 'salt', asset: 'prop_pi_salt', x: 820, y: 680, h: 110, task: 'pi_salt', label: 'Pile of salt', look: [L('elia', 'A pile of salt. Where did it come from?', 'thinking')] },
          { id: 'captain', asset: 'npc_captain', x: 1060, y: 680, h: 330, task: 'pi_captain', label: 'Captain Soggybeard', look: [L('captain', 'Arr, who goes there?!')] },
          { id: 'exit', asset: '', arrow: 'right', x: 1200, y: 540, h: 90, label: 'Climb aboard', use: { goto: 1 } }
        ]
      },
      {
        id: 'pirate2', bg: 'bg_pirate_deck', floor: [490, 690], music: 'pirate', start: { elia: [200, 620], prof: [90, 650] },
        props: [
          { id: 'back', asset: '', arrow: 'left', x: 70, y: 580, h: 90, label: 'Back to the beach', use: { goto: 0 } },
          { id: 'tank', asset: 'prop_pi_raintank', x: 400, y: 670, h: 270, task: 'pi_cycle', label: 'Rain barrel', look: [L('elia', 'The rain barrel is bone dry.', 'sad')] },
          { id: 'cloud', asset: 'prop_pi_cloud_storm', x: 880, y: 330, h: 220, task: 'pi_precip', label: 'Storm cloud', float: true, look: [L('prof', 'A storm cloud! What’s falling out of it?', 'confused')] },
          { id: 'parrot', asset: 'npc_parrot', x: 1100, y: 560, h: 160, label: 'Parrot', talk: { say: [L('parrot', 'Squawk! Hail, rain, sleet, snow! Squawk! Water goes round and round!')] }, look: [L('parrot', 'Squawk! Polly wants a weather report!')] }
        ]
      }
    ]
  },
  castle: {
    id: 'castle', name: 'Medieval Castle', subtitle: 'Shadows', era: 'castle', crystal: 'crystal_red', music: 'castle', tasks: ['ca_materials', 'ca_puppet_big', 'ca_puppet_small', 'ca_colour', 'ca_sundial_short', 'ca_sundial_long', 'ca_lux', 'ca_king'],
    portal: { x: 1096, y: 260 },
    intro: [
      L('prof', 'The red crystal is in a medieval castle! King Fussington is hosting a shadow-puppet feast.', 'happy'),
      L('elia', 'But the show is a flop, the window is the wrong colour and the sundial’s broken!', 'surprised'),
      L('prof', 'Shadows, colour and light measurements. This is my specialty!', 'manic')
    ],
    outro: [L('king', 'Splendid! The finest shadow show in the kingdom! Take the crystal!'), L('elia', 'All four crystals! Let’s head home, Professor!', 'proud')],
    rooms: [
      {
        id: 'castle1', bg: 'bg_castle_hall', floor: [470, 690], music: 'castle', start: { elia: [200, 610], prof: [90, 640] },
        props: [
          { id: 'curtain', asset: 'prop_ca_curtain_opaque', x: 210, y: 680, h: 300, task: 'ca_materials', label: 'Curtains & windows', look: [L('prof', 'Curtains and glass. Some stop light, some let it through!', 'happy')] },
          { id: 'theatre', asset: 'prop_ca_theatre', x: 560, y: 650, h: 240, task: 'ca_puppet_big', label: 'Puppet theatre', look: [L('elia', 'A shadow-puppet theatre. The dragon’s shadow is tiny!', 'sad')] },
          { id: 'knight', asset: 'prop_ca_puppet_knight', x: 800, y: 680, h: 200, task: 'ca_puppet_small', label: 'Knight puppet', look: [L('prof', 'A flat cardboard knight. His shadow’s the size of a house!', 'confused')] },
          { id: 'window', asset: 'prop_ca_window_stained', x: 970, y: 680, h: 250, task: 'ca_colour', label: 'Stained glass', look: [L('elia', 'This stained-glass window is meant to be blue, but it’s all wrong!', 'surprised')] },
          { id: 'king', asset: 'npc_king', x: 1130, y: 690, h: 310, task: 'ca_king', label: 'King Fussington', look: [L('king', 'Make it perfect, or no crystal!')] },
          { id: 'exit', asset: '', arrow: 'right', x: 1210, y: 490, h: 80, label: 'To the courtyard', use: { goto: 1 } }
        ]
      },
      {
        id: 'castle2', bg: 'bg_castle_yard', floor: [490, 690], music: 'castle', start: { elia: [200, 620], prof: [90, 650] },
        props: [
          { id: 'back', asset: '', arrow: 'left', x: 70, y: 580, h: 90, label: 'Back to the hall', use: { goto: 0 } },
          { id: 'jester', asset: 'npc_jester', x: 330, y: 690, h: 330, task: 'ca_sundial_long', label: 'Jester', look: [L('jester', 'Oh dear, oh dear. I need a LONG, spooky shadow for my act!')] },
          { id: 'sundial', asset: 'prop_ca_sundial', x: 640, y: 650, h: 230, task: 'ca_sundial_short', label: 'Sundial', look: [L('prof', 'A sundial. Shadows tell the time, if the Sun cooperates.', 'happy')] },
          { id: 'meter', asset: 'prop_ca_lightmeter', x: 960, y: 690, h: 150, task: 'ca_lux', label: 'Light meter', look: [L('elia', 'A light meter! It measures light in lux.', 'happy')] }
        ]
      }
    ]
  }
};

export const FINALE_ROOM: RoomDef = {
  id: 'finale', bg: 'bg_lab_finale', floor: [480, 690], music: 'finale', start: { elia: [320, 610], prof: [200, 640] },
  props: [
    { id: 'machine', asset: 'machine_broken', x: 640, y: 670, h: 400, label: 'Chrono-Wobbler 3000', use: { task: 'finale_test' }, task: 'finale_test',
      look: [L('prof', 'She’s smoking! All four crystals are in, but the final calibration needs a Test Check!', 'panicked')] }
  ]
};

export const CHAPTER_ORDER = ['egypt', 'ice', 'pirate', 'castle'];
