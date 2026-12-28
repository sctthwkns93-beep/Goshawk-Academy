// Data for the parent area: session history and best scores for one child.
// Only small fields are read (never the full list of answers), so it stays quick.
import { supabase } from '../supabase.js';
import { allRows } from './rows.js';
import { LESSON_SUBJECTS } from './lesson-subjects.js';
import { findTopic } from '../content/maths/topics/index.js';
import { findTopic as findEnglishTopic } from '../content/english/topics.js';
import { SCIENCE_PAIRS_PACKS } from '../content/science/games.js';
import { findTopic as findScienceTopic, UNITS as SCIENCE_UNITS } from '../content/science/topics.js';
import { findPassage } from '../content/english/reading.js';
import { WORD_PAIRS_PACKS } from '../content/english/games.js';
import { QUICKFIRE_TYPES } from '../content/maths/quickfire.js';
import { PAIRS_PACKS } from '../content/maths/games.js';

const FIELDS = 'id, subject, activity, topic_id, started_at, duration_seconds, questions, correct, '
  + 'finished:details->>finished, table:details->>table, qtype:details->>qtype, pack:details->>pack, '
  + 'turns:details->>turns, seconds:details->>seconds, score:details->>score, passage:details->>passage, '
  + 'fish:details->>fish, supplies:details->>supplies, qotd_right:details->>correct';

function check({ data, error }) {
  if (error) throw error;
  return data;
}

// Sessions that started between from (inclusive) and to (exclusive), newest first.
export async function getSessions(childId, { from, to }) {
  const rows = check(await supabase.from('sessions').select(FIELDS)
    .eq('child_id', childId).gte('started_at', from.toISOString()).lt('started_at', to.toISOString())
    .order('started_at', { ascending: false }));
  return rows.map((r) => ({ ...r, finished: String(r.finished) === 'true' }));
}

// Is there anything older than this date? (for the "Show older" button)
export async function hasOlderSessions(childId, before) {
  const rows = check(await supabase.from('sessions').select('id')
    .eq('child_id', childId).lt('started_at', before.toISOString()).limit(1));
  return rows.length > 0;
}

// Best scores across every finished session (for the progress highlights).
export async function getHighlights(childId) {
  const rows = await allRows(() => supabase.from('sessions')
    .select('activity, topic_id, questions, correct, finished:details->>finished, turns:details->>turns, seconds:details->>seconds, table:details->>table, passage:details->>passage')
    .eq('child_id', childId).neq('subject', 'plaza').eq('details->>finished', 'true'));
  const of = (activity) => rows.filter((r) => r.activity === activity);
  const most = (list) => (list.length ? Math.max(...list.map((r) => r.correct)) : null);
  const nestOf = (activity) => of(activity).map((r) => ({ q: Number(r.questions), s: Number(r.seconds) || 0 })).sort((a, b) => a.q - b.q || a.s - b.s)[0] || null;
  const turnsOf = (activity) => { const t = of(activity).map((r) => Number(r.turns)).filter((n) => n > 0); return t.length ? Math.min(...t) : null; };
  const nest = nestOf('game_nest');
  return {
    activities: rows.length,
    quickfire: most(of('quickfire')),
    mtc: most(of('mtc')),
    tables: new Set(of('tables_practice').map((r) => String(r.table)).filter((t) => t && t !== 'null')).size,
    swoop: most(of('game_swoop')),
    pairs: turnsOf('game_pairs'),
    nest,
    english: {
      quickfire: most(of('english_quickfire')),
      spellingTest: most(of('english_spelling_test')),
      passages: new Set([...of('english_reading'), ...of('english_lesson')].map((r) => r.passage).filter(Boolean)).size,
      swoop: most(of('english_game_swoop')),
      pairs: turnsOf('english_game_pairs'),
      nest: nestOf('english_game_nest'),
    },
    science: {
      quickfire: most(of('science_quickfire')),
      // Sort it units with a perfect round (10 out of 10), across both years.
      sortPerfect: new Set(of('science_sort').filter((r) => r.correct >= 10).map((r) => r.topic_id).filter(Boolean)).size,
      swoop: most(of('science_game_swoop')),
      pairs: turnsOf('science_game_pairs'),
      nest: nestOf('science_game_nest'),
    },
  };
}

// ---------- Wording for the history list ----------

const NAMES = {
  quickfire: 'Quick-fire',
  mtc: 'Times tables check',
  tables_practice: 'Practise a table',
  practice: 'Topic practice',
  mixed_practice: 'Mixed practice',
  word_problems: 'Word problems',
  game_swoop: 'Goshawk Swoop',
  game_pairs: 'Memory Pairs',
  game_nest: 'Flight to the Nest',
  game_fishing: 'Fishing',
  game_racer: 'Times tables racer',
  game_letters: 'Letter Rain',
  game_lab: 'Lab Rush',
  game_bear: 'Flappy Bear',
  game_dash: 'Corridor Dash',
  game_lost: 'Lost Property',
  game_climb: 'Treehouse Climb',
  game_dig: 'Time Machine',
  game_trip: 'Geography trip',
  english_quickfire: 'English quick-fire',
  science_quickfire: 'Science quick-fire',
  qotd: 'Maths question of the day',
  science_qotd: 'Science question of the day',
  english_qotd: 'English question of the day',
  science_practice: 'Science topic practice',
  science_mixed_practice: 'Science mixed practice',
  science_sort: 'Science Sort it',
  science_game_swoop: 'Science Swoop',
  science_game_pairs: 'Science Pairs',
  science_game_nest: 'Flight to the Nest (Science)',
  english_practice: 'English topic practice',
  english_mixed_practice: 'English mixed practice',
  english_reading: 'Reading',
  english_game_swoop: 'Word Swoop',
  english_game_pairs: 'Word Pairs',
  english_game_nest: 'Flight to the Nest (English)',
  english_spelling_practice: 'Spelling practice',
  english_spelling_test: 'Spelling test',
  english_spelling_tricky: 'Tricky words',
};

