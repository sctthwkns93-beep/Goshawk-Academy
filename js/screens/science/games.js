// The settings that turn the shared games into Science ones (arcade cabinets in the Science room).
// The games themselves are shared with Maths and English (js/screens/maths/games/).
import * as SCIENCE_TOPICS from '../../content/science/topics.js';
import { SCIENCE_PAIRS_PACKS, sciencePairsDeck, scienceSwoopQuestion } from '../../content/science/games.js';

export const SCIENCE_SWOOP = {
  title: 'Science Swoop',
  lead: 'Answers float across the sky. Tap the right one before it floats away!',
  activity: 'science_game_swoop',
  subject: 'science',
  topic: 'science.games.swoop',
  levelTopics: ['science.games.swoop'],
  question: (level, child) => scienceSwoopQuestion(level, child.year_group),
  same: (a, b) => a === b,
  skyClass: 'swoop-words swoop-science',
};

export const SCIENCE_PAIRS = {
  title: 'Science Pairs',
  lead: 'Turn over two cards. Find the two that go together. The fewer turns, the more stars!',
  activity: 'science_game_pairs',
  subject: 'science',
  topic: 'science.games.pairs',
  rememberKey: 'sciencepairs',
  packs: SCIENCE_PAIRS_PACKS,
  instruction: (pack) => {
    const p = SCIENCE_PAIRS_PACKS.find((x) => x.key === pack) || SCIENCE_PAIRS_PACKS[0];
    return { id: `science.pairs.${p.key}.instruction`, text: p.instruction };
  },
  deck: sciencePairsDeck,
  say: (text) => text,
};

export const SCIENCE_NEST = {
  title: 'Flight to the Nest',
  activity: 'science_game_nest',
  subject: 'science',
  content: SCIENCE_TOPICS,
  instruction: { id: 'science.nest.instruction', text: 'Answer right to move one space. Reach the nest in as few questions as you can!' },
};

// Game settings by subject, for the arcade cabinets in the school rooms (js/screens/world.js).
export const SCIENCE_GAMES = { game_swoop: SCIENCE_SWOOP, game_pairs: SCIENCE_PAIRS, game_nest: SCIENCE_NEST };
