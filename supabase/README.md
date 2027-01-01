# Supabase setup

## First-time setup

1. Create a new Supabase project (region: West EU, London).
2. Authentication > Sign In / Providers: make sure **Email** is enabled.
3. SQL Editor > New query. Paste the whole of `schema.sql` and click **Run**. You should see "Success. No rows returned".
4. Project Settings > API: copy the **Project URL** and the **anon public** key into `js/config.js` in the app.

Never put the `service_role` key or the database password in the app or this repo.

## What the database holds

| Table | Purpose |
|---|---|
| families | One per parent login. Created automatically on sign-up. Holds app-wide settings such as sound. |
| subjects | English, Maths, Science. Add a row to add a subject. |
| child_profiles | Nickname, year group, theme, equipped avatar items, daily time limit, quiet hours. |
| topic_progress | Level, accuracy and speed per topic, used for adaptive difficulty and the parent report. |
| sessions | Session history: date, subject, activity, time spent, score. |
| daily_usage | Time used per day, for the daily limit. |
| activity_days | Days an activity was completed, for streaks. |
| star_transactions | Stars earned and spent. The balance is the total. |
| owned_items | Goshawk clothing and accessories each child has bought. |
| child_artwork | Pictures a child has chosen for the picture frames (shrunk, hidden photo details removed). |
| badges_earned | Milestone badges. |
| family_pins | The parent PIN, stored hashed. The app cannot read this table; it uses `set_pin`, `verify_pin` and `reset_pin`. |

Row-level security is on for every table, so a parent login can only see its own family.

## Moving to a different Supabase account later

1. Create the new project and run `schema.sql` in it.
2. In the old project, Database > Backups (or Table Editor > Export) to export each table as CSV.
3. Ask the parent to sign up again in the new project, then import the CSVs, replacing the old family and user ids with the new ones. (A helper script can be written for this when needed.)
4. Change the URL and anon key in `js/config.js` and push.
