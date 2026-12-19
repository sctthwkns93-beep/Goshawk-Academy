-- Maths progression clean start (Scott, 19 Dec 2026). One-off data clean, no schema change.
-- Deletes the Maths certificates and Maths trophy cups saved under the old topic mastery rule.
-- Keeps everything else: lesson passes, badges, stars, owned items, English and Science.
-- Safe to run twice. Any Maths certificate or cup already earned from lessons is simply saved
-- again the next time the work board or trophy room is opened (it is worked out from lessons).
delete from public.badges_earned
where badge_id like 'cert.maths.%'
   or badge_id like 'cup.maths.%';
