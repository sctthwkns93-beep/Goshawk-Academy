// Things a lesson needs that depend on the kind of lesson (kept out of the shared lesson screen).
//   lessonRunOptions(topic)    extra settings for the question engine
//   lessonBlocked(topic)       a plain message if this lesson cannot be played on this device, else null
import { STARS } from '../../balance.js';
import { canSpeak } from '../../engine/voice.js';
import { spellingReview } from '../english/spelling-review.js';

export function lessonRunOptions(topic) {
  if (topic.kind === 'spelling') {
    // Words are read aloud, written from memory, and every word is listed at the end.
    return { speaker: true, review: true, reviewCard: spellingReview, details: { list: topic.listKey } };
  }
  if (topic.kind === 'reading') {
    // Reading keeps its two stars for each right answer, and the passage stays on screen.
    return { perRight: STARS.readingPerRight, details: { passage: topic.id } };
  }
  return {};
}

// The look of the screen while the lesson is played (null: leave it as it is). Reading keeps the
// open book look; the board and path come back as a blackboard afterwards.
export const lessonSurface = (topic) => (topic.kind === 'reading' ? 'book' : null);

export function lessonBlocked(topic) {
  if (topic.kind === 'spelling' && !canSpeak()) {
    return 'This device cannot read words aloud, so spelling lessons are not available here. Try another device.';
  }
  return null;
}
