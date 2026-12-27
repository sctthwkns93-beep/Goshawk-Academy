// The Time Dig's weapons (Scott, 27 Dec 2026). Every child starts with the feather duster. More will be
// sold in the shop for cave coins, each stronger than the last, so enemies are beaten in fewer swings.
// power: how many hits one swing counts for. size: how big it is in the child's hand, in game pixels.
// file: from tools/bake-weapon.py. The same picture goes on the combat button.
export const WEAPONS = [
  { id: 'duster', name: 'Feather duster', price: 0, power: 1, size: 25, file: 'img/world/dig/weapons/duster.png' },
];
export const weaponOf = (dig) => WEAPONS.find((w) => w.id === dig.weapon) || WEAPONS[0];
