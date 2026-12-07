// Goshawk clothing and accessories.
// To add an item: put its image in img/avatar/items/ (1024 x 1024, transparent, lined up with
// the base bird) and add a line below. Images are WebP, made from the 2048 x 2048 masters.
//
// id        unique, lowercase with underscores, starts with the slot (saved in the database)
// slot      one of the SLOTS keys below
// name      shown to the child
// price     stars needed in the shop (shop arrives in Phase 7)
// file      image in img/avatar/items/
// backFile  only for items that wrap behind the bird (capes, wings, backpacks): the part drawn behind
// free      true = every child has it without buying (used for test items)

export const SLOTS = [
  { key: 'head', name: 'Head' },
  { key: 'eyes', name: 'Eyes' },
  { key: 'neck', name: 'Neck' },
  { key: 'body', name: 'Body' },
  { key: 'back', name: 'Back' },
  { key: 'ankle', name: 'Ankle' },
];

// Drawing order, bottom to top. 'bird' is the base goshawk; 'back:front' is the front part of a back item.
export const LAYER_ORDER = ['back:behind', 'bird', 'ankle', 'body', 'neck', 'eyes', 'head', 'back:front'];

export const ITEMS = [
  { id: 'head_woolly_hat', slot: 'head', name: 'Woolly hat', price: 0, file: 'head_woolly_hat.webp', free: true },
  { id: 'neck_striped_scarf', slot: 'neck', name: 'Striped scarf', price: 0, file: 'neck_striped_scarf.webp', free: true },
];

export function findItem(id) {
  return ITEMS.find((item) => item.id === id) || null;
}
