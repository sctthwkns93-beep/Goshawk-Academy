// Saving activity results: topic progress, session history, daily time used and learning days.
// Every step can safely run twice (for example after a dropped connection) without counting twice.
import { supabase } from '../supabase.js';

const RECENT_KEEP = 20;

function check({ data, error }) {
  if (error) throw error;
  return data;
}

// Local date as YYYY-MM-DD (the device's own time zone).
export function localDay(date = new Date()) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// The level a topic starts at when its first ever answers come from a lesson or a game, which do
// not set one themselves: the level just answered if that went well, else the usual starting level.
// (Before 21 Dec 2026 these started at level 1, so a passed lesson still showed as "Working towards"
// and practice began far too easy.)
const FIRST_LEVEL = 3;
function firstLevel(answers) { // [{ c: right or not, l: level }]
  const level = Number(answers[0] && answers[0].l) || 1;
  if (level <= FIRST_LEVEL) return level;
  return answers.filter((r) => r.c).length / answers.length >= 0.8 ? level : FIRST_LEVEL;
}

// Rows saved by that older version are put right as they are read: level 1, although the newest
// answer was to a much harder question.
function repaired(row) {
  const recent = row.recent || [];
  return Number(row.level) === 1 && recent.length && recent[0].l > FIRST_LEVEL ? { ...row, level: firstLevel(recent) } : row;
}

export async function getTopicProgress(childId, subject, topicId) {
  const rows = check(await supabase.from('topic_progress').select('*')
    .eq('child_id', childId).eq('subject', subject).eq('topic_id', topicId).limit(1));
  return rows[0] ? repaired(rows[0]) : null;
}

// Every topic row for a child in a subject, as a Map of topic ID to row.
export async function getAllTopicProgress(childId, subject) {
  const rows = check(await supabase.from('topic_progress').select('topic_id, level, attempts, correct, recent')
    .eq('child_id', childId).eq('subject', subject));
  return new Map(rows.map((r) => [r.topic_id, repaired(r)]));
}

// payload comes from the engine: see buildPayload in js/engine/runner.js
export async function saveActivity(p) {
  await saveTopics(p);
  await saveSession(p);
  if (p.fishingFinds && p.fishingFinds.length) {
    check(await supabase.from('fishing_finds').upsert(
      p.fishingFinds.map((f) => ({ child_id: p.childId, item_id: f.itemId, found_at: f.foundAt })),
      { onConflict: 'child_id,item_id', ignoreDuplicates: true }));
  }
  // A passed lesson (js/data/lessons.js): one badges_earned row the first time, plus the first
  // pass star bonus under a fixed id, so neither can ever be saved twice.
  if (p.lessonPass) {
    check(await supabase.from('badges_earned').upsert(
      { child_id: p.childId, badge_id: p.lessonPass.badgeId, earned_at: p.endedAt || new Date().toISOString() },
      { onConflict: 'child_id,badge_id', ignoreDuplicates: true }));
    const bonus = p.lessonPass.stars;
    if (bonus && bonus.amount > 0) {
      check(await supabase.from('star_transactions').upsert(
        { id: bonus.id, child_id: p.childId, amount: bonus.amount, reason: 'bonus', ref: p.lessonPass.badgeId },
        { onConflict: 'id', ignoreDuplicates: true }));
    }
  }
  // Extra one-off bonuses with fixed ids (today's lessons done), so a retry never pays twice.
  for (const b of p.extraStars || []) {
    if (b && b.amount > 0) {
      check(await supabase.from('star_transactions').upsert(
        { id: b.id, child_id: p.childId, amount: b.amount, reason: 'bonus', ref: b.ref },
        { onConflict: 'id', ignoreDuplicates: true }));
    }
  }
  if (p.finished && p.results.length) {
    check(await supabase.from('activity_days')
      .upsert({ child_id: p.childId, day: p.day }, { onConflict: 'child_id,day', ignoreDuplicates: true }));
  }
  if (p.stars && p.stars.amount > 0) {
    check(await supabase.from('star_transactions').upsert(
      { id: p.stars.id, child_id: p.childId, amount: p.stars.amount, reason: 'activity', ref: p.sessionId },
      { onConflict: 'id', ignoreDuplicates: true }));
  }
  await recountDay(p.childId, p.day);
}

