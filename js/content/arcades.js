// The arcade machines: one in each room, holding all of that room's games in a menu (Scott,
// 22 Dec 2026; design in the project doc app/arcade-design.md). Words and pictures only: how each
// game starts and reads its best score is in js/screens/arcade-menu.js, by its key.
// To add a game: a line here, a picture in img/arcade/ (640 x 480) and an entry in PLAY there.
// board: true means it has a family leaderboard (every game does, Scott, 23 Dec 2026).
// fun: true means the parent switch hides the game. With the switch off, the practice games stay but
// lose their leaderboards.
export const ARCADES = {
  maths: {
    title: 'Maths Arcade', colour: 'maths',
    games: [
      { key: 'racer', name: 'Times tables racer', text: 'Answer quickly to run faster. Race your family\'s best times!', board: true, fun: true },
      { key: 'maths_swoop', name: 'Goshawk Swoop', text: 'Answers float across the sky. Tap the right one before it floats away. A wrong tap costs 2 seconds!', board: true },
      { key: 'maths_pairs', name: 'Memory Pairs', text: 'Turn over two cards and find the sum and answer that go together.', board: true },
      { key: 'maths_nest', name: 'Flight to the Nest', text: 'Answer questions to move along the path and reach the nest.', board: true },
    ],
  },
  english: {
    title: 'English Arcade', colour: 'english',
    games: [
      { key: 'letters', name: 'Letter Rain', text: 'Remember the word, then tap the falling letters to spell it.', board: true, fun: true },
      { key: 'english_swoop', name: 'Word Swoop', text: 'Words float across the sky. Tap the right one before it floats away. A wrong tap costs 2 seconds!', board: true },
      { key: 'english_pairs', name: 'Word Pairs', text: 'Turn over two cards and find the words that go together.', board: true },
      { key: 'english_nest', name: 'Flight to the Nest', text: 'Answer questions to move along the path and reach the nest.', board: true },
    ],
  },
  science: {
    title: 'Science Arcade', colour: 'science',
    games: [
      { key: 'lab', name: 'Lab Rush', text: 'Crates roll along the belt. Tap the right bin before they drop off.', board: true, fun: true },
      { key: 'science_swoop', name: 'Science Swoop', text: 'Answers float across the sky. Tap the right one before it floats away. A wrong tap costs 2 seconds!', board: true },
      { key: 'science_pairs', name: 'Science Pairs', text: 'Turn over two cards and find the two that go together.', board: true },
      { key: 'science_nest', name: 'Flight to the Nest', text: 'Answer questions to move along the path and reach the nest.', board: true },
    ],
  },
  hall: {
    title: 'Hall Arcade', colour: 'arcade',
    games: [
      { key: 'bear', name: 'Flappy Bear', text: 'Tap to lift the bear\'s balloon, and fly between the trees and the beehives.', board: true, fun: true },
      { key: 'dash', name: 'Corridor Dash', text: 'Run down the corridor. Tap to jump over the bags, the buckets and the cat, and grab gold stars.', board: true, fun: true },
      { key: 'lost', name: 'Lost Property', text: 'Run and jump through the school. Find every lost item, then race to the office.', board: true, fun: true },
      { key: 'climb', name: 'Treehouse Climb', text: 'Bounce up the trees from branch to branch. How many treehouses can you reach?', board: true, fun: true },
    ],
  },
};

// The games on a machine for this child (a parent can switch the fun games and leaderboards off).
export function gamesOn(arcade, child) {
  if (child.plaza_games_on !== false) return ARCADES[arcade].games;
  return ARCADES[arcade].games.filter((g) => !g.fun).map((g) => ({ ...g, board: false }));
}
