// What the Time Machine's shop sells for coins (stock and prices approved by Scott, 28 Dec 2026).

// Weapons. Every child starts with the feather duster. Each is stronger than the last, so things break
// and enemies are beaten in fewer swings. Bosses take one hit a swing whatever is used (Scott).
// power: how many hits one swing counts for. size: how big it is in the child's hand, in game pixels.
// file: from tools/bake-weapon.py. The same picture goes on the combat button and in the shop.
export const WEAPONS = [
  { id: 'duster', name: 'Feather duster', price: 0, power: 1, size: 25, file: 'img/world/dig/weapons/duster.png', does: 'Each swing counts as 1 hit.' },
  { id: 'beater', name: 'Carpet beater', price: 300, power: 2, size: 25, file: 'img/world/dig/weapons/beater.png', does: 'Each swing counts as 2 hits.' },
  { id: 'golden_duster', name: 'Golden duster', price: 1000, power: 3, size: 26, file: 'img/world/dig/weapons/golden_duster.png', does: 'Each swing counts as 3 hits.' },
];

// Other gear. Neither works against a boss.
// file: from tools/bake-weapon.py with the word whole. For something new that is not ready, use
// file: null and soon: true: only the Tester can buy it, and the children see "Coming soon".
export const GEAR = [
  { id: 'lid', name: 'Dustbin lid', price: 500, file: 'img/world/dig/weapons/lid.png', does: 'Blocks the first hit on every dig. Yours to keep.' },
  { id: 'bun', name: 'Currant bun', price: 150, file: 'img/world/dig/weapons/bun.png', usedUp: true, ready: 'Ready for your next dig', does: 'Start your next dig with 6 lives.' },
];
export const BUN_LIVES = 1;

export const ownsWeapon = (dig, id) => id === 'duster' || Boolean((dig.owned || {})[id]);
export const weaponOf = (dig) => WEAPONS.find((w) => w.id === dig.weapon && ownsWeapon(dig, w.id)) || WEAPONS[0];
export const hasLid = (dig) => Boolean((dig.owned || {}).lid);
export const hasBun = (dig) => Boolean(dig.bun);
