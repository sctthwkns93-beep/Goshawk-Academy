// The school world: the child walks around Goshawk Academy.
// Part 1b: the hall plus three empty subject rooms, doors, and the Interact button.
import { el, show, backTo, message, openPopup, confirmBox } from '../ui.js';
import { applyTheme } from '../themes.js';
import { loadImages, PROPS } from '../world/sprites.js';
import { JAR_LEVELS } from '../world/drawn.js';
import { HALL_ART } from '../content/world/hall-art.js';
import { characterOf, characterSheets, characterSitting, needsCharacter } from '../world/character.js';
import { showWardrobe } from './wardrobe.js';
import { createWorld } from '../world/engine.js';
import { tintImages } from '../world/accent-tint.js';
import { accentOf } from '../data/accent.js';
import { ROOMS } from '../world/maps/rooms.js';
import { CASES, trophyProps, museumProps, trophyGlintAt } from '../world/maps/trophy.js';
import { museumState, starStep, STAR_STEPS, CUP_SUBJECTS } from '../data/trophies.js';
import { openAlbumFor } from './album.js';
import { showJar } from './house-jar.js';
import { settleJar, payFullJar } from '../data/house-jar.js';
import { getChildren } from '../data/family.js';
import { treasuresWaiting, treasurePlace, collectTreasure } from '../data/treasure-hunt.js';
import { treasureSprite } from '../content/treasures.js';
import { spriteUrl } from '../content/fishing-art.js';
import { petPicture } from '../world/pet-pictures.js';
import { ALBUM_STARS, HOUSE } from '../balance.js';
import { getEarnedBadges, getStarBalance, buyItem } from '../data/rewards.js';
import { checkBadges } from '../data/badge-check.js';
import { badgeMedal } from './badge-popup.js';
import { openMap, roomPicture } from '../world/minimap.js';
import { openWorldMenu, starCount } from '../world/menu.js';
import { showTour } from './tour.js';
import { playFishing } from './fishing.js';
import { showArcade } from './arcade-menu.js';
import { gamesOn } from '../content/arcades.js';
import { setSurface, clearSurface } from '../surface.js';
import { showTopics } from './maths/topics.js';
import { showTimesTables } from './maths/mtc.js';
import { showWordProblems } from './maths/word.js';
import { showQuickfireSetup } from './maths/quickfire.js';
import { showMathsBoard } from './maths/board.js';
import { showScienceBoard } from './science/board.js';
import { showEnglishBoard, showReadingLessons } from './english/board.js';
import { showCertificates, certificateState } from './maths/certificates.js';
import { LOOK, FACT_PICS } from '../content/world/facts.js';
import { residentGreeting } from '../content/world/owl.js';
import { icon } from '../icons.js';
import { inQuietHours } from '../data/usage.js';
import { decorItem, decorFor, decorShopId, dormOf, placedProps, placeItem, saveDorm, PETS, petShopId, petsOf, cleanPetName, addPet, petNpcs, petCareStar } from '../data/dorm.js';
import { getOwnedItemIds } from '../data/avatar.js';
import { renderCharacter } from '../avatar.js';
import { dailyState, starsWaiting, collectTasks, nextMilestone, STREAK, handInLost, carrying, setCarrying, lostFor, DAILY_STARS, coinFor, coinFound, collectCoin, cheeseFor, cheeseSeen, collectCheese } from '../data/daily.js';
import { localDay } from '../data/progress.js';
import { nextLesson, lessonRoomsDone } from '../data/next-lesson.js';
import { bloomCount, lastSeenBloom, setSeenBloom } from '../data/bloom.js';
import { canSpeak, speak } from '../engine/voice.js';
import { playTick, playChalk, playHoot, playBlub, playPop, playBlips, playBubbles, playPlop, playRumble, playClink, playTwinkle, playGrow, playGloop, playPage, playJumble, playFlap, playClack, playShuffle, playFanfare, playTrickle, playSplash, playBell, playCoins, playTada, playPartyTune, worldSoundsOn, setWorldSounds } from '../engine/sounds.js';

// The Map button's picture: a pixel pin over a map tile (16 x 16, drawn in code).
const MENU_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="3" width="12" height="2" fill="#fff"/><rect x="2" y="7" width="12" height="2" fill="#fff"/><rect x="2" y="11" width="12" height="2" fill="#fff"/></svg>';
const MAP_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="7" width="14" height="8" fill="#1d1b2a"/><rect x="2" y="8" width="12" height="6" fill="#6bbf59"/><rect x="2" y="10" width="12" height="1" fill="#4a9a45"/><rect x="6" y="8" width="1" height="6" fill="#4a9a45"/><rect x="10" y="8" width="1" height="6" fill="#4a9a45"/><rect x="10" y="12" width="4" height="2" fill="#6fc3e8"/><rect x="5" y="1" width="6" height="1" fill="#1d1b2a"/><rect x="4" y="2" width="8" height="5" fill="#1d1b2a"/><rect x="5" y="7" width="6" height="1" fill="#1d1b2a"/><rect x="6" y="8" width="4" height="1" fill="#1d1b2a"/><rect x="7" y="9" width="2" height="1" fill="#1d1b2a"/><rect x="5" y="2" width="6" height="1" fill="#e0523f"/><rect x="5" y="3" width="6" height="3" fill="#e0523f"/><rect x="6" y="6" width="4" height="1" fill="#e0523f"/><rect x="7" y="7" width="2" height="1" fill="#e0523f"/><rect x="6" y="3" width="2" height="2" fill="#ffffff"/></svg>';

// Which fact each object shows next (kept while the app is open, so tapping again moves on).
const factTurn = new Map();
// Rooms whose teacher has already said hello to each child since the app was opened.
const greeted = new Set();

// Mini games a spot can start on its own (the spot's `game` field). The arcade games are on each
// room's machine instead (the spot's `arcade` field, js/screens/arcade-menu.js).
const GAMES = { fishing: playFishing };

// Classroom stations a spot can open (the spot's `open` field names one) inside a learning
// surface (`surface`). Each gets the child and { onBack, area } and shows the normal screens.
const STATIONS = {
  maths_board: (child, opts) => showMathsBoard(child, opts),
  science_board: (child, opts) => showScienceBoard(child, opts),
  english_board: (child, opts) => showEnglishBoard(child, opts),
  reading: (child, opts) => showReadingLessons(child, opts),
  certificates: (child, opts) => showCertificates(child, opts),
  maths_topics: (child, opts) => showTopics(child, opts),
  times_tables: (child, opts) => showTimesTables(child, opts),
  word_problems: (child, opts) => showWordProblems(child, opts),
  quickfire: (child, opts) => showQuickfireSetup(child, opts),
};

// Said at the party table.
const CAKE = ['Mmm! Strawberry icing. You helped to earn every crumb.', 'Teamwork tastes delicious!', 'One slice for you, and one for the cat. Only joking, Tammy!', 'Thank you for all your learning. Have a biscuit too!'];

// The rooms the map offers, in the colours of their door signs.
const MAP_ROOMS = [
  { id: 'atrium', name: 'Hall', colour: 'hall' },
  { id: 'sumerset', name: 'Maths', colour: 'maths' },
  { id: 'verbshire', name: 'English', colour: 'english' },
  { id: 'fossil_falls', name: 'Science', colour: 'science' },
  { id: 'trophy', name: 'Trophy room', colour: 'trophy' },
  { id: 'bathroom', name: 'Dorm', colour: 'bathroom' },
];

let current = null;
// Treasures already hinted at since the app was opened.
const hinted = new Set();