export function activityName(s) {
  const lesson = Object.values(LESSON_SUBJECTS).find((x) => x.activity === s.activity);
  if (lesson) {
    const topic = lesson.findTopic(s.topic_id);
    return topic ? `${lesson.name} lesson: ${topic.name}` : `${lesson.name} lesson`;
  }
  const base = NAMES[s.activity] || s.activity;
  if (s.activity === 'practice' && s.topic_id) {
    const topic = findTopic(s.topic_id);
    return topic ? topic.name : base;
  }
  if (s.activity === 'english_practice' && s.topic_id) {
    const topic = findEnglishTopic(s.topic_id);
    return topic ? topic.name : base;
  }
  if (s.activity === 'science_practice' && s.topic_id) {
    const topic = findScienceTopic(s.topic_id);
    return topic ? topic.name : base;
  }
  if (s.activity === 'science_quickfire' && s.qtype) {
    const unit = SCIENCE_UNITS.find((u) => u.key === s.qtype);
    return unit ? `${base}: ${unit.short.toLowerCase()}` : base;
  }
  if (s.activity === 'science_sort' && s.topic_id) {
    const key = String(s.topic_id).split('.').pop();
    const unit = SCIENCE_UNITS.find((u) => u.key === key);
    const short = unit && String(s.topic_id).includes('.y5.') && unit.y5 ? unit.y5.short : unit && unit.short;
    return short ? `${base}: ${short.toLowerCase()}` : base;
  }
  if (s.activity === 'english_reading' && s.passage) {
    const passage = findPassage(s.passage);
    return passage ? `${base}: ${passage.title}` : base;
  }
  if (s.activity === 'tables_practice' && s.table && s.table !== 'null') return `${s.table} times table`;
  if (s.activity === 'quickfire' && s.qtype) {
    const type = QUICKFIRE_TYPES.find((t) => t.key === s.qtype);
    return type && type.key !== 'mixed' ? `${base}: ${type.name.toLowerCase()}` : base;
  }
  if (s.activity === 'english_game_pairs' && s.pack) {
    const pack = WORD_PAIRS_PACKS.find((p) => p.key === s.pack);
    return pack ? `${base}: ${pack.name.toLowerCase()}` : base;
  }
  if (s.activity === 'science_game_pairs' && s.pack) {
    const pack = SCIENCE_PAIRS_PACKS.find((p) => p.key === s.pack);
    return pack ? `${base}: ${pack.name.toLowerCase()}` : base;
  }
  if (s.activity === 'game_pairs' && s.pack) {
    const pack = PAIRS_PACKS.find((p) => p.key === s.pack);
    return pack ? `${base}: ${pack.name.toLowerCase()}` : base;
  }
  return base;
}

export function minutesText(seconds) {
  const s = Number(seconds) || 0;
  if (s < 60) return 'under 1 min';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} hr ${m % 60} min`;
}

function clock(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// The result for one session, in the way that suits that activity.
export function scoreText(s) {
  // English games use the same wording as the Maths ones.
  const a = String(s.activity).replace(/^(english|science)_(?=game_)/, '').replace(/^english_/, '');
  if (a === 'game_swoop' || a === 'quickfire' || a === 'english_quickfire' || a === 'science_quickfire') return `${s.correct} right`;
  if (a === 'game_pairs') return s.finished ? `${s.turns} turns` : `${s.correct} of 6 pairs`;
  if (a === 'game_climb') return `${s.score || 0} m`;
  if (a === 'game_bear') return `${s.score || 0} ${Number(s.score) === 1 ? 'tree' : 'trees'}`;
  if (a === 'game_letters' || a === 'game_lab' || a === 'game_dash') return `${s.score || 0} ${Number(s.score) === 1 ? 'point' : 'points'}`;
  if (a === 'game_racer' || a === 'game_lost') return s.finished === 'true' || s.finished === true ? `Finished in ${Number(s.seconds).toFixed(1)} s` : 'Stopped early';
  if (a === 'game_fishing') return `${s.fish || 0} fish${Number(s.supplies) > 0 ? `, ${s.supplies} new ${Number(s.supplies) === 1 ? 'supply' : 'supplies'}` : ''}`;
  // Question of the day (Maths 'qotd', Science 'science_qotd', English 'english_qotd'): one question, right or not.
  if (a === 'qotd' || a === 'science_qotd' || a === 'english_qotd') return String(s.qotd_right) === 'true' ? 'Right' : 'Not this time';
  if (a === 'game_nest') return s.finished ? `${s.questions} questions in ${clock(s.seconds)}` : `${s.correct} of 15 spaces`;
  return `${s.correct} of ${s.questions}`;
}
