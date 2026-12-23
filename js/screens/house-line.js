// The house points line on a learning activity's end screen: how many points it put in the family jar.
import { el } from '../ui.js';
import { getChildren } from '../data/family.js';
import { pointsJustAdded } from '../data/house-jar.js';
import { HOUSE } from '../balance.js';

// session: { subject, activity, questions, finished }. Null when there is nothing to say.
export async function houseLine(child, session) {
  const got = await pointsJustAdded(await getChildren(), child.id, session);
  if (!got) return null;
  const words = got.full ? 'The house points jar is FULL! Go and see the hall!'
    : got.added > 0 ? `+${got.added} house points! The jar has ${got.total} of ${got.size}.${got.capped ? ` That is all ${HOUSE.dayCap} for today.` : ''}`
      : `You have already added all ${HOUSE.dayCap} of today's house points. Well done!`;
  return el('p', { class: `end-house${got.full ? ' is-full' : ''}`, role: 'status' }, el('i', { class: 'end-jar', 'aria-hidden': 'true' }), el('span', {}, words));
}
