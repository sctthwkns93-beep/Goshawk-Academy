// Milestone badges shown in the trophy room cases and awarded automatically.
//
// id       unique and never changed once in use (saved in the database), section.name style
// section  overall, english, maths, science or dig (Time Machine; sets the badge colour)
// name     shown to the child
// how      how to earn it, shown on locked badges
// icon     star, trophy, flame, medal, target, crown, bolt, compass, rocket, check or book
// art      optional picture file in img/badges/ to replace the drawn icon later
// when     rule for earning it, using the child's numbers (see js/data/badge-check.js).

export const BADGES = [
  // Overall
  { id: 'overall.first_activity', section: 'overall', name: 'First flight', how: 'Finish your first activity', icon: 'rocket', when: (s) => s.finished >= 1 },
  { id: 'overall.week_3', section: 'overall', name: 'Busy bird', how: 'Learn on 3 days in one week', icon: 'flame', when: (s) => s.bestWeek >= 3 },
  { id: 'overall.week_5', section: 'overall', name: 'Super week', how: 'Learn on 5 days in one week', icon: 'flame', when: (s) => s.bestWeek >= 5 },
  { id: 'overall.week_7', section: 'overall', name: 'Every single day', how: 'Learn on all 7 days of a week', icon: 'flame', when: (s) => s.bestWeek >= 7 },
  { id: 'overall.good_weeks_4', section: 'overall', name: 'Steady flyer', how: 'Have 4 weeks with 3 or more learning days', icon: 'compass', when: (s) => s.goodWeeks >= 4 },
  { id: 'overall.stars_100', section: 'overall', name: 'Star collector', how: 'Earn 100 stars', icon: 'star', when: (s) => s.starsEarned >= 100 },
  { id: 'overall.stars_500', section: 'overall', name: 'Star gatherer', how: 'Earn 500 stars', icon: 'star', when: (s) => s.starsEarned >= 500 },
  { id: 'overall.stars_1000', section: 'overall', name: 'Superstar', how: 'Earn 1,000 stars', icon: 'crown', when: (s) => s.starsEarned >= 1000 },
  { id: 'overall.first_item', section: 'overall', name: 'New look', how: 'Buy your first item in the Wardrobe', icon: 'check', when: (s) => s.itemsOwned >= 1 },
  { id: 'overall.full_outfit', section: 'overall', name: 'Fully dressed', how: 'Wear a bought outfit, extra and colour at the same time', icon: 'trophy', when: (s) => s.fullyDressed },
  { id: 'overall.all_subjects', section: 'overall', name: 'All-rounder', how: 'Finish an activity in English, Maths and Science', icon: 'compass', when: (s) => ['english', 'maths', 'science'].every((k) => s.subjects.has(k)) },
  // Maths
  { id: 'maths.first_quiz', section: 'maths', name: 'Number cruncher', how: 'Finish your first maths activity', icon: 'bolt', when: (s) => s.subjects.has('maths') },
  { id: 'maths.first_mastered', section: 'maths', name: 'Topic tamer', how: 'Pass your first maths lesson', icon: 'check', when: (s) => s.mathsLessonsPassed >= 1 },
  { id: 'maths.mastered_5', section: 'maths', name: 'Maths explorer', how: 'Pass 5 maths lessons', icon: 'medal', when: (s) => s.mathsLessonsPassed >= 5 },
  { id: 'maths.mastered_10', section: 'maths', name: 'Maths master', how: 'Pass 10 maths lessons', icon: 'crown', when: (s) => s.mathsLessonsPassed >= 10 },
  { id: 'maths.quickfire_20', section: 'maths', name: 'Lightning fast', how: 'Get 20 or more right in one quick-fire round', icon: 'bolt', when: (s) => s.bestQuickfire >= 20 },
  { id: 'maths.mtc.full_marks', section: 'maths', name: 'Times tables champion', how: 'Get 25 out of 25 in the times tables check', icon: 'trophy', when: (s) => s.bestMtc >= 25 },
  { id: 'maths.tables_all', section: 'maths', name: 'Table traveller', how: 'Practise every times table from 2 to 12', icon: 'target', when: (s) => s.tablesPractised >= 11 },
  { id: 'maths.word_perfect', section: 'maths', name: 'Problem solver', how: 'Get every word problem right in a round', icon: 'star', when: (s) => s.perfectWord },
  { id: 'maths.game_swoop_20', section: 'maths', name: 'Sharp eyes', how: 'Tap 20 or more right answers in one Goshawk Swoop', icon: 'target', when: (s) => s.bestSwoop >= 20 },
  { id: 'maths.game_pairs_quick', section: 'maths', name: 'Elephant memory', how: 'Finish Memory Pairs in 9 turns or fewer', icon: 'medal', when: (s) => s.bestPairsTurns > 0 && s.bestPairsTurns <= 9 },
  { id: 'maths.game_nest', section: 'maths', name: 'Home to roost', how: 'Reach the nest in Flight to the Nest', icon: 'rocket', when: (s) => s.nestFinished >= 1 },
  { id: 'maths.games_all', section: 'maths', name: 'Game explorer', how: 'Finish all three maths mini games', icon: 'star', when: (s) => ['game_swoop', 'game_pairs', 'game_nest'].every((k) => s.gamesFinished.has(k)) },
  // English
  { id: 'english.first_activity', section: 'english', name: 'Word explorer', how: 'Finish your first English activity', icon: 'book', when: (s) => s.subjects.has('english') },
  { id: 'english.spelling_10', section: 'english', name: 'Super speller', how: 'Get 10 out of 10 in a spelling test', icon: 'target', when: (s) => s.perfectSpelling >= 1 },
  { id: 'english.spelling_perfect_3', section: 'english', name: 'Full marks speller', how: 'Get 10 out of 10 in three spelling tests', icon: 'trophy', when: (s) => s.perfectSpelling >= 3 },
  { id: 'english.words_50', section: 'english', name: 'Word collector', how: 'Learn 50 words from the spelling lists', icon: 'star', when: (s) => s.wordsLearnt >= 50 },
  { id: 'english.first_mastered', section: 'english', name: 'Word tamer', how: 'Pass your first English lesson', icon: 'check', when: (s) => s.englishLessonsPassed >= 1 },
  { id: 'english.mastered_5', section: 'english', name: 'Language explorer', how: 'Pass 5 English lessons', icon: 'medal', when: (s) => s.englishLessonsPassed >= 5 },
  { id: 'english.mastered_10', section: 'english', name: 'English expert', how: 'Pass 10 English lessons', icon: 'crown', when: (s) => s.englishLessonsPassed >= 10 },
  { id: 'english.reading_perfect', section: 'english', name: 'Super reader', how: 'Get 10 out of 10 in a Reading lesson', icon: 'book', when: (s) => s.perfectReading },
  { id: 'english.reading_5', section: 'english', name: 'Bookworm', how: 'Pass 5 Reading lessons', icon: 'compass', when: (s) => s.readingLessonsPassed >= 5 },
  { id: 'english.quickfire_15', section: 'english', name: 'Quick wit', how: 'Get 15 or more right in one English quick-fire round', icon: 'bolt', when: (s) => s.bestEnglishQuickfire >= 15 },
  { id: 'english.games_all', section: 'english', name: 'Wordplay winner', how: 'Finish all three English mini games', icon: 'rocket', when: (s) => ['english_game_swoop', 'english_game_pairs', 'english_game_nest'].every((k) => s.gamesFinished.has(k)) },
  // Science (Phase 11). Mastery counts Science topic practice topics only (not quick-fire, Sort it or game rows).
  { id: 'science.first_activity', section: 'science', name: 'Curious mind', how: 'Finish your first science activity', icon: 'medal', when: (s) => s.subjects.has('science') },
  { id: 'science.topic_master', section: 'science', name: 'Science star', how: 'Pass your first science lesson', icon: 'star', when: (s) => s.scienceLessonsPassed >= 1 },
  { id: 'science.topic_master_5', section: 'science', name: 'Lab whizz', how: 'Pass 5 science lessons', icon: 'flask', when: (s) => s.scienceLessonsPassed >= 5 },
  { id: 'science.topic_master_10', section: 'science', name: 'Science expert', how: 'Pass 10 science lessons', icon: 'crown', when: (s) => s.scienceLessonsPassed >= 10 },
  { id: 'science.quickfire_15', section: 'science', name: 'Quick thinker', how: 'Get 15 or more right in one science quick-fire round', icon: 'bolt', when: (s) => s.bestScienceQuickfire >= 15 },
  { id: 'science.sort_perfect', section: 'science', name: 'Sorting star', how: 'Sort all 10 right in a Sort it round', icon: 'target', when: (s) => s.perfectSort },
  { id: 'science.games_all', section: 'science', name: 'Experiment explorer', how: 'Finish all three science mini games', icon: 'rocket', when: (s) => ['science_game_swoop', 'science_game_pairs', 'science_game_nest'].every((k) => s.gamesFinished.has(k)) },
  // Time Machine (28 Dec 2026). The ones needing 5 or 10 wins wait for more eras to be built.
  { id: 'dig.boss_1', section: 'dig', name: 'Time traveller', how: 'Beat your first Time Machine boss', icon: 'compass', when: (s) => s.digBosses >= 1 },
  { id: 'dig.boss_5', section: 'dig', name: 'Boss buster', how: 'Beat 5 Time Machine bosses', icon: 'trophy', when: (s) => s.digBosses >= 5 },
  { id: 'dig.boss_10', section: 'dig', name: 'Master of time', how: 'Beat all 10 Time Machine bosses', icon: 'crown', when: (s) => s.digBosses >= 10 },
  { id: 'dig.relics_10', section: 'dig', name: 'Relic hunter', how: 'Find 10 relics in the Time Machine', icon: 'target', when: (s) => s.digRelics >= 10 },
  { id: 'dig.era_relics', section: 'dig', name: 'Curator', how: 'Find every relic from one time in history', icon: 'book', when: (s) => s.digFullEra },
  { id: 'dig.floor_15', section: 'dig', name: 'Deep digger', how: 'Reach floor 15 in the Time Machine', icon: 'rocket', when: (s) => s.digDeepest >= 15 },
  { id: 'dig.gold_1', section: 'dig', name: 'Quiz whizz', how: 'Turn a museum box gold with full marks', icon: 'star', when: (s) => s.digGold >= 1 },
  { id: 'dig.gold_10', section: 'dig', name: 'Golden museum', how: 'Turn all 10 museum boxes gold', icon: 'medal', when: (s) => s.digGold >= 10 },
];
