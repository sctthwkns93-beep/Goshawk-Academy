// Content for the English mini games.
// Word Pairs: pairs of words that go together, by pack. Each line: first word|second word.
// Synonyms and antonyms have an easier list (Years 3 and 4) and a harder list (Years 5 and 6). A y2 list is for Year 2.
// Word Swoop: short-answer choice questions from the topic banks (js/content/english/topics.js).
import { nearestYear } from '../../config.js';
import { TOPICS, TOPIC_YEARS } from './topics.js';
import { shuffle } from '../maths/games.js';

const LISTS = {
  synonyms: {
    easy: 'big|large,small|little,happy|glad,fast|quick,begin|start,close|shut,shout|yell,cold|chilly,angry|cross,scared|afraid,finish|end,easy|simple,jump|leap,sad|unhappy',
    hard: 'reluctant|unwilling,obvious|clear,permit|allow,rapid|swift,peculiar|odd,essential|vital,fragile|delicate,enormous|gigantic,vacant|empty,courageous|brave,weary|tired,assist|help,purchase|buy,furious|livid',
  },
  antonyms: {
    easy: 'hot|cold,up|down,early|late,full|empty,wet|dry,heavy|light,strong|weak,tidy|messy,rough|smooth,win|lose,push|pull,always|never,before|after,noisy|quiet',
    hard: 'generous|selfish,expand|shrink,optimistic|pessimistic,transparent|opaque,voluntary|compulsory,accept|refuse,ascend|descend,ancient|modern,include|exclude,victory|defeat,increase|decrease,maximum|minimum,temporary|permanent,frequent|rare',
  },
  contractions: {
    y2: "do not|don't,cannot|can't,I am|I'm,it is|it's,did not|didn't,you are|you're,is not|isn't,we will|we'll,they are|they're,she is|she's",
    easy: "do not|don't,cannot|can't,will not|won't,I am|I'm,they are|they're,we have|we've,it is|it's,she will|she'll,did not|didn't,let us|let's,you are|you're,could have|could've,is not|isn't,they have|they've",
  },
  homophones: {
    y2: 'hear|here,sea|see,son|sun,night|knight,blue|blew,write|right,bee|be,one|won,bear|bare,new|knew',
    easy: 'hear|here,sea|see,son|sun,tail|tale,meet|meat,knight|night,flour|flower,pair|pear,write|right,blue|blew,road|rode,peace|piece,bear|bare,break|brake,whether|weather,mail|male',
  },
};

export const WORD_PAIRS_PACKS = [
  { key: 'synonyms', name: 'Same meaning', instruction: 'Turn over two cards. Find two words that mean the same.' },
  { key: 'antonyms', name: 'Opposites', instruction: 'Turn over two cards. Find two words that are opposites.' },
  { key: 'contractions', name: 'Short forms', instruction: 'Turn over two cards. Match the two words with their short form.' },
  { key: 'homophones', name: 'Sound the same', instruction: 'Turn over two cards. Find two words that sound the same.' },
];

function listFor(pack, yearGroup) {
  const lists = LISTS[pack] || LISTS.synonyms;
  const text = Number(yearGroup) === 2 && lists.y2 ? lists.y2 : Number(yearGroup) >= 5 && lists.hard ? lists.hard : lists.easy;
  return text.split(',').map((p) => p.split('|'));
}

// A board of n pairs for a pack and year group. Each pair: { id, pack, q, a }.
export function wordPairsDeck(pack, yearGroup, n = 6) {
  const key = LISTS[pack] ? pack : 'synonyms';
  return shuffle(listFor(key, yearGroup)).slice(0, n).map(([a, b]) => {
    const [q, ans] = Math.random() < 0.5 ? [a, b] : [b, a];
    return { id: `english.pairs.${key}:${a}=${b}`.replace(/\s+/g, '_'), pack: key, q, a: ans };
  });
}

// Every pack list, for checks.
export function allWordPairs() {
  return Object.entries(LISTS).flatMap(([pack, lists]) => Object.values(lists).map((text) => ({ pack, pairs: text.split(',').map((p) => p.split('|')) })));
}

// ---------- Word Swoop ----------
const SWOOP_MAX = 12; // longest word that fits on a floating shape

// Choice questions with 3 wrong answers where every choice is short (a word or two).
const SWOOP_POOL = new Map(TOPIC_YEARS.map((year) => [year, TOPICS.filter((t) => t.year === year).flatMap((t) => t.lines
  .map((line, i) => ({ topic: t, line, i, band: i < 7 ? 0 : i < 14 ? 1 : 2 }))
  .filter(({ line }) => line.kind === 'C' && line.wrong.length === 3
    && [line.answer, ...line.wrong].every((c) => c.length <= SWOOP_MAX)))]));

export function swoopYear(yearGroup) {
  if (TOPIC_YEARS.includes(yearGroup)) return yearGroup;
  return nearestYear(TOPIC_YEARS, yearGroup);
}

export function swoopPoolSize(year) { return SWOOP_POOL.get(year).length; }

// A Word Swoop question at a level (1 to 10), from the child's year.
export function wordSwoopQuestion(level, yearGroup) {
  const pool = SWOOP_POOL.get(swoopYear(yearGroup));
  const band = level <= 3.5 ? 0 : level <= 6.5 ? 1 : 2;
  const inBand = pool.filter((p) => p.band === band);
  const list = inBand.length ? inBand : pool;
  const { topic, line, i } = list[Math.floor(Math.random() * list.length)];
  return {
    id: `${topic.id}.q${String(i + 1).padStart(2, '0')}`,
    topicId: topic.id,
    prompt: line.prompt,
    say: line.prompt.replace(/_+/g, 'blank'),
    answer: line.answer,
    options: [line.answer, ...line.wrong],
    level: [2, 5, 8][band],
  };
}
