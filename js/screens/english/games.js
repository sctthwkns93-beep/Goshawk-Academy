// English mini games page, and the settings that turn the Maths games into English ones.
// The games themselves are shared with Maths (js/screens/maths/games/).
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showSwoopStart } from '../maths/games/swoop.js';
import { showPairsStart } from '../maths/games/pairs.js';
import { showNestStart } from '../maths/games/nest.js';
import * as ENGLISH_TOPICS from '../../content/english/topics.js';
import { WORD_PAIRS_PACKS, wordPairsDeck, wordSwoopQuestion } from '../../content/english/games.js';

export const ENGLISH_SWOOP = {
  title: 'Word Swoop',
  lead: 'Words float across the sky. Tap the right one before it floats away!',
  activity: 'english_game_swoop',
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
  subject: 'english',
  content: ENGLISH_TOPICS,
  instruction: { id: 'english.nest.instruction', text: 'Answer right to fly one space. Reach the nest in as few questions as you can!' },
};

export function showEnglishGames(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showEnglishGames(child, { onBack });
  const games = [
    { name: 'Word Swoop', about: 'Tap the right word', icon: 'bolt', open: () => showSwoopStart(child, { onBack: reopen, game: ENGLISH_SWOOP }) },
    { name: 'Word Pairs', about: 'Match the words', icon: 'star', open: () => showPairsStart(child, { onBack: reopen, game: ENGLISH_PAIRS }) },
    { name: 'Flight to the Nest', about: 'Fly home', icon: 'compass', open: () => showNestStart(child, { onBack: reopen, game: ENGLISH_NEST }) },
  ];
  show(screen({ title: 'Mini games', onBack },
    el('div', { class: 'activity-grid' }, ...games.map((g) => el('button', { class: 'activity-tile', onclick: g.open },
      el('span', { class: 'activity-icon subject-english' }, icon(g.icon)),
      el('span', { class: 'activity-name' }, g.name),
      el('span', { class: 'activity-about' }, g.about))))));
}
