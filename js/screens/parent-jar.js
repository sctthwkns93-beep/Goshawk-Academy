// Parent area: the house points jar. How full it is, who has added what, its size, the treat being
// saved for, and starting again. Points come from learning only (js/data/house-jar.js).
import { el, message, confirmBox, busy } from '../ui.js';
import { HOUSE } from '../balance.js';
import { jarState, changeJar, emptyJar, usualSize, jarChildren } from '../data/house-jar.js';

const SIZES = [[0.5, 'About 4 days'], [1, 'About a week'], [2, 'About 2 weeks'], [4, 'About a month']];

export function jarCard(family) {
  const children = jarChildren(family);
  const inside = el('div', {}, el('p', { class: 'muted' }, 'Loading'));
  const card = el('section', { class: 'card' }, el('h2', {}, 'House points jar'), inside);

  async function draw(note = null) {
    let jar;
    try { jar = await jarState(children); } catch {
      inside.replaceChildren(message('Could not load the jar. Check the internet connection.'));
      return;
    }
    if (!jar) {
      inside.replaceChildren(el('p', { class: 'muted' }, 'The jar needs one small database step first: patch 009.'));
      return;
    }
    const notes = el('div', {}, note);
    const usual = usualSize(children);
    const save = async (changes, said) => {
      try { await changeJar(changes); await draw(message(said, 'ok')); } catch { notes.replaceChildren(message('Could not save. Check the internet connection.')); }
    };
    const reward = el('input', { id: 'jar-reward', maxlength: 60, value: jar.reward, autocomplete: 'off', placeholder: 'For example: film night' });
    inside.replaceChildren(
      el('p', {}, `Everyone fills one jar by learning. When it is full, the hall has a party for ${HOUSE.partyDays} days and every child gets ${HOUSE.fullStars} stars. You can add a treat of your own.`),
      el('div', { class: 'ov-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(jar.share * 100)) },
        el('div', { class: 'ov-bar-fill', style: `width:${Math.round(jar.share * 100)}%` })),
      el('p', {}, el('strong', {}, `${jar.total} of ${jar.size} points`), jar.filled ? el('span', { class: 'muted' }, ` (${jar.filled} filled before)`) : null),
      el('ul', { class: 'report-list' }, ...children.map((c) => el('li', { class: 'report-topic' },
        el('span', { class: 'report-topic-name' }, c.nickname), el('span', { class: 'muted' }, `${jar.byChild[c.id]} points, ${jar.today[c.id]} today`))),
      children.length > 1 ? el('li', { class: 'report-topic' }, el('span', { class: 'report-topic-name' }, 'Team bonus days'), el('span', { class: 'muted' }, `${jar.teamDays}`)) : null),
      jar.last ? el('p', { class: 'jar-last' }, `Last jar filled on ${new Date(jar.last.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.`, jar.last.reward ? ` Your treat to give: ${jar.last.reward}.` : '') : '', // '' not null: replaceChildren would print "null"
      el('form', { class: 'form jar-form', onsubmit: (e) => {
        e.preventDefault();
        const button = e.currentTarget.querySelector('button');
        const words = reward.value.trim();
        busy(button, () => save({ reward: words }, words ? 'Treat saved. The children can see it on the jar.' : 'Treat removed.'));
      } },
      el('label', { for: 'jar-reward' }, 'Your treat when it is full (optional)'), reward,
      el('button', { class: 'btn btn-small', type: 'submit' }, 'Save treat')),
      el('p', { class: 'jar-label' }, 'How long a jar takes'),
      el('div', { class: 'choice-row jar-sizes', role: 'radiogroup', 'aria-label': 'Jar size' }, ...SIZES.map(([times, words]) => {
        const size = Math.round(usual * times);
        const on = size === jar.size;
        return el('button', { type: 'button', role: 'radio', 'aria-checked': String(on), class: on ? 'choice choice-on' : 'choice', onclick: () => { if (!on) save({ size }, 'Jar size changed.'); } }, `${words} (${size})`);
      })),
      el('p', { class: 'hint' }, `Lessons add ${HOUSE.lesson}, other learning ${HOUSE.practice}, daily learning tasks ${HOUSE.task}. Each child can add up to ${HOUSE.dayCap} a day${children.length > 1 ? `, with ${HOUSE.team} extra on days when everyone adds some` : ''}. Games add nothing.`),
      notes,
      el('button', { class: 'btn btn-ghost btn-wide jar-empty', onclick: async () => {
        const sure = await confirmBox({ title: 'Empty the jar?', text: 'The jar starts again from 0 points for everyone. Stars and progress are not touched.', confirmLabel: 'Empty it', danger: true });
        if (!sure) return;
        try { await emptyJar(); await draw(message('The jar is empty and ready to fill.', 'ok')); } catch { notes.replaceChildren(message('Could not save. Check the internet connection.')); }
      } }, 'Empty the jar and start again'));
  }
  draw();
  return card;
}
