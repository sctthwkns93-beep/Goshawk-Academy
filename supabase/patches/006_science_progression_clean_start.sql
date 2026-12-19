-- Science progression clean start (Scott, 19 Dec 2026). One-off data clean, no schema change.
-- Deletes the Science certificates and Science trophy cups saved under the old topic mastery rule.
-- Keeps everything else: lesson passes, badges, stars, owned items, Maths and English.
-- Safe to run twice. Any Science certificate or cup already earned from lessons is simply saved
-- again the next time the work board or trophy room is opened (it is worked out from lessons).
delete from public.badges_earned
where badge_id like 'cert.science.%'
   or badge_id like 'cup.science.%';
