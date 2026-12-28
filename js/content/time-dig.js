// The Time Dig's words and lists (project docs app/cave-design.md and app/time-dig-levels.md).

// The eras, in the order they are played: each one is further back in time. open: it can be visited, once the boss
// before it is beaten. trial: only the Tester can go there, while Scott tries it out.
export const ERAS = [
  { id: 'victorians', name: 'Victorians', ago: 'About 150 years ago', open: true },
  { id: 'romans', name: 'Romans', ago: 'About 1,900 years ago', trial: true },
  { id: 'egypt', name: 'Ancient Egypt', ago: 'About 3,300 years ago' },
  { id: 'stone_age', name: 'Stone Age', ago: 'About 5,000 years ago' },
  { id: 'ice_age', name: 'Ice Age', ago: 'About 20,000 years ago' },
  { id: 'dinosaurs', name: 'Dinosaurs', ago: 'About 67 million years ago' },
];

// The chest, open chest or scroll that goes with a relic, from the same era's pictures (vic_, rom_).
export const pieceOf = (relic, name) => `${relic.picture.split('_')[0]}_${name}`;

// Each era's boss: its name, and what is said as the fight begins.
export const BOSS_WORDS = {
  victorians: { name: 'the Grumpy Steam Engine', start: ['The Grumpy Steam Engine!', 'Get out of the way when its lamps flash. When it is stuck in the wall, swing!'] },
  romans: { name: 'the Tortoise', start: ['The Tortoise!', 'Keep away while the shields are marching. When the soldiers stop and peep out, swing!'] },
};

export const DIG_WORDS = {
  machine: ['The time machine', 'Where in time would you like to go?'],
  go: 'Go',
  locked: 'Locked',
  chestEmpty: ['An empty chest', 'You have already opened this one.'],
  chestLocked: ['A locked chest', 'It will not open again on this visit.'],
  sealed: ['The hatch is sealed', 'There is a keyhole in the lid, shaped like a feather. The key is a golden feather, hidden somewhere in the school today. Find it to open the hatch.'],
  sum: ['You spotted the golden feather!', 'It will only come loose for someone who knows their times tables. You get one try!'],
  fled: ['The feather has fluttered away!', 'It has a new hiding place in the school. Can you find it again?'],
  feather: ['You found the golden feather!', 'It is the key to the hatch in the hall. Take it there to open the lid.'],
  hatch: ['The hatch swings open!', 'The golden feather fits the keyhole perfectly. The hatch will seal itself again at midnight.'],
  out: ['Out of lives!', 'You are safe and sound, back in the Old History Room.'],
  floor: (n) => `Floor ${n}`,
  firstRun: ['Down you go!', 'A way down is hidden on every floor. Break things and beat enemies until you find it, then step on to go deeper. How far can you get?'],
  checkpoint: ['Checkpoint!', 'You have reached floor 5. If you run out of lives, you can start from here next time.'],
  below: ['The way down is open', 'You can step on the hatch to go deeper and beat your record, or go home through the time machine. Next time you will start from floor 1.'],
  goHome: 'Go home',
  timeUp: 'The time machine has brought you home.',
  museum: ['The museum', 'The relics you find will go on show here.'],
  shop: ['The shop', 'Tools and gear will be sold here for the coins you find on your digs.'],
};
