// The Time Machine's words and lists (project docs app/cave-design.md and app/time-dig-levels.md).

// The eras, in the order they are played: each one is further back in time. open: it can be visited, once the boss
// before it is beaten. trial: only the Tester can go there, while Scott tries it out.
// Always ten, newest to oldest (Scott, 28 Dec 2026): each has its own box in the museum, in this order.
export const ERAS = [
  { id: 'victorians', name: 'Victorians', ago: 'About 150 years ago', open: true },
  { id: 'tudors', name: 'Tudors', ago: 'About 500 years ago', open: true },
  { id: 'vikings', name: 'Vikings', ago: 'About 1,100 years ago', open: true },
  { id: 'saxons', name: 'Anglo-Saxons', ago: 'About 1,400 years ago', open: true },
  { id: 'romans', name: 'Romans', ago: 'About 1,900 years ago', open: true },
  { id: 'greeks', name: 'Ancient Greece', ago: 'About 2,500 years ago', trial: true },
  { id: 'egypt', name: 'Ancient Egypt', ago: 'About 3,300 years ago', trial: true },
  { id: 'stone_age', name: 'Stone Age', ago: 'About 5,000 years ago', trial: true },
  { id: 'ice_age', name: 'Ice Age', ago: 'About 20,000 years ago', trial: true },
  { id: 'dinosaurs', name: 'Dinosaurs', ago: 'About 67 million years ago', trial: true },
];

// The chest, open chest or scroll: one set of pictures for every era, the Roman one (Scott, 30 Dec 2026).
export const pieceOf = (name) => `rom_${name}`;

// Each era's boss: its name, its picture (also its figure in the museum), and what is said as the fight begins.
export const BOSS_WORDS = {
  victorians: { name: 'the Grumpy Steam Engine', picture: 'vic_steam_engine', start: ['The Grumpy Steam Engine!', 'Get out of the way when its lamps flash. When it is stuck in the wall, swing!'] },
  tudors: { name: 'the Clanking Knight', picture: 'tud_knight', start: ['The Clanking Knight!', 'Get off the red lane before he charges down it. When he hits the wall and sees stars, swing!'] },
  vikings: { name: 'the Dragon Prow', picture: 'vik_prow', start: ['The Dragon Prow!', 'It rows after you, so lead it on to the sandbank. When it is stuck, swing! Step back if a red ring shows.'] },
  saxons: { name: 'Grendel', picture: 'sax_grendel', start: ['Grendel!', 'He hates noise! Wait by the bell until he is close and it glows, then swing at it. While he covers his ears, swing at him! Step out of any red ring.'] },
  romans: { name: 'the Tortoise', picture: 'rom_tortoise', start: ['The Tortoise!', 'Keep away while the shields are marching. When the soldiers stop and peep out, swing!'] },
  greeks: { name: 'the Wooden Horse', picture: 'grk_horse', start: ['The Wooden Horse!', 'It only rolls in straight lines, and its track shows first, so step off it. When a wheel comes loose, swing!'] },
  egypt: { name: 'the Sleepy Sphinx', picture: 'egy_sphinx', start: ['The Sleepy Sphinx!', 'It sends waves of sand, so stand in the gap with the green edges. Step back if the sand glows red. When it yawns, swing!'] },
  stone_age: { name: 'the Walking Stone', picture: 'stn_walker', start: ['The Walking Stone!', 'Step off the red circle before it lands, then keep off the cracks that open in the ground. When it wobbles, swing!'] },
  ice_age: { name: 'the Woolly Cave Bear', picture: 'ice_bear', start: ['The Woolly Cave Bear!', 'Stand behind a blue ring so the bear walks on to it. When it rears up, get out of the red circle! An icicle drops on its head, and then you can swing.'] },
  dinosaurs: { name: 'the T. rex', picture: 'din_rex', start: ['The T. rex!', 'Keep a mud pool between you and the T. rex. When it roars, step off the red lane! If it runs into the mud it gets stuck, and then you can swing.'] },
};

export const DIG_WORDS = {
  machine: ['The time machine', 'Where in time would you like to go?'],
  go: 'Go',
  soon: 'Coming soon',
  beatFirst: (era) => `Beat ${era}`,
  chestEmpty: ['An empty chest', 'You have already opened this one.'],
  chestLocked: ['A locked chest', 'It will not open again on this visit.'],
  sealed: ['The hatch is sealed', 'There is a keyhole in the lid, shaped like an hourglass. The key is a golden hourglass, hidden somewhere in the school today. Find it to open the hatch.'],
  sum: ['You spotted the golden hourglass!', 'It will only come loose for someone who knows their times tables. You get one try!'],
  fled: ['The hourglass has vanished!', 'It has a new hiding place in the school. Can you find it again?'],
  feather: ['You found the golden hourglass!', 'It is the key to the hatch in the hall. Take it there to open the lid.'],
  hatch: ['The hatch swings open!', 'The golden hourglass fits the keyhole perfectly. The hatch will seal itself again at midnight.'],
  out: ['Out of lives!', 'You are safe and sound, back in the Old History Room.'],
  floor: (n) => `Floor ${n}`,
  firstRun: ['Down you go!', 'A way down is hidden on every floor. Break things and beat enemies until you find it, then step on to go deeper. How far can you get?'],
  checkpoint: ['Checkpoint!', 'You have reached floor 5. If you run out of lives, you can start from here next time.'],
  below: ['The way down is open', 'You can step on the hatch to go deeper and beat your record, or go home through the time machine. Next time you will start from floor 1.'],
  goHome: 'Go home',
  timeUp: 'The time machine has brought you home.',
  museum: ['The museum', 'Beat a boss and its figure goes on show. Then tap the figure to take its quiz, and turn the box gold!'],
  relics: 'Relics',
};
