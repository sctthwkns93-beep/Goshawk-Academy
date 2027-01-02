// Parent area: the house points jar. How full it is, who has added what, its size, the treat being
// saved for, resetting a full jar, and starting again. Points come from learning only (js/data/house-jar.js).
import { el, message, confirmBox, busy } from '../ui.js';
import { HOUSE } from '../balance.js';
import { settleJar, changeJar, emptyJar, resetJar, usualSize, jarChildren } from '../data/house-jar.js';

const SIZES = [[0.5, 'About 4 days'], [1, 'About a week'], [2, 'About 2 weeks'], [4, 'About a month']];

export function jarCard(family) {
  const children = jarChildren(family);
  const inside = el('div', {}, el('p', { class: 'muted' }, 'Loading'));
  const card = el('section', { class: 'card' }, el('h2', {}, 'House points jar'), inside);

  async function draw(note = null) {
    let jar;
    try { jar = await settleJar(children); } catch {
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
    // A full jar: the prize now owed, then the next one, which must be written before the reset.
    const next = el('input', { id: 'jar-next', maxlength: 60, autocomplete: 'off', required: true, placeholder: 'For example: film night' });
    const resetForm = jar.held ? el('form', { class: 'form jar-form', onsubmit: (e) => {
      e.preventDefault();
      const button = e.currentTarget.querySelector('button');
      const words = next.value.trim();
      if (!words) { notes.replaceChildren(message('Write the next prize first.')); return; }
      busy(button, async () => {
        const sure = await confirmBox({ title: 'Reset the jar?', text: `${jar.last.reward ? `Have you organised the prize "${jar.last.reward}"? ` : ''}The jar goes back to 0 points and the new prize is "${words}". This cannot be undone.`, confirmLabel: 'Reset the jar', danger: true });
        if (!sure) return;
        try { await resetJar(children, jar.last, words); await draw(message('The jar is back to 0 with the new prize.', 'ok')); } catch { notes.replaceChildren(message('Could not save. Check the internet connection.')); }
      });
    } },
    el('p', {}, el('strong', {}, 'The jar is full. '), jar.last.reward ? `Prize to organise: ${jar.last.reward}.` : 'No prize was written for this one.'),
    el('label', { for: 'jar-next' }, 'Prize for the next jar (needed to reset)'), next,
    el('button', { class: 'btn btn-small', type: 'submit' }, 'Reset the jar to 0')) : null;
    inside.replaceChildren(
      el('p', {}, `Everyone fills one jar by learning. When it is full, the hall has a party for ${HOUSE.partyDays} days, every child gets ${HOUSE.fullStars} stars, and it stays full until you reset it here.`),
      el('div', { class: 'ov-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(Math.round(jar.share * 100)) },
        el('div', { class: 'ov-bar-fill', style: `width:${Math.round(jar.share * 100)}%` })),
      el('p', {}, el('strong', {}, `${jar.total} of ${jar.size} points`), jar.filled ? el('span', { class: 'muted' }, ` (${jar.filled} filled before)`) : null),
      jar.held ? '' : el('ul', { class: 'report-list' }, ...children.map((c) => el('li', { class: 'report-topic' },
        el('span', { class: 'report-topic-name' }, c.nickname), el('span', { class: 'muted' }, `${jar.byChild[c.id]} points, ${jar.today[c.id]} today`))),
      children.length > 1 ? el('li', { class: 'report-topic' }, el('span', { class: 'report-topic-name' }, 'Team bonus days'), el('span', { class: 'muted' }, `${jar.teamDays}`)) : null),
      jar.last && !jar.held ? el('p', { class: 'jar-last' }, `Last jar filled on ${new Date(jar.last.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.`, jar.last.reward ? ` Prize to give: ${jar.last.reward}.` : '') : '', // '' not null: replaceChildren would print "null"
      resetForm || el('form', { class: 'form jar-form', onsubmit: (e) => {
        e.preventDefault();
        const button = e.currentTarget.querySelector('button');
        const words = reward.value.trim();
        busy(button, () => save({ reward: words }, words ? 'Prize saved. The children can see it on the jar.' : 'Prize removed.'));
      } },
      el('label', { for: 'jar-reward' }, 'Your prize when it is full (optional)'), reward,
      el('button', { class: 'btn btn-small', type: 'submit' }, 'Save prize')),
      el('p', { class: 'jar-label' }, 'How long a jar takes'),
      el('div', { class: 'choice-row jar-sizes', role: 'radiogroup', 'aria-label': 'Jar size' }, ...SIZES.map(([times, words]) => {
        const size = Math.round(usual * times);
        const on = size === jar.size;
        return el('button', { type: 'button', role: 'radio', 'aria-checked': String(on), class: on ? 'choice choice-on' : 'choice', onclick: () => { if (!on) save({ size }, 'Jar size changed.'); } }, `${words} (${size})`);
      })),
      el('p', { class: 'hint' }, `Lessons add ${HOUSE.lesson}, other learning ${HOUSE.practice}, daily learning tasks ${HOUSE.task}. Each child can add up to ${HOUSE.dayCap} a day${children.length > 1 ? `, with ${HOUSE.team} extra on days when everyone adds some` : ''}. Games add nothing.`),
      notes,
      jar.held ? '' : el('button', { class: 'btn btn-ghost btn-wide jar-empty', onclick: async () => {
        const sure = await confirmBox({ title: 'Empty the jar?', text: 'The jar starts again from 0 points for everyone. Stars and progress are not touched.', confirmLabel: 'Empty it', danger: true });
        if (!sure) return;
        try { await emptyJar(); await draw(message('The jar is empty and ready to fill.', 'ok')); } catch { notes.replaceChildren(message('Could not save. Check the internet connection.')); }
      } }, 'Empty the jar and start again'));
  }
  draw();
  return card;
}
