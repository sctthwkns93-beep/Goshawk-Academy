// The settings that turn the shared Maths games into English ones (arcade cabinets in the English room).
// The games themselves are shared with Maths (js/screens/maths/games/).
import * as ENGLISH_TOPICS from '../../content/english/topics.js';
import { WORD_PAIRS_PACKS, wordPairsDeck, wordSwoopQuestion } from '../../content/english/games.js';
import { SWOOP_BOARD, PAIRS_BOARD, NEST_BOARD } from '../../data/practice-boards.js';

export const ENGLISH_SWOOP = {
  title: 'Word Swoop',
  lead: 'Words float across the sky. Tap the right one before it floats away!',
  activity: 'english_game_swoop',
  board: SWOOP_BOARD,
  subject: 'english',
  topic: 'english.games.swoop',
  levelTopics: ['english.games.swoop'],
  question: (level, child) => wordSwoopQuestion(level, child.year_group),
  same: (a, b) => a === b,
  skyClass: 'swoop-words',
};

export const ENGLISH_PAIRS = {
  title: 'Word Pairs',
  lead: 'Turn over two cards. Find the words that go together. The fewer turns, the more stars!',
  activity: 'english_game_pairs',
  board: PAIRS_BOARD,
  subject: 'english',
  topic: 'english.games.pairs',
  rememberKey: 'wordpairs',
  packs: WORD_PAIRS_PACKS,
  instruction: (pack) => {
    const p = WORD_PAIRS_PACKS.find((x) => x.key === pack) || WORD_PAIRS_PACKS[0];
    return { id: `english.pairs.${p.key}.instruction`, text: p.instruction };
  },
  deck: wordPairsDeck,
  say: (text) => text,
};

export const ENGLISH_NEST = {
  title: 'Flight to the Nest',
  activity: 'english_game_nest',
  board: NEST_BOARD,
  subject: 'english',
  content: ENGLISH_TOPICS,
  instruction: { id: 'english.nest.instruction', text: 'Answer right to move one space. Reach the nest in as few questions as you can!' },
};
