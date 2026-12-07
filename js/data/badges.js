// Milestone badges shown on the Badges page. Example list for now; the full list is agreed in Phase 7.
// Badges are awarded from Phase 7 onwards.
//
// id       unique and never changed once in use (saved in the database), section.name style
// section  overall, english, maths or science (sets the badge colour and heading)
// name     shown to the child
// how      how to earn it, shown on locked badges
// icon     star, trophy, flame, medal, target, crown, bolt, compass or rocket
// art      optional picture file in img/badges/ to replace the drawn icon later

export const BADGE_SECTIONS = [
  { key: 'overall', name: 'Goshawk Academy' },
  { key: 'maths', name: 'Maths' },
  { key: 'english', name: 'English' },
  { key: 'science', name: 'Science' },
];

export const BADGES = [
  { id: 'overall.first_activity', section: 'overall', name: 'First flight', how: 'Finish your first activity', icon: 'rocket' },
  { id: 'overall.streak_3', section: 'overall', name: 'On a roll', how: 'Learn 3 days in a row', icon: 'flame' },
  { id: 'overall.streak_7', section: 'overall', name: 'Week of wings', how: 'Learn 7 days in a row', icon: 'flame' },
  { id: 'overall.stars_100', section: 'overall', name: 'Star collector', how: 'Earn 100 stars', icon: 'star' },
  { id: 'overall.all_subjects', section: 'overall', name: 'All-rounder', how: 'Try English, Maths and Science', icon: 'compass' },
  { id: 'maths.first_quiz', section: 'maths', name: 'Number cruncher', how: 'Finish your first maths quiz', icon: 'bolt' },
  { id: 'maths.mtc.full_marks', section: 'maths', name: 'Times tables champion', how: 'Get 25 out of 25 in the times tables check', icon: 'trophy' },
  { id: 'maths.topic_master', section: 'maths', name: 'Maths master', how: 'Master a maths topic', icon: 'crown' },
  { id: 'english.first_activity', section: 'english', name: 'Word explorer', how: 'Finish your first English activity', icon: 'medal' },
  { id: 'english.spelling_10', section: 'english', name: 'Super speller', how: 'Spell 10 words right in a row', icon: 'target' },
  { id: 'science.first_activity', section: 'science', name: 'Curious mind', how: 'Finish your first science activity', icon: 'medal' },
  { id: 'science.topic_master', section: 'science', name: 'Science star', how: 'Master a science topic', icon: 'star' },
];
