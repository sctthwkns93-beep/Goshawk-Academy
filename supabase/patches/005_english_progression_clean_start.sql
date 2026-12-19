-- English progression clean start (Scott, 19 Dec 2026). One-off data clean, no schema change.
-- Deletes the English certificates and English trophy cups saved under the old rules (topic
-- mastery, 50 words learnt, reading scores). Keeps everything else: lesson passes, badges, stars,
-- owned items, learnt words, tricky words, Maths and Science.
-- Safe to run twice. Any English certificate or cup already earned from lessons is simply saved
-- again the next time the work board or trophy room is opened (it is worked out from lessons).
delete from public.badges_earned
where badge_id like 'cert.english.%'
   or badge_id like 'cup.english.%';