// onBack: leave the school (Main menu in the Menu, back to the launch screen).
// onParent(back): the PIN then the parent area; back() returns to the school.
// at: optional { room, entry } to appear somewhere other than the start (used when coming back from a game).
export async function showWorld(child, opts = {}) {
  const { onBack, onParent, at = null } = opts;
  // Come back into the school somewhere (keeps onBack and onParent).
  const again = (where) => showWorld(child, { ...opts, at: where });
  // First Play: the child makes their character before arriving in the hall.
  if (needsCharacter(child)) {
    // After making the character, the child arrives at the hall's entrance (its normal start).
    showWardrobe(child, { first: true, onBack, onDone: () => again(null) });
    return;
  }
  clearSurface();
  applyTheme(child.theme);
  let images = null;
  // Parents can switch plaza mini games off for a child: their spots are left out of the map.
  const plazaFor = (r) => (child.plaza_games_on === false ? { ...r, spots: (r.spots || []).filter((s) => !s.plaza), props: (r.props || []).filter((q) => !q.plaza) } : r);
  // The cave has its own switch (child.cave_on, patch 010): off shows the closed portal.
  const caveOff = child.cave_on === false;
  const forChild = (r0) => {
    const r = plazaFor(r0);
    return caveOff ? { ...r, props: (r.props || []).map((q) => (q.name === 'portal' ? { ...q, name: 'portal_closed' } : q)) } : r;
  };
  let room = forChild((at && ROOMS[at.room]) || ROOMS.atrium);
  let busy = false;
  // Today's notice board tasks and lost property (rooms with daily: true, see js/data/daily.js).
  let daily = null;
  // How many units the child has mastered: the school blooms with it (js/data/bloom.js).
  let bloom = 0;
  // Trophy room: the badges this child has earned (Map of id to date), null until loaded or if offline.
  let earned = null;
  let house = null; // the family's house points jar: { children, jar }, or null (offline, or no patch 009)
  let trophyLoad = null;
  // Trophy room: stars, cups, certificates, supplies and best scores (js/data/trophies.js).
  let museum = null;
  // Lost treasures earned but not found yet, oldest first (js/data/treasure-hunt.js). One shows at a time.
  let treasures = [];
  // Trophy room: whether today's gold coin is still hidden (false until checked, so it never shows offline).
  let coinHidden = false;
  // The dorm's Decorate mode: outlines on the decoration spots, tap one to choose what goes there.
  let decorating = Boolean(at && at.decorate);

  const leave = () => { if (current) current.stop(); current = null; onBack(); };

  const canvas = el('canvas', { class: 'world-canvas', 'aria-label': 'The school. Tap the floor to walk there.' });
  // The room's name is not shown (Scott, 21 Dec 2026), only read out by screen readers.
  const title = el('p', { class: 'world-title', role: 'status' }, room.name);
  const fade = el('div', { class: 'world-fade' });
  // Stars, always in the top right. Tapping says where to spend them.
  let stars = starCount(child);
  const starChip = el('button', { class: 'star-chip world-stars', 'aria-label': 'Your stars', onclick: () => {
    if (busy) return;
    popup('Your stars', `You have ${stars.textContent} stars. Spend them in the Wardrobe at the dorm mirror.`);
  } }, icon('star'), stars);
  function refreshStars() {
    const fresh = starCount(child);
    stars.replaceWith(fresh);
    stars = fresh;
  }
  // An activity can still be saving when the child walks back in: show its stars once they land.
  function onSaved() {
    if (canvas.isConnected) refreshStars();
    else window.removeEventListener('goshawk-saved', onSaved);
  }
  window.addEventListener('goshawk-saved', onSaved);
  // The Menu (bottom left): small map, stars, weekly flame, time left, room sounds, Settings and
  // Main menu (js/world/menu.js). Room sounds are this device only; the family setting still applies.
  const menuBtn = el('button', { class: 'world-btn world-map-btn world-menu-btn', 'aria-label': 'Menu', onclick: openMenu },
    el('span', { class: 'world-map-icon', 'aria-hidden': 'true', html: MENU_ICON }), el('span', { class: 'world-menu-word' }, 'Menu'));
  // The school map (js/world/minimap.js), just above the Menu: one tap to see every room and go there.
  const mapBtn = el('button', { class: 'world-btn world-map-btn world-map-open', 'aria-label': 'School map', onclick: () => showMap() },
    el('span', { class: 'world-map-icon', 'aria-hidden': 'true', html: MAP_ICON }), el('span', { class: 'world-menu-word' }, 'Map'));
  // The next lesson (js/data/next-lesson.js): a button that walks the child to it, room by room, and a
  // gold arrow over the way there. Tapping the floor takes over again.
  let next = null;
  let guiding = false;
  const nextBtn = el('button', { class: 'world-btn world-next', hidden: true, onclick: () => {
    if (!current || busy || !next) return;
    guiding = true;
    walkGuide();
  } });
  // The spot to head for from this room: the board, the subject's door, or the way back to the hall.
  function guideSpot() {
    if (!next || inQuietHours(child)) return null;
    const wanted = room.id === next.room ? (s) => s.open === `${next.subject}_board`
      : room.id === 'atrium' ? (s) => s.go === next.room : (s) => s.go === 'atrium';
    return (room.spots || []).find(wanted) || null;
  }
  function showGuide() {
    const s = guideSpot();
    nextBtn.hidden = !s || decorating;
    if (s) nextBtn.replaceChildren(icon('compass'), el('span', {}, `Next lesson: ${next.name}`));
    if (current) current.setGuide(s && !decorating ? s.id : null);
  }
  function walkGuide() {
    const s = guideSpot();
    if (s && current) current.goToSpot(s.id, true); else guiding = false;
  }
  // Straight to a room from the map, arriving at its door.
  function goToRoom(id) {
    if (!current || busy || id === room.id) return;
    guiding = false;
    enter(id, id === 'atrium' ? room.id : 'atrium');
  }

  const hud = el('div', { class: 'world-hud' }, title, nextBtn, starChip);

  // The whole school map. Each room is drawn as it is for this child (dorm decorations and pets,
  // trophies), but never today's hidden things: the cheese string, treasures, coin or lost property.
  function showMap() {
    if (!current || busy) return;
    const at = current.position();
    const rooms = MAP_ROOMS.filter((r) => ROOMS[r.id]).map((r) => {
      const dressed = dress(forChild(ROOMS[r.id]), { forMap: true });
      return { ...r, picture: roomPicture(images, dressed), w: dressed.grid[0].length, h: dressed.grid.length };
    });
    const map = openMap({ rooms, here: { room: room.id, x: at.x, y: at.y }, look: renderCharacter(child.avatar), onGo: goToRoom, marks: mapMarks([]) });
    // The trophies are only loaded on a visit to their room: fetch them, so the cases are not drawn empty.
    if (!earned) {
      Promise.all([getEarnedBadges(child.id), museumState(child).catch(() => null)]).then(([won, state]) => {
        if (!canvas.isConnected || earned) return;
        earned = won;
        museum = state;
        map.setPicture('trophy', roomPicture(images, dress(forChild(ROOMS.trophy), { forMap: true })));
      }).catch(() => { /* offline: the cases stay empty on the map */ });
    }
    // The map shows at once; then today's lessons and tasks are checked and the markers updated.
    Promise.all([
      nextLesson(child).catch(() => next),
      lessonRoomsDone(child).catch(() => []),
      dailyState(child.id, new Date(), { plaza: child.plaza_games_on !== false }),
    ]).then(([n, done, state]) => {
      if (!canvas.isConnected) return;
      next = n;
      if (!state.offline) daily = state; // offline: keep what was already known
      showGuide();
      map.setMarks(mapMarks(done));
    }).catch(() => { /* the map works without markers */ });
  }

  // Which markers each room gets. Quiet hours hide the lesson and task ones, like the rest of the
  // daily things. The cheese string has no room here, so the hunt is never given away.
  function mapMarks(done) {
    const marks = {};
    const add = (id, m) => { marks[id] = [...(marks[id] || []), m]; };
    for (const r of MAP_ROOMS) {
      const machine = ROOMS[r.id] && (forChild(ROOMS[r.id]).spots || []).find((s) => s.arcade);
      if (machine && gamesOn(machine.arcade, child).length) add(r.id, 'arcade');
    }
    if (inQuietHours(child)) return marks;
    if (next) add(next.room, 'next');
    for (const id of done) add(id, 'done');
    if (daily && !daily.offline) {
      for (const id of new Set(daily.tasks.filter((t) => !t.done && t.go).map((t) => t.go))) add(id, 'todo');
    }
    return marks;
  }

  function openMenu() {
    if (!current || busy) return;
    const here = current.position();
    const where = { room: room.id, entry: { x: here.x, y: here.y, dir: 'down' } };
    openWorldMenu({
      child,
      soundOn: worldSoundsOn,
      onSound: () => setWorldSounds(!worldSoundsOn()),
      // The tour again (it can be skipped this time), then back to where the child was standing.
      onTour: () => {
        stopHere();
        showTour(child, { replay: true, onDone: () => again(where) });
      },
      onSettings: () => {
        if (!onParent) return;
        stopHere();
        onParent(() => again(where));
      },
      onMainMenu: askLeave,
    });
  }
  function stopHere() { if (current) current.stop(); current = null; }

  // Main menu and the device back button: ask before leaving the school.
  let asking = false;
  async function askLeave() {
    if (asking || busy) return;
    asking = true;
    const yes = await confirmBox({ title: 'Leave the school?', text: 'Are you sure? You will go back to the main menu.', confirmLabel: 'Leave', cancelLabel: 'Stay' });
    asking = false;
    if (yes && canvas.isConnected) leave();
  }

  // Gentle sounds near things: the clock ticks, the arcade cabinets blip now and then.
  let ambientBeat = 0;
  const ambient = setInterval(() => {
    if (!canvas.isConnected) { clearInterval(ambient); return; }
    if (!current || busy) return;
    ambientBeat += 1;
    // Room ambience: soft water near a pond, and a rare far-off school bell.
    const amb = room.ambience;
    if (amb) {
      const at = current.position();
      if (amb.water && ambientBeat % 2 === 0 && tilesFrom(at, amb.water) <= 3) playTrickle();
      if (amb.bell && ambientBeat % 150 === 90) playBell();
    }
    // At a party, a little confetti now and then.
    if (ambientBeat % 14 === 7 && partyHere()) { const p = current.position(); current.burst({ x: p.x - 3 + Math.floor(Math.random() * 6), y: p.y - 4, w: 2 }); }
    const near = current.near();
    if (!near) return;
    if (near.look === 'clock') playTick();
    if (near.arcade && ambientBeat % 3 === 0) playBlips(2);
  }, 1000);

  // Decorate mode (dorm): a hint at the top and a Done button.
  const decorBar = el('div', { class: 'dorm-decor-bar', hidden: true },
    el('span', {}, 'Tap a glowing outline to decorate'),
    el('button', { class: 'world-btn dorm-done', onclick: () => stopDecorating() }, 'Done'));

  show(backTo(el('div', { class: 'world' }, canvas, hud, mapBtn, menuBtn, decorBar, fade), askLeave));

  // The Interact button shows what the nearby thing does.
  function setNear(spot) {
    if (factCard && !factCard.auto && factCard.spot !== spot) closeFact();
  }

  function use(spot) {
    if (!spot || busy) return;
    if (current && current.sparkle) current.sparkle(spot);
    if (spot.daily) return useDaily(spot);
    if (spot.trophyCase) return openCase(spot);
    if (spot.museum) return openMuseum(spot.museum);
    if (spot.coin) return pickUpCoin();
    if (spot.cheese) return pickUpCheese();
    if (spot.treasure) return pickUpTreasure();
    if (spot.soon) return comingSoon(spot);
    if (spot.look) {
      experiment(spot);
      // Some animations end by showing something (the letters land, the typewriter finishes its
      // line), so their card waits for the end (spot.factDelay), if the goshawk is still there.
      if (spot.factDelay) {
        closeFact();
        const id = spot.id;
        setTimeout(() => { const n = current && current.near(); if (n && n.id === id && !busy) showFact(n); }, spot.factDelay);
      } else showFact(spot);
      return;
    }
    if (spot.talk) return owlSays(spot, false);
    if (spot.open) return openStation(spot);
    if (spot.wardrobe) return openWardrobe();
    if (spot.dormShop) return openDormBoard();
    if (spot.photo) return openPhoto(spot.photo);
    if (spot.art !== undefined) return openArt(HALL_ART[spot.art]);
    if (spot.jar) return openJar();
    if (spot.portal && caveOff) { popup('The portal is closed', 'A heavy stone lid covers the way down. There is a feather carved into it.'); return; }
    if (spot.portal) { popup('A magic portal', 'Something is stirring far beneath the school. The portal is not ready to open yet. Come back soon!'); return; }
    if (spot.cake) { playPop(); playTada(); if (current) current.burst(spot); return showCard(spot, 'Party cake', 'jar.cake', CAKE[Math.floor(Math.random() * CAKE.length)], true); }
    if (spot.arcade) return openArcade(spot);
    if (spot.game) openGame(spot);
  }

  // Look at an object: a small card at the top with the next fun fact for it. It closes with
  // its X button or when the goshawk walks away.
  let factCard = null;
  function closeFact() {
    if (!factCard) return;
    factCard.node.remove();
    factCard = null;
  }
  function showFact(spot) {
    const set = LOOK[spot.look];
    if (!set) return;
    const n = (factTurn.get(spot.look) || 0) % set.facts.length;
    factTurn.set(spot.look, n + 1);
    const [id, text, pic] = set.facts[n];
    showCard(spot, set.title, id, text, false, FACT_PICS[pic]);
    playPop();
  }

  // An experiment (spot.fx): the room plays its animation and sound alongside the fun fact.
  const FX_SOUND = { fish: playPlop, beakers: playBubbles, volcano: playRumble, magnets: playClink, telescope: playTwinkle, plant: playGrow, letters: playJumble, book: playFlap, typewriter: playClack, bookcase: playShuffle, statue: playFlap, musicbox: playFanfare };
  // How each room resident sounds when they speak.
  const VOICE = { owl: playHoot, axel: playBlub, inkwell: playGloop };
  function experiment(spot) {
    if (!spot.fx || !current) return;
    current.play(spot);
    if (FX_SOUND[spot.fx]) FX_SOUND[spot.fx]();
  }

  // The owl teacher says hello with the child's name. auto: shown on coming into the room, so
  // it stays until closed or for a few seconds, even when the goshawk is not next to her.
  function owlSays(spot, auto) {
    const { name, id, text } = residentGreeting(spot.talk, child);
    showCard(spot, name, id, text, auto);
    (VOICE[spot.talk] || playHoot)();
  }

  function showCard(spot, title, id, text, auto, pic) {
    closeFact();
    const node = el('div', { class: 'world-fact', role: 'status' },
      pic ? el('div', { class: 'world-fact-pic', 'aria-hidden': 'true', html: pic }) : null,
      el('div', { class: 'world-fact-words' },
        el('p', { class: 'world-fact-title' }, title),
        el('p', { class: 'world-fact-text', 'data-audio-id': id }, text)),
      canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(text) }, icon('speaker')) : null,
      el('button', { class: 'world-fact-close', 'aria-label': 'Close', onclick: closeFact }, icon('close')));
    hud.after(node);
    factCard = { spot, node, auto };
    if (auto) setTimeout(() => { if (factCard && factCard.node === node) closeFact(); }, 7000);
  }

  // Plaza mini games take over the whole screen. The walker stops first, and when the game
  // ends the world is rebuilt with the goshawk standing where it started the game.
  function openGame(spot) {
    const play = GAMES[spot.game];
    if (!play) return;
    busy = true;
    if (current) current.stop();
    current = null;
    // The bottom of the spot: in front of a cabinet, never inside it.
    const entry = { x: spot.x + Math.floor(spot.w / 2), y: spot.y + spot.h - 1, dir: 'down' };
    play(child, { onExit: () => again({ room: room.id, entry }) });
  }

  // The house points jar. Read again each time, as a brother or sister may have added some.
  async function openJar() {
    if (busy) return;
    busy = true;
    const fresh = await loadHouse();
    busy = false;
    if (!canvas.isConnected) return;
    if (fresh) house = fresh;
    if (jarNews()) { restartHere(); return; } // it has just been filled: the news and the party instead
    showJar({ child, children: house.children, jar: house.jar });
  }
  // A full jar: tell this child once, make sure everyone has their stars, and throw some confetti.
  function jarNews() {
    if (!house || !house.jar.party) return false;
    const { last, filled } = house.jar;
    const key = `goshawk.jar.${child.id}.party`;
    try { if (localStorage.getItem(key) === last.started) return false; } catch { return false; }
    payFullJar(house.children, last).then(() => {
      try { localStorage.setItem(key, last.started); } catch { /* shown again next time */ }
      refreshStars();
    }).catch(() => { /* offline: tried again next time */ });
    const team = house.children.length > 1;
    popup('The house points jar is full!', `${team ? 'You all filled it together' : 'You filled it with your learning'}. ${team ? 'Everyone gets' : 'You get'} ${HOUSE.fullStars} stars, and there is a party in the hall for ${HOUSE.partyDays} days!`,
      last.reward ? el('p', { class: 'jar-reward' }, icon('star'), el('span', {}, el('small', {}, 'Your treat'), last.reward)) : null,
      filled > 1 ? el('p', {}, `Jars filled so far: ${filled}`) : null);
    playTada();
    if (current) { const at = current.position(); current.burst({ x: at.x, y: at.y - 2, w: 1 }); }
    return true;
  }
  const partyHere = () => room.id === 'atrium' && Boolean(house && house.jar.party) && !inQuietHours(child);
  function partyStarts() {
    if (!partyHere()) return;
    playPartyTune();
    const at = current.position();
    setTimeout(() => { if (current && partyHere()) current.burst({ x: at.x - 2, y: at.y - 3, w: 5 }); }, 500);
  }
  async function loadHouse() {
    try {
      const children = await getChildren();
      const jar = await settleJar(children);
      return jar && { children, jar };
    } catch { return null; }
  }

  // The room's arcade machine: its menu of games. Leave comes back to where the child stood.
  function openArcade(spot) {
    if (!current) return;
    busy = true;
    const at = current.position();
    let backdrop = null;
    try { backdrop = canvas.toDataURL('image/jpeg', 0.7); } catch { backdrop = null; }
    current.stop();
    current = null;
    playBlips(4);
    showArcade(child, { arcade: spot.arcade, backdrop, onBack: () => again({ room: room.id, entry: { x: at.x, y: at.y, dir: 'up' } }) });
  }

  // The bathroom mirror: the Wardrobe, with a frosted picture of the room behind it. Leaving puts
  // the character back on the mat in front of the mirror.
  function openWardrobe() {
    if (!current) return;
    busy = true;
    let snapshot = null;
    try { snapshot = canvas.toDataURL('image/jpeg', 0.7); } catch { snapshot = null; }
    current.stop();
    current = null;
    // Back on the mat in front of the mirror, facing the room.
    const back = () => again({ room: room.id, entry: room.mat || { x: 9, y: 4, dir: 'down' } });
    showWardrobe(child, { backdrop: snapshot, onBack: back, onDone: back });
  }

  // A classroom station: zoom into its surface (a blackboard) showing the normal learning
  // screens, with a blurred picture of the room behind. Back returns the goshawk to where it stood.
  function openStation(spot) {
    const open = STATIONS[spot.open];
    if (!open || !current) return;
    busy = true;
    const at = current.position();
    let snapshot = null;
    try { snapshot = canvas.toDataURL('image/jpeg', 0.7); } catch { snapshot = null; }
    current.stop();
    current = null;
    const entry = { x: at.x, y: at.y, dir: 'up' };
    const back = () => again({ room: room.id, entry });
    if ((spot.surface || 'blackboard') === 'blackboard') playChalk();
    if (spot.surface === 'book') playPage();
    setSurface(spot.surface || 'blackboard', snapshot, spot.subject || room.subject || null);
    open(child, { onBack: back, area: spot.area || null, title: spot.title || null, subject: spot.subject || room.subject || 'maths' });
  }

  // Swap rooms behind a quick fade. from: the room we came out of.
  function enter(id, from) {
    // Leaving a room always ends Decorate mode.
    decorating = false;
    const next = ROOMS[id] && forChild(ROOMS[id]);
    if (!next) return;
    // Look again at the trophies each time the trophy room is entered.
    if (id === 'trophy') trophyLoad = null;
    busy = true;
    closeFact(); // a teacher's hello stays in their own room
    fade.classList.add('on');
    setTimeout(() => {
      if (!canvas.isConnected) return;
      room = next;
      title.textContent = room.name;
      const entry = (room.entries && room.entries[from]) || room.start;
      start(entry);
      fade.classList.remove('on');
      busy = false;
      partyStarts();
      if (guiding) walkGuide();
    }, 220);
  }

  function start(entry) {
    if (current) current.stop();
    decorBar.hidden = !(decorating && room.decor);
    setNear(null);
    current = createWorld(canvas, images, dress(room), {
      sitting: () => characterSitting(characterOf(child)), // for the benches by the pond
      entry,
      // Quiet hours show as dusk in rooms that follow the clock.
      quiet: () => inQuietHours(child),
      onNear: setNear,
      // Walking into a door, or tapping it, goes through (not while a pop-up is open).
      onDoor: (spot) => {
        if (busy || document.querySelector('.overlay')) return false;
        enter(spot.go, room.id);
        return true;
      },
      // Tapping a dorm pet: feed or play.
      onPet: (p) => openPetCare(p),
      // A fish landing back in the pond, heard only from nearby. Tapping the water: a plop.
      onSplash: (at) => { if (!busy && tilesFrom(current.position(), { x: at.x, y: at.y, w: 0, h: 0 }) <= 7) playSplash(); },
      onWater: () => { if (!busy) playSplash(); },
      // Tapping a thing walks to it and opens it (not while a pop-up is open).
      onUse: (spot) => {
        if (document.querySelector('.overlay')) return;
        use(spot);
      },
      onTap: (t) => {
        guiding = false; // the child is choosing their own way
        // Decorate mode: tapping an outline opens its choices straight away, wherever the character is.
        if (decorating && room.decor) {
          const d = room.decor.find((s) => t.x >= s.x && t.x < s.x + s.w && t.y >= s.y && t.y < s.y + s.h);
          if (d) { openDecorSpot(d); return false; }
        }
        return true;
      },
    });
    if (window.__worldTest) window.__world = current;
    showGuide();
    if (room.id === 'trophy') loadTrophies();
    // Pin up the child's certificates on the work board, if this room has one.
    if ((room.props || []).some((p) => p.name === 'work_board')) {
      const world = current;
      certificateState(child, room.subject || 'maths').then((areas) => {
        if (areas && world === current) world.setPins(areas.filter((a) => a.earned).map((a) => a.colour));
      });
    }
    const teacher = (room.spots || []).find((s) => s.talk);
    const hello = `${child.id}|${room.id}`;
    if (teacher && !greeted.has(hello)) {
      greeted.add(hello);
      owlSays(teacher, true);
    }
  }

  // ---------- Daily hooks (Phase E) ----------
  const readKey = () => `goshawk.board.${child.id}.${localDay()}`;
  const boardRead = () => { try { return localStorage.getItem(readKey()) === '1'; } catch { return true; } };

  // The room as this child sees it today: the lost item where it is waiting, the reception desk
  // when it is being carried, a "!" on the board when there is something new. All of it is
  // hidden in quiet hours.
  // forMap: for the school map, leaving out today's hidden things and Decorate mode.
  function dress(r0, { forMap = false } = {}) {
    let r = r0;
    // The dorm: the child's placed decorations, and the outlines in Decorate mode.
    if (r.decor) {
      const dorm = dormOf(child);
      r = { ...r, props: [...r.props, ...placedProps(r.decor, dorm)] };
      // Pets: the cat and dog live here, with food and water bowls once there is one.
      const pets = petNpcs(r, dorm);
      if (pets.length) {
        const pl = r.petPlaces;
        const extra = [];
        // Bowls for the cat and dog, the perch for the budgie, the tank for the fish.
        if (pets.some((p) => p.species === 'cat' || p.species === 'dog')) extra.push({ name: 'pet_bowls', x: pl.bowls.x, y: pl.bowls.y, ox: 8, oy: 5 });
        if (pets.some((p) => p.species === 'budgie')) extra.push({ name: 'budgie_perch', x: pl.perch.x, y: pl.perch.y });
        if (pets.some((p) => p.species === 'fish')) extra.push({ name: 'fish_tank_0', x: pl.tank.x, y: pl.tank.y });
        r = { ...r, npcs: [...(r.npcs || []), ...pets], props: [...r.props, ...extra] };
      }
      if (decorating && !forMap) r = { ...r, outlines: r.decor };
    }
    // Today's secret cheese string, if it is hidden in this room and not found yet.
    if (!forMap && cheeseHidden() && !inQuietHours(child)) {
      const c = cheeseFor(localDay());
      if (c.room === r.id) {
        // The picture is 22 pixels tall (two tiles), so it is placed one tile up to sit on its tile.
        r = { ...r, props: [...r.props, { name: 'cheese_string', x: c.place.x, y: c.place.y - 1, ox: -8, oy: 0 }],
          spots: [...(r.spots || []), { id: 'cheese', x: c.place.x, y: c.place.y, w: 1, h: 1, label: 'Pick up the cheese string', cheese: true }] };
      }
    }
    // A lost treasure, if one is waiting in this room.
    const hiding = !forMap && treasureHere(r.id);
    if (hiding) {
      r = { ...r, props: [...r.props, { name: 'treasure_glow', x: hiding.x, y: hiding.y, ox: -8, oy: -14 }],
        spots: [...(r.spots || []), { id: 'treasure', x: hiding.x, y: hiding.y, w: 1, h: 1, label: 'See what is sparkling', treasure: true }] };
    }
    // The house points jar, as full as it is today (r.jarAt: where it stands).
    if (r.jarAt && house) {
      const { x, y, ox = 0 } = r.jarAt;
      const level = house.jar.full ? JAR_LEVELS : Math.min(JAR_LEVELS - 1, Math.ceil(house.jar.share * JAR_LEVELS));
      r = { ...r, props: [...r.props, { name: `house_jar_${level}`, x, y, ox, block: [3, 1] }],
        spots: [...(r.spots || []), { id: 'jar', x, y, w: 3, h: 3, label: 'Look at the house points', tag: 'House points', colour: 'trophy', jar: true }] };
    }
    if (r.party && house && house.jar.party) {
      r = { ...r, props: [...r.props, ...r.party.props], spots: [...(r.spots || []), ...r.party.spots] };
    }
    if (r.id === 'trophy') {
      r = { ...r, props: [...r.props, ...(earned ? trophyProps(earned) : []), ...museumProps(museum)] };
      // Today's gold coin, if not found yet (hidden in quiet hours, like the other daily things).
      if (!forMap && coinHidden && !inQuietHours(child)) {
        const at = coinFor(localDay());
        r = { ...r, props: [...r.props, { name: 'gold_coin', x: at.x, y: at.y, ox: 0, oy: -4 }], spots: [...r.spots, { id: 'coin', x: at.x, y: at.y, w: 1, h: 1, label: 'Pick up the gold coin', coin: true }] };
      }
    }
    if (r.bloom) {
      const steps = r.bloom.filter((b) => b.at <= bloom);
      const life = steps.some((b) => b.butterflies)
        ? { ...r.life, butterflies: [...((r.life && r.life.butterflies) || []), ...steps.flatMap((b) => b.butterflies || [])] }
        : r.life;
      r = { ...r, props: [...r.props, ...steps.flatMap((b) => b.props || [])], life };
    }
    if (!r.daily || forMap) return r;
    const board = (r.spots || []).filter((s) => s.daily === 'board');
    const others = (r.spots || []).filter((s) => !s.daily);
    if (inQuietHours(child)) return { ...r, spots: others };
    const state = daily || { lost: lostFor(localDay()), lostReturned: false, tasks: [], offline: true };
    const spots = [...others, ...board.map((s) => ({ ...s, glow: !boardRead() || (daily && starsWaiting(daily)) }))];
    const props = [...r.props];
    const { item, place } = state.lost;
    if (!state.lostReturned && !carrying(child.id)) {
      props.push({ name: item.prop, x: place.x, y: place.y });
      spots.push({ id: 'lost', x: place.x, y: place.y, w: 1, h: 1, label: `Pick up the ${item.name}`, daily: 'lost' });
    }
    if (!state.lostReturned && carrying(child.id) && r.desk) {
      spots.push({ ...r.desk, id: 'desk', label: `Hand in the ${item.name}`, daily: 'desk', glow: true });
    }
    return { ...r, spots, props };
  }

  // Rebuild the room where the goshawk stands (after the room changes, such as picking something up).
  function restartHere() {
    if (!current) return;
    const at = current.position();
    start({ x: at.x, y: at.y, dir: 'down' });
    // Stars may have changed (notice board, lost property, gold coin).
    refreshStars();
  }

  function useDaily(spot) {
    if (spot.daily === 'board') return openBoard();
    const item = (daily || { lost: lostFor(localDay()) }).lost.item;
    if (spot.daily === 'lost') {
      setCarrying(child.id, true);
      playPop();
      restartHere();
      return popup('You found something!', `Someone has lost their ${item.name}. Take it to the reception desk at the front of the hall.`);
    }
    if (spot.daily === 'desk') {
      if (!daily || daily.offline) return popup('Hand it in later', 'The desk cannot take it right now. Check the internet connection and try again.');
      busy = true;
      handInLost(child.id, daily).then((stars) => {
        busy = false;
        playTwinkle();
        restartHere();
        popup('Thank you!', `The ${item.name} is back where it belongs. You earned ${stars} stars for being so helpful.`);
      }).catch(() => {
        busy = false;
        popup('Hand it in later', 'The desk cannot take it right now. Check the internet connection and try again.');
      });
    }
  }

  // The notice board: today's tasks, collecting any stars waiting.
  async function openBoard() {
    if (busy) return;
    busy = true;
    let note = '';
    try {
      daily = await dailyState(child.id, new Date(), { plaza: child.plaza_games_on !== false });
      if (daily.offline) note = 'Could not check your tasks. Check the internet connection.';
      else if (starsWaiting(daily)) {
        const won = daily.streak.due.slice();
        const stars = await collectTasks(child.id, daily);
        if (stars) { note = `Well done! You collected ${stars} ${stars === 1 ? 'star' : 'stars'}.`; playTwinkle(); }
        for (const m of won) {
          note += ` Day ${m.day} streak prize: ${m.stars} stars`;
          note += m.item ? ` and the ${decorItem(m.item).name.toLowerCase()} for your dorm!` : '!';
        }
        if (won.some((m) => m.item)) playTada();
      }
    } catch {
      note = 'Could not collect your stars just now. Try again later.';
    }
    busy = false;
    try { localStorage.setItem(readKey(), '1'); } catch { /* not important */ }
    restartHere();
    const all = daily && daily.tasks.length && daily.tasks.every((t) => t.done);
    let close = () => {};
    const rows = (daily ? daily.tasks : []).map((t) => el('li', { class: `notice-task${t.done ? ' is-done' : ''}` },
      el('span', { class: 'notice-tick', 'aria-hidden': 'true' }, t.done ? '✓' : ''),
      el('span', { class: 'notice-text' }, t.text),
      t.done ? el('span', { class: 'notice-star' }, `+${t.stars}`) :
        !t.go ? el('span', { class: 'notice-star notice-star-todo' }, `+${t.stars}`) :
        el('button', { class: 'btn btn-small', onclick: () => { close(); if (t.go !== room.id) enter(t.go, room.id); } }, 'Go')));
    close = popup('Today\'s tasks', note,
      el('ul', { class: 'notice-list' }, ...rows),
      el('p', { class: 'notice-bonus' }, all ? `All done! Bonus: +${DAILY_STARS.allTasks} stars.` : `Finish every task for a bonus of ${DAILY_STARS.allTasks} stars.`),
      daily && !daily.offline ? streakBox(daily.streak) : null);
  }

  // The streak part of the notice board: today's streak stars, the shield and the next prize.
  function streakBox(st) {
    const days = `${st.length} ${st.length === 1 ? 'day' : 'days'}`;
    const lines = [];
    const now = new Date();
    const yesterday = localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
    if (st.saved === yesterday) lines.push('Your shield saved your streak!');
    else if (st.shield) lines.push('You have a streak shield. If you miss a day, it keeps your streak safe.');
    const next = nextMilestone(st.length, st.paid || []);
    if (next) {
      const left = next.day - st.length;
      const prize = next.item ? `the ${decorItem(next.item).name.toLowerCase()}` : `${next.stars} bonus stars`;
      lines.push(`${left} more ${left === 1 ? 'day' : 'days'} to ${prize}.`);
    }
    if (!st.playedToday) lines.push('Finish a learning activity today to keep it going.');
    return el('div', { class: `notice-streak${st.playedToday ? ' is-done' : ''}` },
      el('div', { class: 'notice-streak-top' },
        icon('flame'),
        st.shield ? el('span', { class: 'notice-shield', title: 'Streak shield' }, icon('shield')) : null,
        el('span', { class: 'notice-text' }, st.length ? `Daily streak: ${days}` : 'Start a daily streak today'),
        el('span', { class: `notice-star${st.playedToday ? '' : ' notice-star-todo'}` }, `+${STREAK.daily}`)),
      ...lines.map((t) => el('p', { class: 'notice-streak-line' }, t)));
  }

  // A simple popup with an OK button. Returns a function that closes it.
  function popup(heading, text, ...extra) {
    let done = false;
    const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
    const forget = openPopup(close);
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', onclick: (e) => { if (e.target === overlay) close(); } },
      el('div', { class: 'dialog' },
        el('h2', {}, heading),
        text ? el('p', {}, text) : null,
        ...extra,
        el('div', { class: 'row' }, el('button', { class: 'btn', onclick: close }, 'OK'))));
    document.body.append(overlay);
    return close;
  }

  // The family photo frame in the dorm: the picture, big.
  function openPhoto({ src, alt }) {
    const pic = el('img', { class: 'dorm-photo', src, alt });
    popup('Our photo', null, pic);
    pic.closest('.dialog').querySelector('.btn').textContent = 'Close';
  }

  // A frame in the hall: its picture big, or an empty frame until a picture is added.
  function openArt({ src, alt }) {
    const pic = src ? el('img', { class: 'dorm-photo', src, alt }) : el('div', { class: 'art-empty' }, 'A new picture is coming soon');
    popup('Artwork', null, pic);
    pic.closest('.dialog').querySelector('.btn').textContent = 'Close';
  }

  // ---------- Trophy room ----------
  // Badges the child has already looked at in the cases (this device). Earned ones not looked at
  // yet sparkle until their case is opened.
  const seenKey = () => `goshawk.trophySeen.${child.id}`;
  function seenTrophies() { try { return new Set(JSON.parse(localStorage.getItem(seenKey())) || []); } catch { return new Set(); } }
  function markSeen(ids) {
    const seen = seenTrophies();
    ids.forEach((id) => seen.add(id));
    try { localStorage.setItem(seenKey(), JSON.stringify([...seen])); } catch { /* not important */ }
  }

  // Load (once per visit) the badges earned, catching up any not yet awarded, then stand the
  // trophies in their cases where the goshawk is.
  function loadTrophies() {
    if (trophyLoad) return;
    const world = current;
    trophyLoad = Promise.all([
      checkBadges(child).catch(() => []).then(() => getEarnedBadges(child.id)).catch(() => null),
      museumState(child).catch(() => null),
      coinFound(child.id).then((found) => !found).catch(() => false),
    ]).then(([map, state, hidden]) => {
      earned = map;
      museum = state;
      coinHidden = hidden;
      celebrate();
      if (world === current && room.id === 'trophy') restartHere();
    }).catch(() => { /* offline: the cases stay empty and say so when opened */ });
  }

  // Something new since the last visit (a trophy, cup, certificate or supply): a fanfare and
  // confetti over what changed. The count is remembered on the device.
  function celebrate() {
    if (!earned || !current) return;
    const key = `goshawk.trophyCount.${child.id}`;
    const m = museum || {};
    const count = CASES.reduce((n, c) => n + c.badges.filter((b) => earned.has(b.id)).length, 0)
      + (m.cups || []).filter((c) => c && c.tier).length
      + Object.values(m.certs || {}).flat().filter((a) => a && a.earned).length
      + (m.finds ? m.finds.size : 0);
    let before = 0;
    try { before = Number(localStorage.getItem(key)) || 0; } catch { /* not important */ }
    try { localStorage.setItem(key, String(count)); } catch { /* not important */ }
    if (count <= before) return;
    const seen = seenTrophies();
    const fresh = CASES.filter((c) => c.badges.some((b) => earned.has(b.id) && !seen.has(b.id)));
    setTimeout(() => {
      if (!current || room.id !== 'trophy') return;
      playFanfare();
      // Over the cases that changed (or the star), and over the carpet by the door, where the goshawk comes in.
      const places = [{ x: 12, y: 19, w: 4, h: 1 }, ...(fresh.length ? fresh.slice(0, 4).map((c) => ({ x: c.x, y: c.y, w: 4, h: 1 })) : [{ x: 13, y: 9, w: 2, h: 1 }])];
      places.forEach((p, i) => setTimeout(() => current && current.burst && current.burst(p), i * 250));
    }, 700);
  }

  // Hidden until it is found (or while the board has not been checked, such as offline).
  function cheeseHidden() {
    if (!daily || daily.offline) return false;
    const t = daily.tasks.find((x) => x.kind === 'cheese');
    return !!t && !t.done && !cheeseSeen(child.id);
  }

  // The tile of the treasure waiting in this room, or null (hidden in quiet hours, like the cheese string).
  function treasureHere(roomId) {
    if (!treasures.length || inQuietHours(child)) return null;
    const at = treasurePlace(child.id, treasures[0].treasure);
    return at.room === roomId ? at.place : null;
  }

  // A short message on arriving in the school, once for each treasure. It never says where to look.
  function hintTreasure() {
    if (!treasures.length || inQuietHours(child)) return;
    const key = `${child.id}|${treasures[0].treasure.id}`;
    if (hinted.has(key)) return;
    hinted.add(key);
    toastStar('Something is sparkling somewhere in the school!', { ms: 5000, wraps: true });
  }

  // Found: it goes in the album, with its picture and fun fact shown.
  function pickUpTreasure() {
    if (busy || !treasures.length) return;
    busy = true;
    const { treasure } = treasures[0];
    collectTreasure(child.id, treasure).then(() => {
      busy = false;
      treasures = treasures.slice(1);
      if (treasures.length) hinted.add(`${child.id}|${treasures[0].treasure.id}`); // said in the box below
      playFanfare();
      restartHere();
      const close = popup(`You found a treasure: ${treasure.name}!`, treasure.fact,
        treasures.length ? el('p', {}, 'Something else is sparkling somewhere in the school!') : null);
      const box = [...document.querySelectorAll('.overlay .dialog')].pop();
      if (box) {
        box.classList.add('centre-text');
        box.prepend(el('img', { class: 'treasure-found', alt: '', src: spriteUrl(treasureSprite(treasure.id), 6) }));
        box.querySelector('.row').prepend(el('button', { class: 'btn btn-ghost', onclick: () => { close(); openAlbum('treasures'); } }, 'See it in the album'));
      }
    }).catch(() => {
      busy = false;
      popup('Leave it for now', 'The treasure cannot be picked up right now. Check the internet connection and try again.');
    });
  }

  // Today's secret cheese string: one star, once a day (js/data/daily.js).
  function pickUpCheese() {
    if (busy) return;
    busy = true;
    collectCheese(child.id).then((stars) => {
      busy = false;
      const t = daily && daily.tasks.find((x) => x.kind === 'cheese');
      if (t) { t.done = true; t.claimed = true; }
      playTwinkle();
      restartHere();
      popup('You found the secret cheese string!', `Yum! You earned ${stars} star. A new one is hidden somewhere in the school every day.`);
    }).catch(() => {
      busy = false;
      popup('Leave it for now', 'The cheese string cannot be picked up right now. Check the internet connection and try again.');
    });
  }

  // Today's gold coin: one star, once a day (js/data/daily.js).
  function pickUpCoin() {
    if (busy) return;
    busy = true;
    collectCoin(child.id).then((stars) => {
      busy = false;
      coinHidden = false;
      // The star count on the plaque (and the star's look) go up straight away.
      if (museum && museum.stars != null) { museum.stars += stars; museum.star = starStep(museum.stars); }
      playTwinkle();
      restartHere();
      popup('You found a gold coin!', `Shiny! You earned ${stars} star. A new coin is hidden here every day.`);
    }).catch(() => {
      busy = false;
      popup('Leave it for now', 'The coin cannot be picked up right now. Check the internet connection and try again.');
    });
  }

  // New trophies twinkle now and then until their case has been looked at.
  const twinkle = setInterval(() => {
    if (!canvas.isConnected) { clearInterval(twinkle); return; }
    if (!current || busy || room.id !== 'trophy') return;
    // A sparkling star at 1,000 stars.
    if (museum && museum.star && museum.star.look === 'sparkling' && Math.random() < 0.6) current.sparkle({ x: 13, y: 9, w: 2, h: 1 });
    if (!earned) return;
    const seen = seenTrophies();
    const fresh = CASES.filter((c) => c.badges.some((b) => earned.has(b.id) && !seen.has(b.id)));
    if (!fresh.length) return;
    const c = fresh[Math.floor(Math.random() * fresh.length)];
    current.sparkle({ x: c.x, y: c.y, w: 4, h: 1 });
  }, 2500);

  // Earned trophies catch the light now and then.
  const glints = setInterval(() => {
    if (!canvas.isConnected) { clearInterval(glints); return; }
    if (!current || busy || !current.glint) return;
    // The secret cheese string glints now and then, in whichever room it is hiding.
    if (cheeseHidden() && !inQuietHours(child) && Math.random() < 0.3) {
      const c = cheeseFor(localDay());
      if (c.room === room.id) current.glint(c.place.x * 16 + 8, c.place.y * 16 + 2);
    }
    // A waiting treasure sparkles most of the time: it should be easy to see from across the room.
    const hiding = treasureHere(room.id);
    if (hiding && Math.random() < 0.7) current.sparkle({ x: hiding.x, y: hiding.y, w: 1, h: 1 });
    if (room.id !== 'trophy') return;
    // The hidden coin glints every few seconds, so a sharp eye can spot it.
    if (coinHidden && !inQuietHours(child) && Math.random() < 0.3) { const at = coinFor(localDay()); current.glint(at.x * 16 + 10, at.y * 16 + 6); }
    if (!earned) return;
    const shown = CASES.flatMap((c) => c.badges.map((b, i) => (earned.has(b.id) ? trophyGlintAt(c, i) : null))).filter(Boolean);
    if (!shown.length) return;
    const at = shown[Math.floor(Math.random() * shown.length)];
    current.glint(at.x, at.y);
  }, 900);

  const dateText = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  // A close look inside one case: each badge with its name, and the date earned or how to earn it.
  function openCase(spot) {
    const c = CASES.find((k) => k.id === spot.trophyCase);
    if (!c) return;
    if (!earned) {
      trophyLoad = null;
      loadTrophies();
      return popup(c.area.name, 'Could not open the case just now. Check the internet connection and try again.');
    }
    const seen = seenTrophies();
    const tiles = c.badges.map((b) => {
      const at = earned.get(b.id);
      const medal = badgeMedal(b);
      if (!at) medal.append(el('span', { class: 'badge-lock' }, icon('lock')));
      return el('div', { class: `badge-tile badge-${b.section}${at ? '' : ' badge-locked'}` },
        medal,
        el('span', { class: 'badge-name' }, b.name),
        el('span', { class: 'badge-how' }, at ? `Earned ${dateText.format(new Date(at))}` : b.how),
        at && !seen.has(b.id) ? el('span', { class: 'trophy-new' }, 'New!') : null);
    });
    const got = c.badges.filter((b) => earned.has(b.id)).length;
    const note = c.badges.length ? `${got} of ${c.badges.length} trophies in this case.` : 'This case is waiting for new badges. Keep learning!';
    markSeen(c.badges.filter((b) => earned.has(b.id)).map((b) => b.id));
    playPop();
    const close = popup(c.area.name, note, tiles.length ? el('div', { class: 'trophy-grid' }, ...tiles) : null);
    const box = document.querySelector('.overlay:last-of-type .dialog');
    if (box) box.classList.add('trophy-dialog');
    return close;
  }

  // The collection album, from its cabinet. A page finished since last time pays its stars, so the
  // star count, the big star and the cabinet's lights are brought up to date when it closes.
  function openAlbum(startPage = 'fish') {
    playPage();
    openAlbumFor(child, { startPage, images, onClose: ({ paid }) => {
      if (!paid.length || !canvas.isConnected) return;
      refreshStars();
      if (museum) {
        museum.goldPages = [...new Set([...(museum.goldPages || []), ...paid])];
        if (museum.stars != null) { museum.stars += paid.reduce((n, p) => n + ALBUM_STARS[p], 0); museum.star = starStep(museum.stars); }
      }
      if (room.id === 'trophy') restartHere();
    } });
  }

  // The star, the cups, the album cabinet and the best scores board: a close look at each.
  function openMuseum(kind) {
    if (kind === 'album') return openAlbum();
    const m = museum;
    const offline = () => { trophyLoad = null; loadTrophies(); return popup('Not just now', 'Could not check this just now. Check the internet connection and try again.'); };
    if (!m) return offline();
    playPop();
    const row = (label, value) => el('li', { class: 'museum-row' }, el('span', {}, label), el('strong', {}, value));
    if (kind === 'star') {
      if (m.stars == null) return offline();
      const step = starStep(m.stars);
      const next = STAR_STEPS.find((s) => m.stars < s.at);
      const words = step ? step.words : 'Your star appears at 100 stars.';
      return popup('Stars earned', `You have earned ${m.stars.toLocaleString('en-GB')} stars altogether. ${words}`,
        next ? el('p', {}, `At ${next.at.toLocaleString('en-GB')} stars it ${next.look === 'plain' ? 'goes up on its plinth' : next.look === 'shining' ? 'starts to shine' : 'starts to sparkle'}.`) : null);
    }
    if (kind === 'cups') {
      return popup('Mastery cups', 'Pass this year\'s lessons to win a cup for each subject: bronze at a quarter, silver at half, gold for all of them. Your rank grows with every lesson passed.',
        el('ul', { class: 'museum-list' }, ...CUP_SUBJECTS.flatMap((s, i) => {
          const c = m.cups && m.cups[i];
          if (!c) return [row(s.name, 'Could not check')];
          const have = c.tier ? `${c.tier[0].toUpperCase()}${c.tier.slice(1)} cup` : 'No cup yet';
          const next = c.next ? `. ${c.next.name} at ${c.next.need} of ${c.total}` : '';
          const ranks = (m.ranks && m.ranks[s.key]) || [];
          return [
            row(s.name, `${have} (${c.done} of ${c.total} lessons passed${next})`),
            ...ranks.map((r) => row(`${s.name} Year ${r.year}`, `${r.rank.name}, ${r.feathers} feathers`)),
          ];
        })));
    }
    if (kind === 'scores') {
      const b = m.bests;
      if (!b) return offline();
      const num = (v, unit = 'right') => (v ? `${v} ${unit}` : 'Not yet');
      const nest = (n) => (n ? `${n.q} questions` : 'Not yet');
      return popup('My best scores', null, el('ul', { class: 'museum-list' },
        row('Maths quick-fire', num(b.quickfire)),
        row('Times tables check', b.mtc ? `${b.mtc} of 25` : 'Not yet'),
        row('Goshawk Swoop', num(b.swoop)),
        row('Memory Pairs', num(b.pairs, 'turns')),
        row('Flight to the Nest', nest(b.nest)),
        row('English quick-fire', num(b.english.quickfire)),
        row('Spelling test', b.english.spellingTest ? `${b.english.spellingTest} of 10` : 'Not yet'),
        row('Word Swoop', num(b.english.swoop)),
        row('Word Pairs', num(b.english.pairs, 'turns')),
        row('Science quick-fire', num(b.science && b.science.quickfire))));
    }
    return null;
  }

  const POPUPS = {
    door: ['Coming soon!', 'A new classroom is being built here. Check back later.'],
    game: ['Coming soon!', 'This arcade machine is being set up. A new game is on its way.'],
    station: ['Coming soon!', 'This classroom station is being set up. Learning will open here soon.'],
    trophy: ['Coming soon!', 'This display is being set up. Your trophies will appear here soon.'],
  };

  // ---------- Dorm ----------
  // The pet shop easel: Decorate (Part D) and the pet shop (Part E, coming soon).
  function openDormBoard() {
    playPop();
    let close = null;
    const deco = el('button', { class: 'btn', onclick: () => { close(); startDecorating(); } }, 'Decorate my dorm');
    const pets = el('button', { class: 'btn', onclick: () => { close(); openPetShop(); } }, 'Pet shop');
    close = popup('Dorm shop', 'Make your dorm your own. Spend stars on pictures, furniture and things for pets.', el('div', { class: 'dorm-board-btns' }, deco, pets));
  }

  // The pet shop: buy a pet with stars, then give it a name. One of each kind.
  async function openPetShop() {
    if (busy) return;
    busy = true;
    let owned;
    let balance;
    try {
      [owned, balance] = await Promise.all([getOwnedItemIds(child.id), getStarBalance(child.id)]);
    } catch {
      busy = false;
      return popup('Pet shop', 'Could not open the pet shop just now. Check the internet connection and try again.');
    }
    busy = false;
    const pets = petsOf(dormOf(child));
    const note = el('p', { class: 'dorm-note' }, `You have ${balance} stars. Pets love a visit every day, and nothing bad happens if you miss one.`);
    let close = null;
    const tiles = PETS.map((pet) => {
      const has = owned.has(petShopId(pet.kind));
      const label = pet.soon ? 'Coming soon' : pets[pet.kind] ? pets[pet.kind].name : has ? 'Owned' : `${pet.price} stars`;
      const poor = !pet.soon && !has && balance < pet.price;
      return el('button', { class: `dorm-tile${pet.soon ? ' dorm-soon' : ''}`, disabled: pet.soon, onclick: () => choose(pet, has) },
        petThumb(pet.kind),
        el('span', { class: 'dorm-name' }, pet.name),
        el('span', { class: `dorm-price${poor ? ' dorm-poor' : ''}` }, label));
    });
    close = popup('Pet shop', null, note, el('div', { class: 'dorm-grid' }, ...tiles));

    async function choose(pet, has) {
      if (pets[pet.kind]) { note.textContent = `${pets[pet.kind].name} already lives here. Tap them in the room to say hello.`; note.classList.remove('dorm-poor'); return; }
      if (!has) {
        if (balance < pet.price) {
          note.textContent = `You need ${pet.price - balance} more stars for a ${pet.name.toLowerCase()}. You have ${balance}.`;
          note.classList.add('dorm-poor');
          return;
        }
        const ok = await confirmBox({ title: `Buy a ${pet.name.toLowerCase()}?`, text: `This costs ${pet.price} stars. You have ${balance}.`, confirmLabel: 'Buy' });
        if (!ok) return;
        try {
          await buyItem(child.id, { id: petShopId(pet.kind), price: pet.price });
        } catch (e) {
          note.textContent = e.message === 'not_enough' ? 'You do not have enough stars for that yet.' : 'Could not buy just now. Check the internet connection and try again.';
          note.classList.add('dorm-poor');
          return;
        }
        playCoins();
        refreshStars();
      }
      close();
      const name = await askPetName(pet);
      try {
        await saveDorm(child, addPet(dormOf(child), pet.kind, name, localDay()));
      } catch (e) {
        return popup('Pet shop', e.message === 'needs_patch'
          ? 'The dorm needs a quick update from a grown-up first. Your pet is bought and safe, and will move in after that.'
          : 'Could not save just now. Check the internet connection and try again. Your pet is bought and safe.');
      }
      playTada();
      // Back into the room: the new pet runs over to say hello.
      const at2 = current ? current.position() : null;
      again({ room: room.id, entry: at2 ? { x: at2.x, y: at2.y, dir: at2.dir } : null });
    }
  }

  // A picture of a pet for the shop tiles (the walking frame, or a simple drawing for later pets).
  function petThumb(kind) {
    const c = petPicture(kind, images);
    c.className = 'dorm-thumb';
    return c;
  }

  // Name a new pet. Resolves with the name (a suggested name if left empty).
  function askPetName(pet) {
    return new Promise((resolve) => {
      const suggest = pet.names[Math.floor(Math.random() * pet.names.length)];
      const input = el('input', { class: 'dorm-name-input', type: 'text', maxlength: 12, value: suggest, 'aria-label': 'Pet name', autocomplete: 'off' });
      const err = el('p', { class: 'dorm-note' }, 'Up to 12 letters.');
      let done = false;
      const finish = () => {
        const name = cleanPetName(input.value);
        if (!name) { err.textContent = 'Use letters only, up to 12.'; err.classList.add('dorm-poor'); return; }
        if (done) return; done = true; forget(); overlay.remove(); resolve(name);
      };
      const forget = openPopup(() => { if (done) return; done = true; forget(); overlay.remove(); resolve(suggest); });
      const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true' },
        el('div', { class: 'dialog' },
          el('h2', {}, pet.kind === 'fish' ? 'Name your fish' : `Name your ${pet.name.toLowerCase()}`),
          petThumb(pet.kind), input, err,
          el('div', { class: 'row' }, el('button', { class: 'btn', onclick: finish }, 'Welcome home!'))));
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') finish(); });
      document.body.append(overlay);
      setTimeout(() => { input.focus(); input.select(); }, 50);
    });
  }

  // Tapping a pet: say hello, feed or play. The first care each day gives 1 star (never twice).
  function openPetCare(pet) {
    if (busy) return;
    playPop();
    let close = null;
    const LINES = {
      dog: `${pet.name} wags their tail. They are so happy to see you!`,
      cat: `${pet.name} purrs and rubs against your legs.`,
      budgie: `${pet.name} chirps a happy little song.`,
      fish: `${pet.name} swims up to the glass to say hello.`,
    };
    const line = el('p', { class: 'dorm-note' }, LINES[pet.species] || `${pet.name} is happy to see you.`);
    const act = (what) => async () => {
      close();
      if (current) current.care(pet.id, what);
      try {
        if (await petCareStar(child.id, pet.species, localDay())) {
          playCoins(2);
          refreshStars();
          toastStar(`+1 star for looking after ${pet.name}!`);
        }
      } catch { /* offline: no star this time, the pet is still happy */ }
    };
    close = popup(pet.name, null, line,
      el('div', { class: 'dorm-board-btns' },
        el('button', { class: 'btn', onclick: act('feed') }, 'Feed'),
        el('button', { class: 'btn', onclick: act('play') }, 'Play')));
  }

  // A short message near the top that fades by itself.
  function toastStar(text, { ms = 2600, wraps = false } = {}) {
    const t = el('div', { class: `dorm-toast${wraps ? ' wraps' : ''}`, role: 'status' }, text);
    document.querySelector('.world')?.append(t);
    setTimeout(() => t.remove(), ms);
  }

  function startDecorating() {
    const at2 = current ? current.position() : null;
    again({ room: room.id, entry: at2 ? { x: at2.x, y: at2.y, dir: at2.dir } : null, decorate: true });
  }
  function stopDecorating() {
    const at2 = current ? current.position() : null;
    again({ room: room.id, entry: at2 ? { x: at2.x, y: at2.y, dir: at2.dir } : null });
  }

  // A small picture of an item for the shop tiles, drawn from the room art.
  function decorThumb(item) {
    const c = el('canvas', { class: 'dorm-thumb', width: 40, height: 40 });
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    const def = PROPS[item.props[0].name];
    if (!def || !images) return c;
    const sheet = images[def.sheet || 'props'];
    const k = Math.max(1, Math.floor(Math.min(40 / def.w, 40 / def.h)));
    g.drawImage(sheet, def.sx, def.sy, def.w, def.h, Math.floor((40 - def.w * k) / 2), Math.floor((40 - def.h * k) / 2), def.w * k, def.h * k);
    return c;
  }

  // Choose what goes on one decoration spot: buy, place, move here or put away.
  async function openDecorSpot(spot) {
    if (busy) return;
    busy = true;
    let owned;
    let balance;
    try {
      [owned, balance] = await Promise.all([getOwnedItemIds(child.id), getStarBalance(child.id)]);
    } catch {
      busy = false;
      return popup('Decorate', 'Could not open the shop just now. Check the internet connection and try again.');
    }
    busy = false;
    const dorm = dormOf(child);
    const here = dorm.spots[spot.id] || null;
    const items = decorFor(spot.id).filter((item) => !item.streak || owned.has(decorShopId(item.id)));
    const note = el('p', { class: 'dorm-note' }, `You have ${balance} stars.`);
    let close = null;
    const tiles = items.map((item) => {
      const has = owned.has(decorShopId(item.id));
      const elsewhere = has && Object.entries(dorm.spots).find(([s, id]) => id === item.id && s !== spot.id);
      const label = item.id === here ? 'Here now' : has ? (elsewhere ? 'Owned: move here' : (item.streak ? 'Streak reward' : 'Owned')) : `${item.price} stars`;
      const poor = !has && balance < item.price;
      return el('button', { class: `dorm-tile${item.rare || item.streak ? ' dorm-rare' : ''}${item.id === here ? ' dorm-here' : ''}`, onclick: () => choose(item, has) },
        item.rare ? el('span', { class: 'dorm-ribbon' }, 'Rare') : item.streak ? el('span', { class: 'dorm-ribbon' }, 'Streak') : null,
        decorThumb(item),
        el('span', { class: 'dorm-name' }, item.name),
        el('span', { class: `dorm-price${poor ? ' dorm-poor' : ''}` }, label));
    });
    const putAway = here ? el('button', { class: 'btn btn-ghost', onclick: () => place(null) }, 'Put away') : null;
    close = popup('Decorate', null, note, el('div', { class: 'dorm-grid' }, ...tiles), putAway);

    async function place(itemId) {
      try {
        await saveDorm(child, placeItem(dorm, spot.id, itemId));
      } catch (e) {
        close();
        return popup('Decorate', e.message === 'needs_patch'
          ? 'The dorm needs a quick update from a grown-up before things can be placed. Anything you bought is safe.'
          : 'Could not save just now. Check the internet connection and try again.');
      }
      close();
      if (itemId) playTada(); else playPop();
      startDecorating();
    }

    async function choose(item, has) {
      if (item.id === here) return;
      if (has) return place(item.id);
      if (balance < item.price) {
        note.textContent = `You need ${item.price - balance} more stars for the ${item.name.toLowerCase()}. You have ${balance}.`;
        note.classList.add('dorm-poor');
        return;
      }
      const ok = await confirmBox({ title: `Buy the ${item.name.toLowerCase()}?`, text: `This costs ${item.price} stars. You have ${balance}.`, confirmLabel: 'Buy' });
      if (!ok) return;
      try {
        await buyItem(child.id, { id: decorShopId(item.id), price: item.price });
      } catch (e) {
        note.textContent = e.message === 'not_enough' ? 'You do not have enough stars for that yet.' : 'Could not buy just now. Check the internet connection and try again.';
        note.classList.add('dorm-poor');
        return;
      }
      playCoins();
      refreshStars();
      return place(item.id);
    }
  }

  function comingSoon(spot) {
    const [heading, text] = POPUPS[(spot && spot.popup) || 'door'];
    let done = false;
    const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
    const forget = openPopup(close);
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', onclick: (e) => { if (e.target === overlay) close(); } },
      el('div', { class: 'dialog' },
        el('h2', {}, heading),
        el('p', {}, text),
        el('div', { class: 'row' }, el('button', { class: 'btn', onclick: close }, 'OK'))));
    document.body.append(overlay);
  }

  try {
    let look;
    [images, daily, bloom, look, treasures, house] = await Promise.all([loadImages(), dailyState(child.id, new Date(), { plaza: child.plaza_games_on !== false }).catch(() => null), bloomCount(child),
      characterSheets(characterOf(child)).catch(() => null), treasuresWaiting(child.id).catch(() => []), loadHouse()]);
    // The child's own character walks the school (the stand-in walker if their layers fail to load).
    if (look) images = { ...images, idle: look.idle, run: look.run };
    // The child's theme colour on the small details (Original leaves them as drawn).
    images = tintImages(images, accentOf(child));
    if (!canvas.isConnected) return;
    start((at && at.entry) || room.start);
    hintTreasure();
    partyStarts();
    jarNews();
    nextLesson(child).then((n) => { if (canvas.isConnected) { next = n; showGuide(); } }).catch(() => { /* no pointer this time */ });
    // New decorations since last time: say so once.
    const seen = lastSeenBloom(child.id);
    if (seen !== null && room.bloom && room.bloom.some((b) => b.at > seen && b.at <= bloom)) popup('The school is blooming!', 'You have mastered more units, so new plants, flowers and banners have appeared in the hall.');
    setSeenBloom(child.id, bloom);
    if (window.__worldTest) window.__enter = (id) => enter(id, room.id);
    if (window.__worldTest) window.__decor = (id) => openDecorSpot((room.decor || []).find((d) => d.id === id));
    if (window.__worldTest) { window.__petShop = openPetShop; window.__petCare = openPetCare; }
  } catch {
    hud.append(message('Could not load the school pictures. Check the internet connection.'));
  }
}

// How many tiles a spot is from an area (0 inside it).
function tilesFrom(at, r) {
  const dx = Math.max(r.x - at.x, 0, at.x - (r.x + r.w));
  const dy = Math.max(r.y - at.y, 0, at.y - (r.y + r.h));
  return Math.hypot(dx, dy);
}
