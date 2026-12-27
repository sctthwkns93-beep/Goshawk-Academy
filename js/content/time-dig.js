// The Time Dig's words and lists (project docs app/cave-design.md and app/time-dig-levels.md).

// The eras, in the order they are played: each one is further back in time. open: it can be visited.
export const ERAS = [
  { id: 'victorians', name: 'Victorians', ago: 'About 150 years ago', open: true },
  { id: 'romans', name: 'Romans', ago: 'About 1,900 years ago' },
  { id: 'egypt', name: 'Ancient Egypt', ago: 'About 3,300 years ago' },
  { id: 'ice_age', name: 'Ice Age', ago: 'About 20,000 years ago' },
  { id: 'dinosaurs', name: 'Dinosaurs', ago: 'About 67 million years ago' },
];

export const DIG_WORDS = {
  machine: ['The time machine', 'Where in time would you like to go?'],
  go: 'Go',
  locked: 'Locked',
  gate: ['A locked gate', 'Something is huffing and puffing behind the bars. Find all 5 relics to open the gate.'],
  gateReady: ['The gate is rattling!', 'You have found all 5 relics. Something big is waking up behind the bars, but it is not ready for you yet.'],
  chestEmpty: ['An empty chest', 'You have already opened this one.'],
  chestLocked: ['A locked chest', 'It will not open again on this visit.'],
  out: ['Out of puff!', 'You are safe and sound, back in the Old History Room.'],
  timeUp: 'The time machine has brought you home.',
  museum: ['The museum', 'The relics you find will go on show here.'],
  shop: ['The shop', 'Tools and gear will be sold here for the coins you find on your digs.'],
};
