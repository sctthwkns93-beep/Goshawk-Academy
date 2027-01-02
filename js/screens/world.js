// The school world: the child walks around Goshawk Academy.
// Part 1b: the hall plus three empty subject rooms, doors, and the Interact button.
import { el, show, backTo, message, openPopup, confirmBox } from '../ui.js';
import { applyTheme } from '../themes.js';
import { loadImages } from '../world/sprites.js';
import { JAR_LEVELS } from '../world/drawn.js';
import { frameArt, childNews, openFrame } from './frame.js';
import { loadArtwork } from '../data/artwork.js';
import { characterOf, characterSheets, characterSitting, needsCharacter } from '../world/character.js';
import { showWardrobe } from './wardrobe.js';
import { showDormShop } from './dorm-shop.js';
import { showDigShop } from './dig-shop.js';
import { showLegendary } from './legendary.js';
import { createWorld } from '../world/engine.js';
import { tintImages } from '../world/accent-tint.js';
import { accentOf } from '../data/accent.js';
import { ROOMS } from '../world/maps/rooms.js';
import { closePortal, openGeography } from '../world/maps/atrium.js';
import { GRAND_HALL } from '../world/maps/grand-hall.js';
import { openGarden } from '../world/maps/garden.js';
import { gardenOn } from '../data/garden.js';
import { isUpstairs, leadUpstairs } from '../world/maps/landing.js';
import { secondFloorOn, openPlace } from '../data/second-floor.js';
import { loadDigImages, museumFigures } from '../world/dig.js';
import { QUIZ_LENGTH, quizQuestions, BONUS_COINS, BOSS_EVERY, CHECKPOINT, WRONG_COINS, bonusQuestion, checkpointOf, deepestOf, nextFloor, openBelow, pastBoss, startRun, visitRoom, visitOf, endVisit, relicsOf } from '../data/dig-visit.js';
import { GEO_WORDS, PLACES } from '../content/geography.js';
import { ALL_ANIMALS as ANIMALS, TRIPS } from '../content/trip-places.js';
import { loadAmazonImages } from '../world/amazon.js';
import { loadSaharaImages } from '../world/sahara.js';
import { SUPPLIES, TRIP_COINS, digMark, earn, endTrip, keepPhoto, loseSupply, markQuiz, mend, nextMarks, passQuiz, plantFlag, startQuiz, startTrip, takeNote, tripOf, tripRoom } from '../data/trip.js';
import { tripMap } from './trip-map.js';
import { NOTE_ICON, askMission, askRope, packBag, showExplorerNote, showNotes, showOldMap, showTrailClue, showWhy } from './trip-puzzles.js';
import { POINTS, ropeQuestion } from '../content/trip-puzzles.js';
import { compassFlees, compassFor, compassFound, compassQuestion, findCompass, geoHatchOpen, geographyOn, openGeoHatch } from '../data/compass.js';
import { featherFlees, featherFor, featherFound, featherSum, findFeather, hatchOpen, openHatch } from '../data/dig-feather.js';
import { weaponOf } from '../content/dig-weapons.js';
import { addWayHome } from '../world/maps/dig-rooms.js';
import { bestOf, keepForGood, loadPhotos, photoOf, sendPhotos, starsOf } from '../data/trip-photos.js';
import { dropCoins, finishMission, missionDone, QUIZ_COINS, keepQuiz, quizBest, AGAIN_COINS, DIG_STARS, beatBoss, bossBeaten, changeDig, coinsOf, digOf, hasRelic, keepRelic, payAgain, sendDig, settleRelics } from '../data/dig-save.js';
import { startDigClock, stopDigClock } from '../data/dig-clock.js';
import { bossRow, askQuiz, showQuizEnd, askBonus, askDirection, askSum, askChest, showBonus, digPicture, relicRow, showBossPrize, showNote, showPrize, showWrong } from './dig-chest.js';
import { guardPlay, showRest, showTimesUp } from './limits.js';
import { mazeMap } from './maze-map.js';
import { ERAS, BOSS_WORDS, DIG_WORDS, pieceOf } from '../content/time-machine.js';
import { CASES, trophyProps, museumProps, trophyGlintAt } from '../world/maps/trophy.js';
import { museumState, starStep, STAR_STEPS, CUP_SUBJECTS } from '../data/trophies.js';
import { openAlbumFor } from './album.js';
import { showJar, FULL_NOTE } from './house-jar.js';
import { settleJar, payFullJar } from '../data/house-jar.js';
import { getChildren } from '../data/family.js';
import { LOCKED_WORDS, compassOut, hourglassOut, huntNow, keysLeft } from '../data/hunts.js';
import { treasuresWaiting, treasurePlace, collectTreasure } from '../data/treasure-hunt.js';
import { treasureSprite } from '../content/treasures.js';
import { spriteUrl } from '../content/fishing-art.js';
import { ALBUM_STARS, HOUSE } from '../balance.js';
import { getEarnedBadges, isTester } from '../data/rewards.js';
import { getOwnedItemIds } from '../data/avatar.js';
import { checkBadges } from '../data/badge-check.js';
import { showNewBadges } from './badge-popup.js';
import { badgeMedal } from './badge-popup.js';
import { openMap, roomPicture } from '../world/minimap.js';
import { openWorldMenu, starCount } from '../world/menu.js';
import { showTour } from './tour.js';
import { playFishing } from './fishing.js';
import { openTackleBox } from './tackle-box.js';
import { chosenTackle } from '../data/tackle.js';
import { warnIfLow } from './time-warning.js';
import { showArcade } from './arcade-menu.js';
import { gamesOn } from '../content/arcades.js';
import { setSurface, clearSurface } from '../surface.js';
import { showMathsBoard } from './maths/board.js';
import { showScienceBoard } from './science/board.js';
import { showEnglishBoard, showReadingLessons } from './english/board.js';
import { showCertificates, certificateState } from './maths/certificates.js';
import { LOOK, FACT_PICS } from '../content/world/facts.js';
import { residentGreeting } from '../content/world/owl.js';
import { icon } from '../icons.js';
import { inQuietHours, playStatus } from '../data/usage.js';
import { decorItem, dormOf, placeItem, saveDorm, furnish, petCareStar } from '../data/dorm.js';
import { renderCharacter } from '../avatar.js';
import { dailyState, starsWaiting, collectTasks, nextMilestone, STREAK, handInLost, carrying, setCarrying, lostFor, DAILY_STARS, coinFor, coinFound, collectCoin, cheeseFor, collectCheese } from '../data/daily.js';
import { localDay } from '../data/progress.js';
import { nextLesson, lessonRoomsDone } from '../data/next-lesson.js';
import { bloomCount, lastSeenBloom, setSeenBloom } from '../data/bloom.js';
import { canSpeak, speak } from '../engine/voice.js';
import { playTick, playChalk, playHoot, playBlub, playPop, playBlips, playBubbles, playPlop, playRumble, playClink, playTwinkle, playGrow, playGloop, playPage, playJumble, playFlap, playClack, playShuffle, playFanfare, playTrickle, playSplash, playBell, playCoins, playTada, playPartyTune, worldSoundsOn, setWorldSounds } from '../engine/sounds.js';

// The Map button's picture: a pixel pin over a map tile (16 x 16, drawn in code).
const MENU_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="2" y="3" width="12" height="2" fill="#fff"/><rect x="2" y="7" width="12" height="2" fill="#fff"/><rect x="2" y="11" width="12" height="2" fill="#fff"/></svg>';
const MAP_ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="1" y="7" width="14" height="8" fill="#1d1b2a"/><rect x="2" y="8" width="12" height="6" fill="#6bbf59"/><rect x="2" y="10" width="12" height="1" fill="#4a9a45"/><rect x="6" y="8" width="1" height="6" fill="#4a9a45"/><rect x="10" y="8" width="1" height="6" fill="#4a9a45"/><rect x="10" y="12" width="4" height="2" fill="#6fc3e8"/><rect x="5" y="1" width="6" height="1" fill="#1d1b2a"/><rect x="4" y="2" width="8" height="5" fill="#1d1b2a"/><rect x="5" y="7" width="6" height="1" fill="#1d1b2a"/><rect x="6" y="8" width="4" height="1" fill="#1d1b2a"/><rect x="7" y="9" width="2" height="1" fill="#1d1b2a"/><rect x="5" y="2" width="6" height="1" fill="#e0523f"/><rect x="5" y="3" width="6" height="3" fill="#e0523f"/><rect x="6" y="6" width="4" height="1" fill="#e0523f"/><rect x="7" y="7" width="2" height="1" fill="#e0523f"/><rect x="6" y="3" width="2" height="2" fill="#ffffff"/></svg>';

// The Creep button's picture: two footprints.
const FEET_ICON = '<svg viewBox="0 0 24 24"><g fill="currentColor"><ellipse cx="8" cy="8" rx="3.4" ry="5"/><ellipse cx="8.5" cy="16.500" rx="2.200" ry="2.400"/><ellipse cx="16" cy="11" rx="3.400" ry="5"/><ellipse cx="15.500" cy="19.500" rx="2.200" ry="2.400"/></g></svg>';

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
};

// Said at the party table.
const CAKE = ['Mmm! Strawberry icing. You helped to earn every crumb.', 'Teamwork tastes delicious!', 'One slice for you, and one for the cat. Only joking, Tammy!', 'Thank you for all your learning. Have a biscuit too!'];