async function saveTopics(p) {
  const byTopic = new Map();
  p.results.forEach((r) => {
    if (!byTopic.has(r.topicId)) byTopic.set(r.topicId, []);
    byTopic.get(r.topicId).push(r);
  });

  for (const [topicId, results] of byTopic) {
    const row = await getTopicProgress(p.childId, p.subject, topicId);
    const recent = row ? row.recent || [] : [];
    // Already saved from this session (a retry): skip.
    if (recent.some((r) => r.s === p.sessionId)) continue;

    const attempts = (row ? row.attempts : 0) + results.length;
    const correct = (row ? row.correct : 0) + results.filter((r) => r.correct).length;
    const newTime = results.reduce((n, r) => n + r.timeMs, 0);
    const oldTime = row && row.avg_time_ms ? row.avg_time_ms * row.attempts : 0;
    const newest = results.slice().reverse().map((r) => ({
      c: r.correct ? 1 : 0, l: r.level, t: r.timeMs, s: p.sessionId,
      ...(r.kind ? { k: r.kind, a: r.attempts } : {}),
    }));

    check(await supabase.from('topic_progress').upsert({
      child_id: p.childId,
      subject: p.subject,
      topic_id: topicId,
      level: p.levels[topicId] ?? (row ? row.level : firstLevel(newest)),
      attempts,
      correct,
      avg_time_ms: Math.round((oldTime + newTime) / attempts),
      recent: [...newest, ...recent].slice(0, RECENT_KEEP),
      updated_at: new Date().toISOString(),
    }, { onConflict: 'child_id,subject,topic_id' }));
  }
}

async function saveSession(p) {
  check(await supabase.from('sessions').upsert({
    id: p.sessionId,
    child_id: p.childId,
    subject: p.subject,
    activity: p.activity,
    topic_id: p.topicId,
    started_at: p.startedAt,
    ended_at: p.endedAt,
    duration_seconds: p.durationSeconds,
    questions: p.results.length,
    correct: p.results.filter((r) => r.correct).length,
    details: { ...(p.details || {}), mode: p.mode, finished: p.finished, answers: p.results },
  }, { onConflict: 'id', ignoreDuplicates: true }));
}

// Daily time used = total of that day's sessions, so it can never be counted twice.
async function recountDay(childId, day) {
  const [y, m, d] = day.split('-').map(Number);
  const from = new Date(y, m - 1, d);
  const to = new Date(y, m - 1, d + 1);
  const rows = check(await supabase.from('sessions').select('duration_seconds')
    .eq('child_id', childId).gte('started_at', from.toISOString()).lt('started_at', to.toISOString()));
  const seconds = rows.reduce((n, r) => n + r.duration_seconds, 0);
  check(await supabase.from('daily_usage').upsert(
    { child_id: childId, day, seconds, updated_at: new Date().toISOString() },
    { onConflict: 'child_id,day' }));
}

// Best number right in finished sessions of an activity, optionally for one setting.
// Returns 0 when there is none yet, or null if it cannot be loaded (for example offline).
export async function getBestScore({ childId, activity, topicId, setting }) {
  try {
    let query = supabase.from('sessions').select('correct')
      .eq('child_id', childId).eq('activity', activity).eq('details->>finished', 'true');
    if (topicId) query = query.eq('topic_id', topicId);
    if (setting) query = query.eq('details->>setting', setting);
    const rows = check(await query.order('correct', { ascending: false }).limit(1));
    return rows[0] ? rows[0].correct : 0;
  } catch {
    return null;
  }
}

// Memory Pairs: fewest turns in a finished game with this pack.
// Returns 0 when there is none yet, or null if it cannot be loaded (for example offline).
export async function getFewestTurns({ childId, pack, activity = 'game_pairs' }) {
  try {
    const rows = check(await supabase.from('sessions').select('turns:details->>turns')
      .eq('child_id', childId).eq('activity', activity).eq('details->>finished', 'true').eq('details->>pack', pack));
    const turns = rows.map((r) => Number(r.turns)).filter((t) => t > 0);
    return turns.length ? Math.min(...turns) : 0;
  } catch {
    return null;
  }
}

// Flight to the Nest: best finished game (fewest questions, then quickest).
// Returns { questions, seconds }, 0 when there is none yet, or null if it cannot be loaded.
export async function getNestBest({ childId, activity = 'game_nest' }) {
  try {
    const rows = check(await supabase.from('sessions').select('questions, seconds:details->>seconds')
      .eq('child_id', childId).eq('activity', activity).eq('details->>finished', 'true'));
    const games = rows.map((r) => ({ questions: Number(r.questions), seconds: Number(r.seconds) }))
      .filter((g) => g.questions > 0 && g.seconds >= 0)
      .sort((a, b) => a.questions - b.questions || a.seconds - b.seconds);
    return games[0] || 0;
  } catch {
    return null;
  }
}
