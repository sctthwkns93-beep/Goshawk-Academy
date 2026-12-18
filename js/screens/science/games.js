// Science mini games page, and the settings that turn the shared games into Science ones.
// The games themselves are shared with Maths and English (js/screens/maths/games/).
import { el, show, screen } from '../../ui.js';
import { icon } from '../../icons.js';
import { applyTheme } from '../../themes.js';
import { showSwoopStart } from '../maths/games/swoop.js';
import { showPairsStart } from '../maths/games/pairs.js';
import { showNestStart } from '../maths/games/nest.js';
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
  instruction: { id: 'science.nest.instruction', text: 'Answer right to fly one space. Reach the nest in as few questions as you can!' },
};

// Game settings by subject, for the arcade cabinets in the school rooms (js/screens/world.js).
export const SCIENCE_GAMES = { game_swoop: SCIENCE_SWOOP, game_pairs: SCIENCE_PAIRS, game_nest: SCIENCE_NEST };

export function showScienceGames(child, { onBack }) {
  applyTheme(child.theme);
  const reopen = () => showScienceGames(child, { onBack });
  const games = [
    { name: 'Science Swoop', about: 'Tap the right answer', icon: 'bolt', open: () => showSwoopStart(child, { onBack: reopen, game: SCIENCE_SWOOP }) },
    { name: 'Science Pairs', about: 'Match the pairs', icon: 'star', open: () => showPairsStart(child, { onBack: reopen, game: SCIENCE_PAIRS }) },
    { name: 'Flight to the Nest', about: 'Fly home', icon: 'compass', open: () => showNestStart(child, { onBack: reopen, game: SCIENCE_NEST }) },
  ];
  show(screen({ title: 'Mini games', onBack },
    el('div', { class: 'activity-grid' }, ...games.map((g) => el('button', { class: 'activity-tile', onclick: g.open },
      el('span', { class: 'activity-icon subject-science' }, icon(g.icon)),
      el('span', { class: 'activity-name' }, g.name),
      el('span', { class: 'activity-about' }, g.about))))));
}