// The rooms the map offers, in the colours of their door signs.
const MAP_ROOMS = [
  { id: 'atrium', name: 'Hall', colour: 'hall' },
  { id: 'landing', name: 'Upstairs', colour: 'hall', upstairs: true }, // only with the second floor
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
  // The school being left must stop first: a tap while this one loads would otherwise act on the old one.
  if (current) { current.stop(); current = null; }
  clearSurface();
  applyTheme(child.theme);
  let images = null;
  // Parents can switch plaza mini games off for a child: their spots are left out of the map.
  const plazaFor = (r) => (child.plaza_games_on === false ? { ...r, spots: (r.spots || []).filter((s) => !s.plaza), props: (r.props || []).filter((q) => !q.plaza) } : r);
  // The cave has its own switch (child.cave_on, patch 010): off shows the closed portal.
  const caveOff = child.cave_on === false;
  // The new layout, with the subject rooms upstairs (js/data/second-floor.js).
  const upstairs = secondFloorOn(child);
  // The nature garden, through the hall's Garden door (js/data/garden.js): the Tester's only, for now.
  const garden = upstairs && gardenOn(child);
  const hallNow = garden ? openGarden(GRAND_HALL) : GRAND_HALL;
  const forChild = (r0) => {
    const r1 = plazaFor(!upstairs ? r0 : r0.id === 'atrium' ? hallNow : isUpstairs(r0.id) ? leadUpstairs(r0) : r0);
    const r = shutPortal(r1);
    return withArt(r.id === 'atrium' && geoOpen && geoHatchOpen(child) ? openGeography(r) : r);
  };
  // Rooms with picture frames show the child's own pictures in them.
  const artFor = frameArt(child.id);
  const withArt = (r) => ((r.props || []).some((p) => p.frame) ? { ...r, frameArt: artFor } : r);
  const shutPortal = (r) => {
    // Shut as well until today's golden hourglass has opened it.
    return caveOff || (digOpen && r.id === 'atrium' && !hatchOpen(child)) ? closePortal(r) : r;
  };
  // The Time Machine beneath the hatch: open to every child since 27 Dec 2026 (Scott), unless a parent has
  // switched it off.
  const digOpen = !caveOff;
  // The Old Geography Room, beneath the other hatch (js/data/compass.js): the Tester's only, for now.
  const geoOpen = geographyOn(child);
  // The place the child is on a trip to (js/content/trip-places.js), and how its messages are worded.
  const placeNow = () => TRIPS[room.trip ? room.trip.place : 'amazon'];
  const loadTripImages = (place) => (place === 'sahara' ? loadSaharaImages() : loadAmazonImages());
  const mayGo = (r) => (r.id !== 'landing' || upstairs) && (r.id !== 'garden' || garden) && (!r.dig || (r.id === 'geography' || r.trip ? geoOpen : digOpen));
  // A room by its id: the school's own, or one in the era or on the trip being visited.
  const roomOf = (id) => ROOMS[id] || visitRoom(child.id, id) || tripRoom(child.id, id);
  const wanted = at && roomOf(at.room);
  const allowed = wanted && mayGo(wanted);
  let room = forChild(allowed ? wanted : ROOMS.atrium);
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

  const leave = () => { if (current) current.stop(); current = null; onBack(); };

  const canvas = el('canvas', { class: 'world-canvas', 'aria-label': 'The school. Tap the floor to walk there.' });
  // The room's name is not shown (Scott, 21 Dec 2026), only read out by screen readers.
  const title = el('p', { class: 'world-title', role: 'status' }, room.name);
  const fade = el('div', { class: 'world-fade' });
  // Stars, always in the top right. Tapping says where to spend them.
  let stars = starCount(child);
  const starChip = el('button', { class: 'star-chip world-stars', 'aria-label': 'Your stars', onclick: () => {
    if (busy) return;
    openStars();
  } }, icon('star'), stars);
  // Where stars can be spent, one tap away (Scott, 26 Dec 2026). Leaving a shop comes back to here.
  function openStars() {
    if (!current) return;
    let close = () => {};
    const go = (label, open) => el('button', { class: 'btn', onclick: () => { close(); open(); } }, label);
    const box = el('div', { class: 'dorm-board-btns' },
      go('Wardrobe', () => openWardrobe()),
      go('Dorm shop', () => openDormShop('furniture')),
      child.plaza_games_on === false ? null : go('Fishing tackle', openTackle));
    close = popup('Your stars', `You have ${stars.textContent} stars. Where would you like to spend them?`, box);
    const done = box.closest('.dialog').querySelector('.row .btn');
    done.textContent = 'Close';
    done.classList.add('btn-ghost');
  }
  async function openTackle() {
    if (busy) return;
    busy = true;
    const owned = await getOwnedItemIds(child.id).catch(() => null);
    busy = false;
    if (!canvas.isConnected) return;
    if (!owned) { popup('Not just now', 'Could not open the Tackle box. Check the internet connection and try again.'); return; }
    openTackleBox(child, { owned, chosen: chosenTackle(child.id, owned), onClose: refreshStars });
  }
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
  const mapBtn = el('button', { class: 'world-btn world-map-btn world-map-open', 'aria-label': 'School map', onclick: showMap },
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
  // None beneath the school: the Old History Room and the Time Machine are a bonus area of their own (Scott, 28 Dec 2026).
  function guideSpot() {
    if (!next || room.dig || inQuietHours(child)) return null;
    // With the second floor, the landing is between the hall and the subject rooms.
    const towards = !upstairs ? (room.id === 'atrium' ? next.room : 'atrium')
      : room.id === 'landing' ? next.room : room.id === 'atrium' || isUpstairs(room.id) ? 'landing' : 'atrium';
    const wanted = room.id === next.room ? (s) => s.open === `${next.subject}_board` : (s) => s.go === towards;
    return (room.spots || []).find(wanted) || null;
  }
  function showGuide() {
    const s = guideSpot();
    nextBtn.hidden = !s;
    if (s) nextBtn.replaceChildren(icon('compass'), el('span', {}, `Next lesson: ${next.name}`));
    if (current) current.setGuide(s ? s.id : null);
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

  // The Time Machine: hearts and coins, and a small map of the floor that fills in as it is explored.
  const digChip = el('div', { class: 'dig-chip', hidden: true });
  // The corner map of a floor. Tapping it opens the big one, with Go home and the fact notes.
  const digMap = el('button', { class: 'dig-map', hidden: true, 'aria-label': 'Map of this floor. Tap to make it bigger.', onclick: () => (room.trip ? showTripMap() : showMaze()) });
  // On a trip, the explorer's notes picked up so far sit under it (Scott, 29 Dec 2026).
  const notesBtn = el('button', { class: 'trip-notes-btn', hidden: true, onclick: () => { if (!busy && room.trip) openNotes(); } });
  const digSide = el('div', { class: 'dig-side' }, digMap, notesBtn);
  // Beneath the school coins are the only money, so they show in place of the stars (Scott, 29 Dec 2026).
  const purse = el('div', { class: 'dig-chip dig-purse', hidden: true });
  function showPurse() {
    const visit = room.era ? visitOf(child.id) : null;
    purse.hidden = !visit && !room.dig;
    starChip.hidden = !purse.hidden;
    if (purse.hidden) return;
    const coins = visit ? visit.coins : coinsOf(child);
    purse.innerHTML = `<span class="dig-coins" aria-label="${coins} coins"><i aria-hidden="true"></i>${coins}</span>`;
  }
  const bossBar = el('div', { class: 'dig-boss', hidden: true });
  function showBoss(hp) {
    bossBar.setAttribute('aria-label', `Boss: ${hp} of ${room.boss.hits} hits left`);
    bossBar.replaceChildren(...Array.from({ length: room.boss.hits }, (_, i) => el('i', { class: i < hp ? 'on' : '' })));
    if (!hp) bossBar.hidden = true;
  }
  function showDig() {
    const visit = room.era ? visitOf(child.id) : null;
    digChip.hidden = !visit && !room.trip;
    digMap.hidden = !visit && !room.trip;
    digMap.classList.toggle('is-trip', Boolean(room.trip));
    swingBtn.hidden = !visit && !room.trip;
    creepBtn.hidden = !room.trip;
    notesBtn.hidden = !room.trip;
    digSide.classList.toggle('is-trip', Boolean(room.trip));
    if (visit) { // the button shows the weapon in hand
      const w = weaponOf(digOf(child));
      swingBtn.firstChild.src = w.file;
      swingBtn.classList.remove('is-gold');
      swingBtn.setAttribute('aria-label', `Swing the ${w.name.toLowerCase()}`);
    }
    if (visit) startDigClock(canvas, child, visit.era, digTime);
    else if (room.trip) startDigClock(canvas, child, room.trip.place, digTime, 'game_trip');
    else stopDigClock();
    if (room.dig) sendDig(child); // the coins so far
    const fight = Boolean(visit) && room.kind === 'boss';
    bossBar.hidden = !fight;
    // The school map is for the main school only: not beneath it (Scott, 28 Dec 2026). The floors have their own.
    mapBtn.style.display = room.dig ? 'none' : '';
    showPurse();
    if (room.trip) showTrip();
    if (room.id === 'geography') readPhotos();
    if (!visit) return;
    if (fight) {
      digMap.hidden = true;
      if (!room.boss.started) { // every heart back for the fight (Scott)
        room.boss.started = true;
        if (visit.bun) { visit.bun = false; visit.hearts -= 1; } // a bun's life does not count against a boss
        visit.hearts = Math.max(visit.hearts, visit.most); // a spare life is kept
        setTimeout(() => { if (canvas.isConnected && room.kind === 'boss') newsBox(...BOSS_WORDS[room.boss.era].start); }, 500);
      }
      showHearts();
      showBoss(room.boss.hp);
      return;
    }
    visit.rooms[room.id].seen = true;
    showHearts();
    drawDigMap(visit);
    if (busyWith === visit.floor) return;
    busyWith = visit.floor; // said once, on coming down to this floor
    if (visit.floor === 15) setTimeout(awardBadges, 600); // Deep digger
    const words = visit.checkpoint ? DIG_WORDS.checkpoint : visit.floor === 1 && deepestOf(child, visit.era) <= 1 ? DIG_WORDS.firstRun : null;
    if (words) setTimeout(() => { if (canvas.isConnected && room.era) { playTwinkle(); newsBox(...words); } }, 600);
  }
  // A Time Machine badge just earned is said straight away.
  const awardBadges = () => checkBadges(child).then((fresh) => (fresh.length && canvas.isConnected ? showNewBadges(fresh) : null)).catch(() => {});
  let busyWith = 0; // the floor whose message has been shown
  function drawDigMap(visit) {
    digMap.innerHTML = `<b class="dig-floor">${DIG_WORDS.floor(visit.floor)}</b>${mazeMap(visit.rooms, room.id)}`;
  }
  // The combat button (Scott, 27 Dec 2026): touch moves the character, this swings. It answers as the
  // finger goes down, and works while another finger is steering. The space bar does the same.
  const swingBtn = el('button', { class: 'dig-swing', 'aria-label': 'Swing', hidden: true }, el('img', { alt: '', draggable: 'false' }));
  const swing = () => { if (current && !busy) current.swing(); };
  swingBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); swing(); });
  swingBtn.addEventListener('touchend', (e) => e.preventDefault()); // no pretend click or zoom after it
  swingBtn.addEventListener('click', (e) => { if (e.detail === 0) swing(); }); // from a keyboard
  function onKey(e) {
    if (!canvas.isConnected) { window.removeEventListener('keydown', onKey); return; }
    if (e.code !== 'Space' || e.repeat || (!room.era && !room.trip) || document.querySelector('.overlay')) return;
    e.preventDefault();
    swing();
  }
  window.addEventListener('keydown', onKey);
  // On a trip the same button is the camera, and this one beside it is for creeping up on animals.
  const creepBtn = el('button', { class: 'trip-creep', hidden: true, 'aria-pressed': 'false', onclick: () => {
    if (!room.trip) return;
    room.trip.creep = !room.trip.creep;
    playPop();
    showCreep();
  } }, el('span', { 'aria-hidden': 'true', html: FEET_ICON }), 'Creep');
  function showCreep() {
    creepBtn.classList.toggle('is-on', room.trip.creep);
    creepBtn.setAttribute('aria-pressed', String(room.trip.creep));
  }
  const HEART = (on) => `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 1.5 11.500 1.500 7.200 1.500 3.900 4 1.500 7 1.500c2 0 3.900 1.100 5 2.900 1.100-1.800 3-2.900 5-2.900 3 0 5.500 2.400 5.500 5.700C22.500 11.500 19 15 12 21z" fill="${on ? '#ff5a5a' : '#6d6675'}" stroke="#1d1b2a" stroke-width="2"/></svg>`;
  function showHearts() {
    const visit = visitOf(child.id);
    if (!visit) return;
    digChip.innerHTML = `<span class="dig-hearts" role="img" aria-label="${visit.hearts} of ${Math.max(visit.most, visit.hearts)} lives">${Array.from({ length: Math.max(visit.most, visit.hearts) }, (_, i) => HEART(i < visit.hearts)).join('')}</span>${visit.lid && room.kind !== 'boss' ? '<i class="dig-lid" role="img" aria-label="Dustbin lid ready"></i>' : ''}`;
    showPurse();
  }
  function showMaze() {
    const visit = visitOf(child.id);
    if (!visit || busy) return;
    const box = el('div', { class: 'dig-map-big', html: mazeMap(visit.rooms, room.id) });
    const home = el('button', { class: 'btn btn-ghost', onclick: () => { close(); playTwinkle(); enter('history', 'era'); } }, DIG_WORDS.goHome);
    const close = popup(DIG_WORDS.floor(visit.floor), `Find the way down. The boss is on floor ${Math.ceil(visit.floor / BOSS_EVERY) * BOSS_EVERY}.`, box,
      visit.notes.length ? el('div', { class: 'dig-notes' }, el('b', {}, 'Your fact notes'), ...visit.notes.map((n) => el('p', { 'data-audio-id': `${n.ask.id}.note` }, n.ask.note))) : null);
    const row = box.closest('.dialog').querySelector('.row');
    row.querySelector('.btn').textContent = 'Close';
    row.prepend(home);
  }
  // What the action tells us (js/world/dig-play.js), with its sounds.
  const digPlay = () => (room.era && visitOf(child.id) ? {
    visit: visitOf(child.id),
    weapon: weaponOf(digOf(child)),
    paused: () => busy || Boolean(document.querySelector('.overlay, .wm-overlay, .school-map')),
    on(what, data) {
      if (what === 'way') { playTwinkle(); drawDigMap(visitOf(child.id)); return; }
      if (what === 'down') { goDown(); return; }
      if (what === 'note') { playPage(); visitOf(child.id).notes.push(data); showNote(images, data); return; }
      const sound = { swing: playFlap, knock: playClack, break: playShuffle, hit: playPop, beaten: playPlop, coin: () => playCoins(1), heart: playTwinkle, hurt: playGloop,
        bossWarn: () => playBlips(4), bossCharge: playRumble, bossCrash: playShuffle, bossHit: playPop, bossClang: playClack, bossThrow: playFlap, bossLand: playPlop, bossRing: playBell, bossBeaten: playShuffle, feather: playTwinkle, blocked: () => playClink(2) }[what];
      if (sound) sound();
      if (what === 'coin' || what === 'heart' || what === 'hurt' || what === 'blocked') showHearts();
      if (what === 'hurt') { digChip.classList.remove('is-hurt'); void digChip.offsetWidth; digChip.classList.add('is-hurt'); }
      if (what === 'bossHit') showBoss(data);
      if (what === 'bossBeaten') { // kept at once, so nothing can lose it, then shown when the smoke clears
        const won = beatBoss(child, visitOf(child.id).era);
        pastBoss(child);
        setTimeout(() => bossWon(won), 2200);
      }
      if (what === 'out') setTimeout(outOfHearts, 700);
    },
  } : null);
  function goDown() {
    const id = nextFloor(child);
    if (!id) return;
    playRumble();
    enter(id, room.id);
  }
  // The last heart: a tenth of the coins are lost and the child wakes up in the Old History Room.
  function outOfHearts() {
    if (!canvas.isConnected || !visitOf(child.id)) return;
    const { floor, era } = visitOf(child.id);
    const from = checkpointOf(child, era);
    const reached = ` You reached floor ${floor}. Your deepest is floor ${deepestOf(child, era)}.${from === BOSS_EVERY ? ' You can go straight back to the boss.' : from > 1 ? ` You can start again from floor ${from}.` : ''}`;
    const lost = endVisit(child);
    const left = coinsOf(child);
    enter('history', 'era');
    setTimeout(() => {
      if (!canvas.isConnected) return;
      newsBox(DIG_WORDS.out[0], `${DIG_WORDS.out[1]} ${lost ? `You dropped ${lost} ${lost === 1 ? 'coin' : 'coins'} on the way and have ${left} left.` : 'You kept all your coins.'}${reached}`);
    }, 900);
  }

  // The golden hourglass of the day, and the hatch it opens (js/data/dig-feather.js: it was a feather at
  // first, so the code still says feather).
  // Finding it asks a times table: right gives the key, wrong sends it to a new hiding place (Scott).
  async function pickUpFeather() {
    const sum = featherSum(child);
    playPop();
    const answer = await askSum(images, DIG_WORDS.sum, sum);
    if (answer === null || !canvas.isConnected || featherFound(child)) return;
    if (answer !== sum.a * sum.b) {
      featherFlees(child);
      playShuffle();
      restartHere();
      newsBox(DIG_WORDS.fled[0], `${sum.a} × ${sum.b} = ${sum.a * sum.b}. ${DIG_WORDS.fled[1]}`);
      return;
    }
    findFeather(child);
    playTwinkle();
    restartHere();
    const pic = el('div', { class: 'dig-prize-pic' }, digPicture(images, 'gold_hourglass', 110));
    newsBox(...DIG_WORDS.feather, pic, nextFind());
  }
  function tryHatch() {
    const shown = room.props.some((p) => p.name === 'portal'); // still drawn open from before midnight
    if (!featherFound(child)) {
      if (shown) { room = forChild(ROOMS.atrium); restartHere(); }
      playClack();
      popup(...DIG_WORDS.sealed);
      return;
    }
    openHatch(child);
    room = forChild(ROOMS.atrium);
    restartHere();
    playRumble();
    playTada();
    if (current) current.burst({ x: 9, y: 21, w: 3 });
    newsBox(...DIG_WORDS.hatch);
  }

  // The golden compass and the Geography hatch: the same again, with a question about directions.
  async function pickUpCompass() {
    const q = compassQuestion(child);
    playPop();
    const answer = await askDirection(images, GEO_WORDS.ask, q);
    if (answer === null || !canvas.isConnected || compassFound(child)) return;
    if (answer !== q.answers[0]) {
      compassFlees(child);
      playShuffle();
      restartHere();
      newsBox(GEO_WORDS.fled[0], `The answer is ${q.answers[0]}. ${GEO_WORDS.fled[1]}`);
      return;
    }
    findCompass(child);
    playTwinkle();
    restartHere();
    newsBox(...GEO_WORDS.found, el('div', { class: 'dig-prize-pic' }, digPicture(images, 'gold_compass', 110)), nextFind());
  }
  function tryGeoHatch() {
    if (!compassFound(child)) {
      room = forChild(ROOMS.atrium); // shut again, if it was still drawn open from before midnight
      restartHere();
      playClack();
      popup(...GEO_WORDS.sealed);
      return;
    }
    openGeoHatch(child);
    room = forChild(ROOMS.atrium);
    restartHere();
    playRumble();
    playTada();
    if (current) current.burst({ x: 30, y: 21, w: 3 });
    newsBox(...GEO_WORDS.hatch);
  }
  // The Old Geography Room's globe, journal and shop.
  function useGeography(what) {
    if (what === 'globe') { openGlobe(); return; }
    playPop();
    if (what === 'journal') openJournal(); else showDigShop(child, { which: 'trip', onChange: showPurse });
  }
  // The journal: the best photo of every animal, place by place.
  function openJournal() {
    const missing = (kind, had) => el('div', { class: 'trip-photo is-missing' }, el('span', { class: 'photo-gap', 'aria-hidden': 'true' }, '?'),
      el('div', { class: 'photo-words' }, el('b', {}, ANIMALS[kind].name), el('small', {}, had ? 'The picture is not on this device yet' : 'Not photographed yet')));
    const pages = PLACES.filter(placeOpen).map((p) => {
      const kinds = Object.keys(TRIPS[p.id].animals);
      const got = kinds.filter((k) => starsOf(child, p.id, k)).length;
      return el('section', { class: 'journal-page' }, el('h3', {}, p.name),
        el('p', { class: 'dig-small' }, `${got} of ${kinds.length} animals.${missionDone(child, p.id) ? ' Mission complete!' : ''}`),
        el('div', { class: 'trip-photos' }, ...kinds.map((k) => {
          const photo = photoOf(child.id, p.id, k);
          return photo ? el('button', { class: 'photo-button', 'aria-label': `Read about the ${ANIMALS[k].name.toLowerCase()}`, onclick: () => openAnimal(p.id, k, photo) }, photoCard(k, photo)) : missing(k, starsOf(child, p.id, k));
        })));
    });
    popup(...GEO_WORDS.journal, ...pages, el('h3', {}, 'More places to come'), el('ol', { class: 'geo-places' }, ...PLACES.filter((p) => !placeOpen(p)).map((p) => el('li', {}, p.name))));
  }
  function openAnimal(place, kind, photo) {
    playPage();
    const facts = TRIPS[place].facts[kind];
    popup(ANIMALS[kind].name, null, el('img', { class: 'journal-photo', src: photo.src, alt: `Your photo of a ${ANIMALS[kind].name.toLowerCase()}` }), starRow(photo.stars),
      el('ul', { class: 'journal-facts' }, ...facts.map((f, n) => el('li', { 'data-audio-id': `${TRIPS[place].pre}.fact.${kind}.${n + 1}` }, f))));
    if (canSpeak()) lastDialog().querySelector('.row').prepend(el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(facts.join(' ')) }, icon('speaker')));
  }
  // The best photo of each place is pinned in its box on the wall. The list is filled in as pictures arrive.
  const pins = [];
  let photosRead = null;
  function pinPhotos() {
    pins.length = 0;
    PLACES.forEach((p, i) => {
      const best = p.open && bestOf(child.id, p.id);
      if (!best) return;
      const img = new Image();
      img.src = best.src;
      pins.push({ img, x: 5 + i * 30, y: 15, w: 24, h: 18 });
    });
  }
  function readPhotos() {
    pinPhotos();
    if (!photosRead) photosRead = loadPhotos(child).then((ok) => { if (ok) pinPhotos(); else photosRead = null; });
    sendPhotos(child);
  }

  // ---------- Trips with the globe (js/data/trip.js, project doc app/geography-trips.md) ----------
  // A place opens once a mission has been completed in the one before it. The Tester can always go (Scott).
  const placeOpen = (p) => Boolean(p.open) && (!p.after || isTester(child.id) || missionDone(child, p.after));
  function openGlobe() {
    playTwinkle();
    let close = () => {};
    const go = async (place) => {
      close();
      const packed = await packBag(place, { onPick: playPop, onPacked: playTwinkle });
      if (!packed || !canvas.isConnected) return;
      const back = () => again({ room: 'geography', entry: ROOMS.geography.entries.trip });
      guardPlay(child, () => {
        if (!canvas.isConnected) { back(); return; }
        playRumble();
        enter(startTrip(child, place, packed), room.id);
      }, { onBack: back });
    };
    const list = el('ol', { class: 'era-list' }, ...PLACES.map((p) => el('li', { class: `era${placeOpen(p) ? '' : ' is-locked'}` },
      el('span', { class: 'era-words' }, el('b', {}, p.name)),
      placeOpen(p) ? el('span', { class: 'era-go' }, el('button', { class: 'btn btn-small', 'aria-label': `Go to ${p.name}`, onclick: () => go(p.id) }, 'Go')) : el('span', { class: 'era-state' }, p.open ? GEO_WORDS.locked : 'Coming soon'))));
    close = popup(...GEO_WORDS.globe, list);
    const done = list.closest('.dialog').querySelector('.row .btn');
    done.textContent = 'Close';
    done.classList.add('btn-ghost');
  }
  // The supplies and the corner map, and what to do on arriving.
  let tripDot = null;
  function showTrip() {
    const { trip } = room;
    showSupplies();
    showCreep();
    showNoteCount();
    const { golden } = trip.gear; // the golden camera from the shop makes the button gold
    swingBtn.firstChild.src = golden ? 'img/world/amazon/gear/golden_camera.png' : 'img/world/amazon/camera.png';
    swingBtn.classList.toggle('is-gold', golden);
    swingBtn.setAttribute('aria-label', 'Take a photo');
    tripDot = tripMap(trip, trip.at || { x: room.start.x + 0.5, y: room.start.y + 0.5 });
    digMap.setAttribute('aria-label', `${placeNow().words.map}. Tap to make it bigger.`);
    digMap.replaceChildren(el('span', { class: 'trip-map-icon', 'aria-hidden': 'true', html: MAP_ICON }), tripLabel, tripDot.box); // the icon is for phones, in place of the small map
    showAim();
    if (trip.told) return;
    trip.told = true;
    const m = placeNow().missions[trip.mission];
    setTimeout(() => {
      if (!canvas.isConnected || !room.trip) return;
      playTwinkle();
      // How the camera works is only said the first time on this device.
      const key = `goshawk.trip.${child.id}.told`;
      let tips = true;
      try { tips = !localStorage.getItem(key); localStorage.setItem(key, '1'); } catch { /* said again next time */ }
      newsBox(m.name, m.start, ...clueLines(trip), el('p', {}, placeNow().words.notesTip), tips ? el('p', { class: 'dig-small' }, placeNow().words.camera) : null);
      const box = lastDialog();
      const row = box.querySelector('.row');
      row.querySelector('.btn').textContent = placeNow().words.go;
      if (canSpeak()) {
        const words = [...box.querySelectorAll('h2, p, li')].map((n) => n.textContent.replace(/([^.!?])$/, '$1.')).join(' ');
        row.prepend(el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(words) }, icon('speaker')));
      }
    }, 700);
  }
  // Over the corner map: how many photos towards the clue, then where to look.
  const tripLabel = el('b', { class: 'dig-floor' });
  function showAim() {
    const { trip } = room;
    const stage = trip.quiz && trip.quiz.stage;
    tripLabel.replaceChildren(trip.done ? 'Found!' : stage === 'note' ? placeNow().words.noteLabel : stage === 'again' ? placeNow().words.againLabel : trip.clue ? placeNow().words.look(trip.square) : placeNow().words.photos(trip.shots));
  }
  // The three steps, ticked off as they are done, for the start and the big map.
  const clueLines = (trip) => {
    if (trip.done) return [];
    const [photos, bridge, find] = placeNow().words.steps(placeNow().missions[trip.mission].name);
    const line = (done, words) => el('li', { class: done ? 'is-done' : '' }, words);
    return [el('ol', { class: 'trip-todo' }, line(trip.clue, photos), line(trip.land.bridges.some((b) => b.mended), bridge), line(false, trip.quiz && trip.quiz.stage === 'note' ? placeNow().words.noteStep : trip.quiz && trip.quiz.stage === 'again' ? placeNow().words.againStep : trip.clue ? `${find} ${placeNow().words.clue(trip.square, trip.grid.letters)[1]}` : find))];
  };
  // The third photo has been taken: here is the clue, and the corner map shows it.
  function giveClue() {
    playFanfare();
    showTrip();
    newsBox(...placeNow().words.clue(room.trip.square, room.trip.grid.letters));
  }
  // ---------- Puzzles on the trip (js/screens/trip-puzzles.js) ----------
  const paidCoins = (coins) => { earn(child, coins); showPurse(); };
  const earnedLine = (trip) => el('p', {}, el('b', {}, placeNow().words.earned(trip.earned)));
  // A wrong answer costs a supply (Scott). Returns false if that was the last one.
  let lost; // what to say instead of losing a supply, when the first aid kit has saved it
  function wrongAnswer() {
    const { trip } = room;
    lost = loseSupply() ? placeNow().words.kitSaved : undefined;
    playClack();
    showSupplies();
    digChip.classList.remove('is-hurt'); void digChip.offsetWidth; digChip.classList.add('is-hurt');
    return trip.supplies > 0;
  }
  const stillOn = (trip) => canvas.isConnected && room.trip === trip && trip.supplies > 0;
  let puzzling = false; // one at a time
  function fixBridge(n) {
    const first = !room.trip.land.bridges.some((b) => b.mended);
    mend(n);
    restartHere();
    playShuffle();
    playTada();
    if (first) paidCoins(TRIP_COINS.puzzle); // one puzzle a trip
    trekToast('mended', `${placeNow().words.mended}${first ? ` ${placeNow().words.coins(TRIP_COINS.puzzle)}` : ''}`);
  }
  async function mendBridge(n) {
    const { trip } = room;
    if (puzzling || !trip || trip.land.bridges[n].mended) return;
    if (trip.puzzle !== 'rope') { // no question here: the rope has to be dug up first
      if (!trip.rope) { playClack(); popup(...placeNow().words.needRope); return; }
      fixBridge(n);
      return;
    }
    puzzling = true;
    try {
      while (stillOn(trip)) {
        // The same question until it is answered, even if the child goes away and comes back.
        const q = trip.land.bridges[n].ask || ropeQuestion(trip.year);
        trip.land.bridges[n].ask = q;
        const answer = await askRope(q);
        if (answer === null || !stillOn(trip)) return;
        trip.land.bridges[n].ask = null;
        if (answer) {
          fixBridge(n);
          return;
        }
        const left = wrongAnswer();
        await showWhy({ title: 'That rope will not fit', why: q.why, lost, next: left ? 'Try a new one' : 'OK' });
        if (!left) { outOfSupplies(); return; }
      }
    } finally { puzzling = false; }
  }
  const trailWords = () => {
    const { trail, year, puzzle } = room.trip;
    if (puzzle === 'map') return showOldMap({ at: trail.at, marks: trail.marks, clue: trail.clue });
    return showTrailClue({ clue: trail.clue, names: Number(year) <= 4 });
  };
  async function readStone() {
    const { trip } = room;
    if (puzzling || !trip || !trip.trail.on) return;
    puzzling = true;
    playPage();
    if (!trip.trail.number) { nextMarks(); restartHere(); }
    await trailWords();
    puzzling = false;
  }
  async function digHere(n) {
    const { trip } = room;
    if (puzzling || !trip || !trip.trail.marks[n]) return;
    puzzling = true;
    try {
      const { trail } = trip;
      const mark = trail.marks[n];
      const went = mark.symbol ? `You dug at the ${mark.symbol}.` : `You went ${POINTS[mark.dir]}.`;
      const { why } = trail.clue;
      const found = digMark(n);
      playShuffle();
      if (found === 'wrong') {
        const left = wrongAnswer();
        await showWhy({ title: 'Nothing here!', why: `${went} ${why}`, lost, next: left ? 'Get a new clue' : 'OK' });
        if (!left) { outOfSupplies(); return; }
        if (!stillOn(trip)) return;
        nextMarks(true);
        restartHere();
        playPage();
        await trailWords();
        return;
      }
      restartHere();
      if (found === 'next') { playTwinkle(); await trailWords(); return; }
      playTada();
      newsBox(...placeNow().words.rope);
    } finally { puzzling = false; }
  }
  const starRow = (n) => el('span', { class: 'photo-stars', role: 'img', 'aria-label': `${n} of 3 stars` }, ...[1, 2, 3].map((i) => el('i', { class: i <= n ? 'on' : '' }, icon('star'))));
  const photoCard = (kind, { stars, src }, ...more) => el('figure', { class: 'trip-photo' }, el('img', { src, alt: ANIMALS[kind].name }), el('figcaption', {}, el('b', {}, ANIMALS[kind].name), starRow(stars), ...more));
  const photoShelf = (trip) => (Object.keys(trip.photos).length ? el('div', {}, el('h3', {}, placeNow().words.yours), el('div', { class: 'trip-photos' }, ...Object.entries(trip.photos).map(([kind, p]) => photoCard(kind, p, factLine(p.fact))))) : null);
  const factLine = (fact) => el('small', { class: 'photo-fact', 'data-audio-id': fact.id }, fact.text);
  // An animal's five facts take turns, remembered on this device so the next trip carries on.
  const factTurns = {};
  function nextFact(kind, list = placeNow().facts[kind]) {
    const key = `goshawk.trip.${child.id}.facts`;
    try { Object.assign(factTurns, JSON.parse(localStorage.getItem(key)) || {}); } catch (e) { /* kept while open */ }
    const n = (factTurns[kind] || 0) % list.length;
    factTurns[kind] = n + 1;
    try { localStorage.setItem(key, JSON.stringify(factTurns)); } catch (e) { /* kept while open */ }
    return { id: `${placeNow().pre}.fact.${kind}.${n + 1}`, text: list[n] };
  }
  let photoShown = null;
  // A photo just taken drops in at the side for a moment, with a tip for a better one. Play goes on.
  function showPhoto(photo) {
    photo.fact = nextFact(photo.kind);
    const { clue, coins } = keepPhoto(photo);
    paidCoins(coins);
    const kept = keepForGood(child, room.trip.place, photo);
    if (kept.paid) kept.paid.then(() => { if (canvas.isConnected) refreshStars(); });
    const news = [kept.fresh ? placeNow().words.newAnimal(kept.stars) : kept.better ? placeNow().words.better : null, coins ? placeNow().words.coins(coins) : null].filter(Boolean);
    playClack();
    if (photo.stars === 3) playTada(); else playTwinkle();
    document.querySelectorAll('.dorm-toast').forEach((t) => t.remove());
    if (photoShown) photoShown.remove();
    const tip = photo.stars === 3 ? placeNow().words.perfect : placeNow().words.tips[photo.close ? 'moment' : 'close'];
    // The card stays long enough to read the fact. Tap the cross to close it sooner.
    const card = el('div', { class: 'trip-photo-new', role: 'status' }, photoCard(photo.kind, photo, ...news.map((n) => el('small', { class: 'photo-news' }, n)), factLine(photo.fact), el('small', {}, tip),
      el('div', { class: 'trip-photo-buttons' },
        canSpeak() ? el('button', { class: 'speak-btn', 'aria-label': 'Read aloud', onclick: () => speak(photo.fact.text) }, icon('speaker')) : null,
        el('button', { class: 'world-fact-close', 'aria-label': 'Close', onclick: () => card.remove() }, icon('close')))));
    photoShown = card;
    document.querySelector('.world').append(card);
    setTimeout(() => card.remove(), 12000);
    showAim();
    if (clue) {
      // Once the photo's card has been read: when it is closed, or after a few seconds.
      const { trip } = room;
      const from = Date.now();
      const wait = setInterval(() => {
        if (!canvas.isConnected || room.trip !== trip || trip.done) { clearInterval(wait); return; }
        if ((card.isConnected && Date.now() - from < 7000) || document.querySelector('.overlay')) return;
        clearInterval(wait);
        card.remove();
        giveClue();
      }, 300);
    }
  }
  const lastDialog = () => [...document.querySelectorAll('.overlay .dialog')].pop();
  function showSupplies() {
    const { supplies, kit } = room.trip;
    const most = Math.max(SUPPLIES, supplies); // the sixth only shows once it is found, as a spare life does
    digChip.innerHTML = `<span class="trip-supplies${most + Number(kit) > 7 ? ' is-many' : ''}" role="img" aria-label="${supplies} of ${most} supplies">${Array.from({ length: most }, (_, i) => `<i class="${i < supplies ? 'on' : ''}"></i>`).join('')}</span>${kit ? '<i class="trip-kit" role="img" aria-label="First aid kit ready"></i>' : ''}`;
  }
  function showTripMap() {
    const { trip } = room;
    if (!trip || busy || !current) return;
    playPage();
    const at = current.position();
    const map = tripMap(trip, { x: at.px / 16, y: at.py / 16 }, true);
    popup(placeNow().missions[trip.mission].name, trip.done ? placeNow().words.done[0] : null, map.box, trip.gear.binoculars ? el('p', { class: 'dig-small' }, placeNow().words.paws) : null, ...clueLines(trip), earnedLine(trip), photoShelf(trip));
    withHome('Close');
  }
  // Adds a Go home button to the pop-up just opened. stay: the words on the button that closes it.
  function withHome(stay) {
    const row = lastDialog().querySelector('.row');
    const shut = row.querySelector('.btn');
    shut.textContent = stay;
    row.prepend(el('button', { class: 'btn btn-ghost', onclick: () => { shut.click(); goHomeFromTrip(); } }, placeNow().words.home));
  }
  function goHomeFromTrip() {
    if (!room.trip || busy) return;
    playSplash();
    enter('geography', 'trip');
    endTrip();
  }
  function useTrek({ trek: what, bridge, mark }) {
    if (what === 'bridge') { mendBridge(bridge); return; }
    if (what === 'stone') { readStone(); return; }
    if (what === 'mark') { digHere(mark); return; }
    if (what === 'canoe') { playPop(); popup(...placeNow().words.canoe, earnedLine(room.trip), photoShelf(room.trip)); withHome(placeNow().words.stay); return; }
    if (!room.trip.done) foundMission(); else popup(...placeNow().words.done);
  }
  function foundMission() {
    const { trip } = room;
    if (trip.done || document.querySelector('.overlay')) return;
    if (trip.quiz) { missionQuiz(); return; } // been here before
    playTada();
    newsBox(...placeNow().missions[trip.mission].found, el('p', {}, el('b', {}, placeNow().words.quizReady(myNotes().length, trip.notes.length))));
    const button = lastDialog().querySelector('.row .btn');
    button.textContent = placeNow().words.quizGo;
    button.addEventListener('click', () => missionQuiz());
  }
  // The explorer's notes: picked up on the way, and there to look things up in when the questions come.
  const myNotes = () => room.trip.notes.filter((n) => n.got).map((n) => n.topic);
  function showNoteCount() {
    const { notes } = room.trip;
    notesBtn.replaceChildren(el('span', { html: NOTE_ICON }), placeNow().words.notes(myNotes().length, notes.length));
  }
  function openNotes(back = 'Close') {
    playPage();
    return showNotes({ topics: myNotes(), title: placeNow().words.notesTitle, none: placeNow().words.noNotes, back });
  }
  const askNow = (more) => askMission({ ...more, onNotes: myNotes().length ? () => openNotes('Back to the question') : null });
  // The questions at the mission (Scott, 29 Dec 2026): 2 of 3 right and the flag can go up. If not, a child who
  // missed a note that would have helped goes to find it; one who has it reads it again. Then a fresh question
  // on it opens the way. Nothing is lost.
  async function missionQuiz() {
    const { trip } = room;
    if (puzzling || !trip || trip.done) return;
    puzzling = true;
    try {
      const quiz = startQuiz();
      const of = quiz.topics.length;
      while (quiz.stage === 'asking') {
        const topic = quiz.topics[quiz.at];
        const right = await askNow({ topic, turn: quiz.at + 1, of });
        if (right === null || !stillOn(trip)) return;
        const stage = markQuiz(right);
        if (stage === 'again') {
          playPage();
          await showExplorerNote({ topic: quiz.topic, title: 'Not quite yet', words: placeNow().words.noteAgain(quiz.right, of), next: 'I am ready' });
          if (!stillOn(trip)) return;
        }
        if (stage !== 'note') continue;
        showTrip();
        playPage();
        newsBox(...placeNow().words.failed(quiz.right, of));
        lastDialog().querySelector('.row .btn').textContent = placeNow().words.failedGo;
        return;
      }
      if (quiz.stage === 'note') { playPop(); trekToast('needNote', placeNow().words.needNote); return; }
      while (quiz.stage === 'again') {
        const { topic } = quiz;
        const right = await askNow({ topic, again: true });
        if (right === null || !stillOn(trip)) return;
        if (right) { passQuiz(); quiz.right = 0; showTrip(); break; }
        playPage();
        await showExplorerNote({ topic, words: 'Read it once more, then have another go.', next: 'Try again' });
        if (!stillOn(trip)) return;
      }
      raiseFlag(quiz.right, of);
    } finally { puzzling = false; }
  }
  async function pickUpNote(n) {
    const { trip } = room;
    if (puzzling || !trip || trip.notes[n].got || document.querySelector('.overlay')) return;
    puzzling = true;
    try {
      const looking = trip.quiz && trip.quiz.stage === 'note';
      const topic = takeNote(n);
      playPage();
      showTrip();
      await showExplorerNote({ topic, words: !looking ? placeNow().words.noteTaken : trip.quiz.stage === 'again' ? placeNow().words.noteHelps : placeNow().words.noteMore, next: 'Got it' });
    } finally { puzzling = false; }
  }
  // right: how many were right first time, or 0 after the note.
  function raiseFlag(right, of) {
    const { trip } = room;
    playTada();
    let planted = false;
    const flag = () => {
      if (planted || !canvas.isConnected || room.trip !== trip || !current) return;
      planted = true;
      plantFlag();
      paidCoins(TRIP_COINS.mission);
      const sure = missionDone(child, trip.place) ? 0 : DIG_STARS.first;
      const opens = PLACES.filter((p) => p.after === trip.place && !placeOpen(p)); // the first mission opens the next place
      const paid = finishMission(child, trip.place);
      paid.then(() => { if (canvas.isConnected) refreshStars(); });
      restartHere();
      playFanfare();
      if (current) current.burst({ x: trip.land.goal.x - 1, y: trip.land.goal.y - 1, w: 4 });
      setTimeout(async () => {
        const stars = await Promise.race([paid, new Promise((r) => { setTimeout(r, 2500, sure); })]); // a slow connection never holds this up
        if (canvas.isConnected && room.trip === trip && !document.querySelector('.overlay')) { newsBox(...placeNow().words.done, el('p', {}, el('b', {}, placeNow().words.prize(stars, TRIP_COINS.mission))), ...opens.map((p) => el('p', {}, GEO_WORDS.opened(p.name)))); withHome(placeNow().words.stay); }
      }, 1800);
    };
    newsBox(...placeNow().words.passed(right, of));
    const button = lastDialog().querySelector('.row .btn');
    button.textContent = placeNow().words.flag;
    button.addEventListener('click', flag);
  }
  // What the jungle tells us (js/world/trek-play.js), with its sounds.
  const trekPlay = () => ({
    trip: room.trip,
    paused: () => busy || Boolean(document.querySelector('.overlay, .wm-overlay, .school-map')),
    on(what, data) {
      const { trip } = room;
      if (!trip) return;
      if (what === 'moved') { trip.at = data; if (tripDot) tripDot.move(data); return; }
      if (what === 'found') { foundMission(); return; }
      if (what === 'photo') { showPhoto(data); return; }
      if (what === 'bridge') { mendBridge(data); return; }
      if (what === 'stone') { readStone(); return; }
      if (what === 'note') { pickUpNote(data); return; }
      if (what === 'noAnimal') { playClack(); trekToast(what, placeNow().words.noAnimal); return; }
      if (what === 'fled') { playFlap(); trekToast(what, placeNow().words.fled(ANIMALS[data].name)); return; }
      if (what === 'out') { setTimeout(outOfSupplies, 1200); return; }
      if (what === 'wait') { playBlips(2); trekToast('ants-wait', placeNow().words.wait); return; }
      if (what === 'rainStarts') { playSplash(); return; }
      const sound = { mud: playGloop, ants: playClack, antsSaved: playTwinkle, rain: playSplash, supply: playTwinkle, full: playPop, mudHelped: playGloop, rainHelped: playSplash }[what];
      if (sound) sound();
      trekToast(what, placeNow().words[what]);
      if (['ants', 'antsSaved', 'supply'].includes(what)) showSupplies();
      if (what === 'ants') { digChip.classList.remove('is-hurt'); void digChip.offsetWidth; digChip.classList.add('is-hurt'); }
    },
  });
  // One message at a time.
  function trekToast(what, text) {
    document.querySelectorAll('.dorm-toast').forEach((t) => t.remove());
    toastStar(text, { ms: 3200, wraps: true });
  }
  function outOfSupplies() {
    if (!canvas.isConnected || !room.trip) return;
    document.querySelectorAll('.overlay').forEach((o) => { const b = o.querySelector('.row .btn:last-child'); if (b) b.click(); });
    const said = placeNow().words.out; // the trip is over by the time it is shown
    const photos = photoShelf(room.trip); // every photo comes home (Scott)
    const dropped = el('p', {}, placeNow().words.dropped(dropCoins(child)));
    goHomeFromTrip();
    setTimeout(() => { if (canvas.isConnected) newsBox(...said, dropped, photos); }, 900);
  }

  async function bossWon(won) {
    const mine = visitOf(child.id);
    if (!canvas.isConnected || !mine || room.kind !== 'boss') return;
    const stars = await won;
    if (!canvas.isConnected) return;
    addWayHome(visitRoom(child.id, room.id));
    openBelow();
    room = forChild(visitRoom(child.id, room.id));
    restartHere();
    playTada();
    if (current) { const at = current.position(); current.burst({ x: at.x - 1, y: at.y - 2, w: 3 }); }
    await showBossPrize(images, { stars, name: BOSS_WORDS[mine.era].name, last: mine.era === ERAS[ERAS.length - 1].id });
    if (canvas.isConnected) await bossBonus(mine.era);
    if (canvas.isConnected) await awardBadges();
    if (canvas.isConnected) newsBox(...DIG_WORDS.below);
  }

  // One more question, after every boss win: right gives coins and a life for going deeper.
  async function bossBonus(era) {
    const question = bonusQuestion(child, era);
    const now = visitOf(child.id);
    const answer = await askBonus(images, question, BONUS_COINS, Boolean(now) && now.hearts < now.limit);
    const visit = visitOf(child.id);
    if (!answer || !canvas.isConnected || !visit) return;
    const right = answer === 'right';
    const heart = right && visit.hearts < visit.limit;
    if (right) {
      if (heart) visit.hearts += 1;
      changeDig(child, { coins: coinsOf(child) + BONUS_COINS });
      sendDig(child);
      playTada();
      showHearts();
    } else playClack();
    await showBonus(question, { right, coins: BONUS_COINS, heart });
  }

  // A relic chest: one history question. Right opens it; wrong still gives a few coins, and never stops the child going deeper.
  async function openChest() {
    const { chest } = room.chest ? room : visitRoom(child.id, room.id);
    if (chest.state === 'open') { popup(...DIG_WORDS.chestEmpty); return; }
    if (chest.state === 'locked') { popup(...DIG_WORDS.chestLocked); return; }
    playPop();
    const answer = await askChest(images, chest);
    if (answer === 'later' || !canvas.isConnected) return;
    if (answer === 'wrong') {
      chest.state = 'locked';
      playClack();
      changeDig(child, { coins: coinsOf(child) + WRONG_COINS });
      sendDig(child);
      showHearts();
      await showWrong(chest, WRONG_COINS);
      return;
    }
    chest.state = 'open';
    // A right answer gives a heart back.
    const heart = visitOf(child.id).hearts < visitOf(child.id).limit;
    if (heart) visitOf(child.id).hearts += 1;
    const prop = room.props.find((p) => p.name === pieceOf('chest'));
    if (prop) prop.name = pieceOf('chest_open');
    if (chest.fresh) {
      const relics = relicsOf(visitOf(child.id).era);
      keepRelic(child, chest.relic.id).then(() => { if (canvas.isConnected) refreshStars(); });
      restartHere();
      playTada();
      await showPrize(images, { relic: chest.relic, stars: DIG_STARS.relic, found: relics.filter((r) => hasRelic(child, r.id)).length, of: relics.length, heart });
      if (canvas.isConnected) await awardBadges();
      return;
    }
    changeDig(child, { coins: coinsOf(child) + AGAIN_COINS });
    sendDig(child);
    const stars = await payAgain(child);
    if (!canvas.isConnected) return;
    restartHere();
    playTada();
    await showPrize(images, { chest: pieceOf('chest_open'), stars, coins: AGAIN_COINS, heart });
  }
  // Every few seconds in an era: a warning when the daily time is nearly up, and home when it is, or
  // when quiet hours begin (once any question has been answered).
  function digTime(status) {
    if (!status.quiet && !status.timeUp) { if (canvas.isConnected) warnIfLow(child, status); return; }
    if (!canvas.isConnected || (!room.era && !room.trip) || busy || document.querySelector('.overlay')) return;
    stopDigClock(canvas);
    const back = room.trip ? () => again({ room: 'geography', entry: ROOMS.geography.entries.trip }) : () => again({ room: 'history', entry: ROOMS.history.entries.era });
    stopHere();
    sendDig(child);
    if (status.quiet) showRest(child, { onBack: back, until: status.until });
    else showTimesUp(child, { onBack: back, retry: back });
  }

  const hud = el('div', { class: 'world-hud' }, title, nextBtn, digChip, el('div', { class: 'world-counts' }, purse, starChip));

  // The whole school map. Each room is drawn as it is for this child (dorm decorations and pets,
  // trophies), but never today's hidden things: the cheese string, treasures, coin or lost property.
  function showMap() {
    if (!current || busy) return;
    const at = current.position();
    const rooms = MAP_ROOMS.filter((r) => ROOMS[r.id] && (upstairs || !r.upstairs)).map((r) => {
      const dressed = dress(forChild(ROOMS[r.id]), { forMap: true });
      return { ...r, picture: roomPicture(images, dressed), w: dressed.grid[0].length, h: dressed.grid.length, head: (dressed.head || []).length };
    });
    const map = openMap({ rooms, here: { room: room.id, x: at.x, y: at.y }, look: renderCharacter(child.avatar), onGo: goToRoom, marks: mapMarks([]), upstairs });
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
    if (!canvas.isConnected) {
      // Left behind (a lesson, a game or another profile): let go of everything, or each visit's
      // pictures stay in memory and the whole app slows down.
      clearInterval(ambient);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('goshawk-saved', onSaved);
      stopDigClock(canvas);
      return;
    }
    if (!current || busy) return;
    ambientBeat += 1;
    // Room ambience: soft water near a pond, and a rare far-off school bell.
    const amb = room.ambience;
    if (amb) {
      const at = current.position();
      if (amb.water && ambientBeat % 2 === 0 && tilesFrom(at, amb.water) <= 3) playTrickle();
      if (amb.bell && ambientBeat % 150 === 90) playBell();
    }
    if (room.trip) sceneryFact();
    // At a party, a little confetti now and then.
    if (ambientBeat % 14 === 7 && partyHere()) { const p = current.position(); current.burst({ x: p.x - 3 + Math.floor(Math.random() * 6), y: p.y - 4, w: 2 }); }
    const near = current.near();
    if (!near) return;
    if (near.look === 'clock') playTick();
    if (near.arcade && ambientBeat % 3 === 0) playBlips(2);
  }, 1000);


  show(backTo(el('div', { class: 'world' }, canvas, hud, digSide, bossBar, creepBtn, swingBtn, mapBtn, menuBtn, fade), askLeave));

  // Walking up to something worth knowing about shows a fact, once a trip. It waits for anything else on screen.
  function sceneryFact() {
    const { trip } = room;
    if (factCard || document.querySelector('.overlay, .trip-photo-new')) return;
    trip.began = trip.began || Date.now();
    if (Date.now() - trip.began < 9000) return; // let a child get going first
    const at = current.position();
    const close = (x, y, tiles) => Math.hypot(x - at.px / 16, y - at.py / 16) <= tiles;
    const { goal, start: from, props } = trip.land;
    const scene = ({ topic, props: names, mission, start: first, tiles }) => (names ? props.some((p) => names.includes(p.name) && close(p.x, p.y, tiles))
      : mission ? trip.mission === topic && close(goal.x, goal.y, tiles) : first && close(from.x, from.y, tiles));
    trip.seen = trip.seen || new Set();
    const next = placeNow().scenes.find((c) => !trip.seen.has(c.topic) && scene(c));
    if (!next) return;
    const { topic } = next;
    trip.seen.add(topic);
    const { title, facts } = placeNow().scenery[topic];
    const fact = nextFact(topic, facts);
    showCard(null, title, fact.id, fact.text, 12000);
    factCard.node.classList.add('is-trip');
  }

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
    // The dorm: the paint pots and the paw crate open the shop, each on its own tab.
    if (spot.dormShop) { playPop(); return openDormShop(spot.dormShop); }
    if (spot.frame) return openFrame(child, spot.frame);
    if (spot.soon) { playClack(); popup('Coming soon!', 'This room is not ready yet. Come back another day!'); return; }
    if (spot.jar) return openJar();
    if (spot.portal && caveOff) { popup('The portal is closed', 'A heavy wooden lid covers the way down. There is an hourglass shaped keyhole in it.'); return; }
    if (spot.portal && digOpen && !hatchOpen(child)) return tryHatch();
    if (spot.geography) {
      if (!geoOpen) { playClack(); popup(...GEO_WORDS.soon); return; }
      if (!geoHatchOpen(child)) return tryGeoHatch();
      playRumble();
      enter('geography', room.id);
      return;
    }
    if (spot.compass) return pickUpCompass();
    if (spot.geo) return useGeography(spot.geo);
    if (spot.trek) return useTrek(spot);
    if (spot.feather) return pickUpFeather();
    if (spot.portal && digOpen) { playRumble(); enter('history', room.id); return; }
    if (spot.cake) { playPop(); playTada(); if (current) current.burst(spot); return showCard(spot, 'Party cake', 'jar.cake', CAKE[Math.floor(Math.random() * CAKE.length)], true); }
    if (spot.arcade) return openArcade(spot);
    if (spot.game) openGame(spot);
    if (spot.timeMachine) openTimeMachine();
    if (spot.timeHome) { playTwinkle(); enter('history', 'era'); }
    if (spot.chest) openChest();
    if (spot.museumDig) openDigMuseum();
    if (spot.digShop) { playPop(); showDigShop(child, { onChange: showPurse }); }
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
    if (auto) setTimeout(() => { if (factCard && factCard.node === node) closeFact(); }, auto === true ? 7000 : auto);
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
    if (!house || !(house.jar.party || house.jar.held)) return false;
    const { last, filled, party, held } = house.jar;
    const key = `goshawk.jar.${child.id}.party`;
    try { if (localStorage.getItem(key) === last.started) return false; } catch { return false; }
    payFullJar(house.children, last).then(() => {
      try { localStorage.setItem(key, last.started); } catch { /* shown again next time */ }
      refreshStars();
    }).catch(() => { /* offline: tried again next time */ });
    const team = house.children.length > 1;
    const stars = `${team ? 'Everyone gets' : 'You get'} ${HOUSE.fullStars} stars${party ? `, and there is a party in the hall for ${HOUSE.partyDays} days` : ''}!`;
    newsBox('The house points jar is full!', `${held ? FULL_NOTE : `${team ? 'You all filled it together' : 'You filled it with your learning'}.`} ${stars}`,
      last.reward ? el('p', { class: 'jar-reward' }, icon('star'), el('span', {}, el('small', {}, 'Your prize'), last.reward)) : null,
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
    const at = current.position();
    let snapshot = null;
    try { snapshot = canvas.toDataURL('image/jpeg', 0.7); } catch { snapshot = null; }
    current.stop();
    current = null;
    // Back on the mat in front of the mirror, facing the room (or where they were, from the star button).
    const back = () => again({ room: room.id, entry: room.mat || { x: at.x, y: at.y, dir: 'down' } });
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

  // The museum in the Old History Room: the bosses beaten, each with a quiz on its era, and the relics found.
  function openDigMuseum() {
    playPop();
    const close = popup(...DIG_WORDS.museum,
      bossRow(images, { beaten: (id) => bossBeaten(child, id), best: (id) => quizBest(child, id), of: QUIZ_LENGTH, onQuiz: (era) => { close(); takeQuiz(era); } }),
      ...ERAS.filter((e, i) => eraOpen(e, i)).flatMap((e) => [el('h3', {}, `${DIG_WORDS.relics}: ${e.name}`), relicRow(images, relicsOf(e.id), (id) => hasRelic(child, id))]));
  }
  // A quiz counts as play: the time limit and quiet hours are checked, and its minutes are saved with the Time Machine's.
  function takeQuiz(era) {
    playPop();
    const back = () => again({ room: 'history', entry: ROOMS.history.entries.museum });
    guardPlay(child, async () => {
      if (!canvas.isConnected) { back(); return; }
      const clock = {};
      startDigClock(clock, child, era.id, () => {});
      const right = await askQuiz(images, { era, questions: quizQuestions(era.id), best: quizBest(child, era.id), stars: DIG_STARS.quiz, coins: QUIZ_COINS, onAnswer: (good) => (good ? playTwinkle() : playClack()) });
      stopDigClock(clock);
      if (right === null) { if (canvas.isConnected) openDigMuseum(); return; }
      const stars = await keepQuiz(child, era.id, right, QUIZ_LENGTH);
      if (!canvas.isConnected) return;
      if (right === QUIZ_LENGTH) playTada();
      if (stars) { refreshStars(); showPurse(); restartHere(); } // the box in the room turns gold
      await showQuizEnd(images, { era, right, of: QUIZ_LENGTH, stars, coins: QUIZ_COINS });
      if (canvas.isConnected) await awardBadges();
      if (canvas.isConnected) openDigMuseum();
    }, { onBack: back });
  }

  // An era can be visited once it is in the app and the boss of the one before it has been beaten.
  // The Tester can always go, even to one still being tried out (Scott, 28 Dec 2026).
  // Eras still to be built are stepped over, and an era already visited never locks again.
  const eraOpen = (e, i) => {
    if (isTester(child.id)) return Boolean(e.open || e.trial);
    const before = ERAS.slice(0, i).filter((b) => b.open).pop();
    return Boolean(e.open) && (!before || bossBeaten(child, before.id) || deepestOf(child, e.id) > 0 || bossBeaten(child, e.id));
  };
  // The time machine: every era, nearest first. Going to one starts a run, from floor 1 or the checkpoint.
  function openTimeMachine() {
    playTwinkle();
    let close = () => {};
    const go = (era, floor = 1) => {
      close();
      // The time limit and quiet hours, as for any game.
      const at = room.entries.era;
      guardPlay(child, () => {
        if (!canvas.isConnected) { again({ room: 'history', entry: at }); return; }
        playRumble();
        busyWith = 0;
        enter(startRun(child, era.id, floor), room.id);
      }, { onBack: () => again({ room: 'history', entry: at }) });
    };
    const list = el('ol', { class: 'era-list' }, ...ERAS.map((e, i) => el('li', { class: `era${eraOpen(e, i) ? '' : ' is-locked'}${eraOpen(e, i) && isTester(child.id) ? ' has-boss' : ''}` },
      el('span', { class: 'era-words' }, el('b', {}, e.name), el('small', {}, deepestOf(child, e.id) ? `Deepest: floor ${deepestOf(child, e.id)}` : e.ago)),
      eraOpen(e, i) ? el('span', { class: 'era-go' },
        checkpointOf(child, e.id) > 1 ? el('button', { class: 'btn btn-small btn-ghost', 'aria-label': `${e.name}, from floor 1`, onclick: () => go(e) }, 'Floor 1') : null,
        el('button', { class: 'btn btn-small', 'aria-label': `${e.name}, from floor ${checkpointOf(child, e.id)}`, onclick: () => go(e, checkpointOf(child, e.id)) }, checkpointOf(child, e.id) === BOSS_EVERY ? 'Boss' : checkpointOf(child, e.id) > 1 ? `Floor ${CHECKPOINT}` : DIG_WORDS.go),
        // Straight to the boss, for testing: the Tester only (Scott, 28 Dec 2026).
        isTester(child.id) && checkpointOf(child, e.id) !== BOSS_EVERY ? el('button', { class: 'btn btn-small', 'aria-label': `${e.name}, the boss`, onclick: () => go(e, BOSS_EVERY) }, 'Boss') : null)
        // Not built yet, or which era's boss to beat first (Scott, 29 Dec 2026).
        : el('span', { class: 'era-state' }, e.open ? DIG_WORDS.beatFirst(ERAS.slice(0, i).filter((b) => b.open).pop().name) : DIG_WORDS.soon))));
    close = popup(...DIG_WORDS.machine, list);
    const done = list.closest('.dialog').querySelector('.row .btn');
    done.textContent = 'Close';
    done.classList.add('btn-ghost');
  }

  // Swap rooms behind a quick fade. from: the room we came out of.
  function enter(id, from) {
    const found = roomOf(id);
    const next = found && forChild(found);
    if (!next || !mayGo(next)) return;
    // The dig's pictures are fetched the first time a child goes down.
    if (next.dig && !images.digDrawn) {
      busy = true;
      loadDigImages().then((dig) => {
        busy = false;
        if (!canvas.isConnected) return;
        images = { ...images, ...dig };
        enter(id, from);
      }).catch(() => {
        busy = false;
        if (canvas.isConnected) popup('Not just now', 'Could not open the way down. Check the internet connection and try again.');
      });
      return;
    }
    if (next.trip && !images[next.trip.place]) { // and those of the place, the first time there
      busy = true;
      loadTripImages(next.trip.place).then((more) => {
        busy = false;
        if (!canvas.isConnected) return;
        images = { ...images, ...more };
        enter(id, from);
      }).catch(() => {
        busy = false;
        if (canvas.isConnected) popup('Not just now', TRIPS[next.trip.place].words.noWay);
      });
      return;
    }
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
    setNear(null);
    showDig();
    current = createWorld(canvas, images, dress(room), {
      play: room.trip ? trekPlay() : digPlay(), // the action in the Time Machine's rooms, or on a trip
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
      onTap: () => {
        guiding = false; // the child is choosing their own way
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
  // forMap: for the school map, leaving out today's hidden things.
  function dress(r0, { forMap = false } = {}) {
    let r = r0;
    // The dorm: the child's decorations and pets.
    if (r.decor) r = furnish(r, dormOf(child));
    // Today's secret cheese string, if it is hidden in this room and not found yet.
    if (!forMap && outNow() === 'cheese') {
      const c = cheeseToday();
      if (c.room === r.id) {
        // The picture is 22 pixels tall (two tiles), so it is placed one tile up to sit on its tile.
        r = { ...r, props: [...r.props, { name: 'cheese_string', x: c.place.x, y: c.place.y - 1, ox: -8, oy: 0 }],
          spots: [...(r.spots || []), { id: 'cheese', x: c.place.x, y: c.place.y, w: 1, h: 1, label: 'Pick up the cheese string', cheese: true }] };
      }
    }
    // Today's golden hourglass, tucked behind something, until it is found.
    if (!forMap && outNow() === 'key' && hourglassOut(child)) {
      const f = featherFor(child);
      if (f.room === r.id) {
        r = { ...r, props: [...r.props, { name: 'gold_hourglass', x: f.x, y: f.y, ox: f.ox, oy: f.oy }],
          spots: [...(r.spots || []), { id: 'feather', x: f.x, y: f.y, w: 1, h: 1, label: 'Pick up the golden hourglass', feather: true }] };
      }
    }
    // And the golden compass, for those who have the Geography room.
    if (!forMap && outNow() === 'key' && compassOut(child)) {
      const c = compassFor(child);
      if (c.room === r.id) {
        r = { ...r, props: [...r.props, { name: 'gold_compass', x: c.x, y: c.y, ox: c.ox, oy: c.oy }],
          spots: [...(r.spots || []), { id: 'compass', x: c.x, y: c.y, w: 1, h: 1, label: 'Pick up the golden compass', compass: true }] };
      }
    }
    // A lost treasure, if one is waiting in this room.
    const hiding = !forMap && treasureHere(r.id);
    if (hiding) {
      r = { ...r, props: [...r.props, { name: 'treasure_glow', x: hiding.x, y: hiding.y, ox: -8, oy: -14 }],
        spots: [...(r.spots || []), { id: 'treasure', x: hiding.x, y: hiding.y, w: 1, h: 1, label: 'See what is sparkling', treasure: true }] };
    }
    // The bosses beaten so far, on show in the Old History Room's museum.
    if (r.id === 'geography') r = { ...r, pins };
    if (r.id === 'history') r = { ...r, props: [...r.props, ...museumFigures((id) => bossBeaten(child, id), (id) => quizBest(child, id) === QUIZ_LENGTH, { x: 1, y: 1 })] };
    // The house points jar, as full as it is today (r.jarAt: where it stands).
    if (r.jarAt && house) {
      const { x, y, ox = 0 } = r.jarAt;
      const level = house.jar.full ? JAR_LEVELS : Math.min(JAR_LEVELS - 1, Math.ceil(house.jar.share * JAR_LEVELS));
      r = { ...r, props: [...r.props, { name: `house_jar_${level}`, x, y, ox, oy: -4, block: [3, 1] }],
        spots: [...(r.spots || []), { id: 'jar', x, y, w: 3, h: 3, label: 'Look at the house points', tag: 'House points', colour: 'trophy', jar: true }] };
    }
    if (r.party && house && house.jar.party) {
      r = { ...r, props: [...r.props, ...r.party.props], spots: [...(r.spots || []), ...r.party.spots] };
    }
    if (r.id === 'trophy') {
      r = { ...r, props: [...r.props, ...(earned ? trophyProps(earned) : []), ...museumProps(museum)] };
      // Today's gold coin, when it is its turn.
      if (!forMap && outNow() === 'coin') {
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
    if (outNow() === 'lost') {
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
      return newsBox('You found something!', `Someone has lost their ${item.name}. Take it to the reception desk at the front of the hall.`, nextFind());
    }
    if (spot.daily === 'desk') {
      if (!daily || daily.offline) return popup('Hand it in later', 'The desk cannot take it right now. Check the internet connection and try again.');
      busy = true;
      handInLost(child.id, daily).then((stars) => {
        busy = false;
        playTwinkle();
        restartHere();
        newsBox('Thank you!', `The ${item.name} is back where it belongs. You earned ${stars} stars for being so helpful.`);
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
          const prize = [m.stars ? `${m.stars} stars` : '', m.item ? `the ${decorItem(m.item).name.toLowerCase()} for your dorm` : ''].filter(Boolean);
          note += ` Day ${m.day} streak prize: ${prize.join(' and ')}!`;
        }
        if (won.some((m) => m.item)) {
          playTada();
          // Straight to its own place in the dorm. If that fails it is still owned: Put back in the shop.
          const dorm = won.filter((m) => m.item).reduce((d, m) => placeItem(d, m.item), dormOf(child));
          await saveDorm(child, dorm).catch(() => {});
          if (won.some((m) => m.item && decorItem(m.item).legendary)) await showLegendary(images);
        }
      }
    } catch {
      note = 'Could not collect your stars just now. Try again later.';
    }
    busy = false;
    try { localStorage.setItem(readKey(), '1'); } catch { /* not important */ }
    restartHere();
    const all = daily && daily.tasks.length && daily.tasks.every((t) => t.done);
    let close = () => {};
    // The cheese string waits for today's golden key, so it shows a padlock until then.
    const locked = (t) => t.kind === 'cheese' && !t.done && keysLeft(child) > 0;
    const rows = (daily ? daily.tasks : []).map((t) => el('li', { class: `notice-task${t.done ? ' is-done' : ''}${locked(t) ? ' is-locked' : ''}` },
      el('span', { class: 'notice-tick', 'aria-hidden': 'true' }, t.done ? '✓' : locked(t) ? icon('lock') : ''),
      el('span', { class: 'notice-text' }, t.text, locked(t) ? el('small', {}, LOCKED_WORDS) : null),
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

  // A simple popup with an OK button. Returns a function that closes it. A tap outside it closes it too, so it is
  // for things a child has opened. Use newsBox() for anything that appears by itself or tells them what they have won.
  function popup(...what) { return makePopup(false, ...what); }
  // News and rewards: only the button closes these, not a tap outside or the device's back button, as children
  // tap all over the screen and missed them (Scott, 1 Jan 2027).
  function newsBox(...what) { return makePopup(true, ...what); }
  function makePopup(mustPress, heading, text, ...extra) {
    let done = false;
    const close = () => { if (done) return; done = true; forget(); overlay.remove(); };
    const forget = openPopup(mustPress ? () => {} : close);
    const overlay = el('div', { class: 'overlay', role: 'dialog', 'aria-modal': 'true', onclick: (e) => { if (e.target === overlay && !mustPress) close(); } },
      el('div', { class: 'dialog' },
        el('h2', {}, heading),
        text ? el('p', {}, text) : null,
        ...extra,
        el('div', { class: 'row' }, el('button', { class: 'btn', onclick: close }, mustPress ? 'Continue' : 'OK'))));
    document.body.append(overlay);
    return close;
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
    ]).then(([map, state]) => {
      earned = map;
      museum = state;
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

  // The one thing hidden in the school just now: today's golden key first, then the rest one at a time.
  const outNow = () => huntNow(child, { daily, coin: coinHidden, treasures });
  // For the pop-up when something is found: says that the next thing has come out, but never where.
  function nextFind() {
    const out = outNow();
    if (!out || out === 'key') return null;
    if (out === 'treasure') hinted.add(`${child.id}|${treasures[0].treasure.id}`);
    return el('p', {}, out === 'treasure' ? 'Something is sparkling somewhere in the school!' : 'Something else is now hidden in the school. Keep your eyes open!');
  }

  // The tile of the treasure sparkling in this room, or null.
  // Today's cheese string: the same place for every child, unless the stairs are there now.
  function cheeseToday() {
    const c = cheeseFor(localDay());
    return { ...c, place: openPlace(child, c.room, c.place) };
  }
  function treasureHere(roomId) {
    if (outNow() !== 'treasure') return null;
    const at = treasurePlace(child.id, treasures[0].treasure);
    return at.room === roomId ? openPlace(child, roomId, at.place) : null;
  }

  // A short message on arriving in the school, once for each treasure. It never says where to look.
  function hintTreasure() {
    if (outNow() !== 'treasure') return;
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
      const close = newsBox(`You found a treasure: ${treasure.name}!`, treasure.fact,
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
      newsBox('You found the secret cheese string!', `Yum! You earned ${stars} star. A new one is hidden somewhere in the school every day.`, nextFind());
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
      newsBox('You found a gold coin!', `Shiny! You earned ${stars} star. A new coin is hidden here every day.`, nextFind());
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
    const out = outNow();
    // The secret cheese string glints now and then, in whichever room it is hiding.
    if (out === 'cheese' && Math.random() < 0.3) {
      const c = cheeseToday();
      if (c.room === room.id) current.glint(c.place.x * 16 + 8, c.place.y * 16 + 2);
    }
    // The golden hourglass catches the light only once in a while: it is meant to be hard to find.
    if (out === 'key' && compassOut(child) && Math.random() < 0.1) {
      const c = compassFor(child);
      if (c.room === room.id) current.glint(c.x * 16 + 8 + c.ox, c.y * 16 + 5 + c.oy);
    }
    if (out === 'key' && hourglassOut(child) && Math.random() < 0.1) {
      const f = featherFor(child);
      if (f.room === room.id) current.glint(f.x * 16 + 8 + f.ox, f.y * 16 + 5 + f.oy);
    }
    // A waiting treasure sparkles most of the time: it should be easy to see from across the room.
    const hiding = treasureHere(room.id);
    if (hiding && Math.random() < 0.7) current.sparkle({ x: hiding.x, y: hiding.y, w: 1, h: 1 });
    if (room.id !== 'trophy') return;
    // The hidden coin glints every few seconds, so a sharp eye can spot it.
    if (out === 'coin' && Math.random() < 0.3) { const at = coinFor(localDay()); current.glint(at.x * 16 + 10, at.y * 16 + 6); }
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

  // ---------- Dorm ----------
  // The dorm shop (js/screens/dorm-shop.js), full screen like the Wardrobe. tab: where it opens.
  function openDormShop(tab) {
    if (!current || busy) return;
    busy = true;
    const at2 = current.position();
    let snapshot = null;
    try { snapshot = canvas.toDataURL('image/jpeg', 0.7); } catch { snapshot = null; }
    current.stop();
    current = null;
    const here = { room: room.id, entry: { x: at2.x, y: at2.y, dir: at2.dir } };
    // The star button opens it from any room.
    const dorm = room.decor ? room : forChild(ROOMS.bathroom);
    showDormShop(child, { room: dorm, images, tab, backdrop: snapshot, onDone: () => again(here) });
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
      guinea: `${pet.name} squeaks and trots over to see you. Wheek, wheek!`,
    };
    const line = el('p', { class: 'dorm-note' }, LINES[pet.species] || `${pet.name} is happy to see you.`);
    const act = (what) => async () => {
      close();
      if (current) current.care(pet.id, what);
      try {
        if (await petCareStar(child.id, pet.id.replace('pet_', ''), localDay())) {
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

  try {
    let look;
    [images, daily, bloom, look, treasures, house, coinHidden] = await Promise.all([loadImages(), dailyState(child.id, new Date(), { plaza: child.plaza_games_on !== false }).catch(() => null), bloomCount(child),
      characterSheets(characterOf(child)).catch(() => null), treasuresWaiting(child.id).catch(() => []), loadHouse(), coinFound(child.id).then((found) => !found).catch(() => false)]);
    // The child's own character walks the school (the stand-in walker if their layers fail to load).
    if (look) images = { ...images, idle: look.idle, run: look.run };
    // The child's theme colour on the small details (Original leaves them as drawn).
    images = tintImages(images, accentOf(child));
    if (room.dig) images = { ...images, ...await loadDigImages() };
    if (room.trip) images = { ...images, ...await loadTripImages(room.trip.place) };
    if (!canvas.isConnected) return;
    start((at && (allowed || !wanted) && at.entry) || room.start);
    loadArtwork(child.id); // the child's pictures appear in the frames as they arrive
    hintTreasure();
    partyStarts();
    jarNews();
    playStatus(child).then((status) => { if (canvas.isConnected) warnIfLow(child, status); }).catch(() => { /* no message this time */ });
    nextLesson(child).then((n) => { if (canvas.isConnected) { next = n; showGuide(); } }).catch(() => { /* no pointer this time */ });
    // New decorations since last time: say so once.
    const seen = lastSeenBloom(child.id);
    if (seen !== null && room.bloom && room.bloom.some((b) => b.at > seen && b.at <= bloom)) newsBox('The school is blooming!', 'You have mastered more units, so new plants, flowers and banners have appeared in the hall.');
    setSeenBloom(child.id, bloom);
    childNews(child, { here: () => canvas.isConnected, quiet: () => Boolean(current) && !busy && !room.dig });
    if ((digOpen || geoOpen) && digOf(child).owed) settleRelics(child).then(() => { if (canvas.isConnected) refreshStars(); }); // stars not paid last time
    if (window.__worldTest) window.__room = () => ({ id: room.id, ids: (room.spots || []).map((s) => s.id), doors: (room.spots || []).filter((s) => s.go).map((s) => s.id), chest: room.chest && { state: room.chest.state, right: room.chest.ask.answers[0], fresh: room.chest.fresh }, feather: featherFor(child) });
    if (window.__worldTest) window.__enter = (id) => enter(id, room.id);
    if (window.__worldTest) { window.__dormShop = openDormShop; window.__petCare = openPetCare; }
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
