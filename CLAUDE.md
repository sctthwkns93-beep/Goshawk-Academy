# Goshawk Academy

Home learning app for children aged 7 to 11 (UK National Curriculum KS2: Maths, English, Science). Built for one family, designed to be extendable.

## Rules

- Never use em dashes anywhere: code comments, UI text, question content, docs.
- UK spelling, UK currency (£, p), metric units.
- Owner is not a developer: explain changes plainly, flag decisions, build in phases and stop at the end of each phase.

## Stack

- Plain HTML, CSS and JavaScript (ES modules), no build step. Hosted on GitHub Pages.
- Supabase for auth (email and password) and data. Schema in `supabase/schema.sql`.
- PWA, tablet first (iPads), also iPhone and laptop.
- Before every push run `node tools/version.mjs`, so open and installed copies offer the update.
- Font: Lexend. One fixed look, Ocean Reef (the six old themes were retired 18 Dec 2026). A child's own colour only tints a few items in the school world (chosen in the Wardrobe).

## Structure principles

- Shared question engine, rewards and progress; subject content in separate modules.
- Every question and instruction has a stable ID so it can map to a pre-generated audio file later (voice module is swappable).
- Character: LimeZu pixel layers (body, eyes, outfit, hair, extra) in `img/world/character/`, saved as `avatar.character`; chosen in the Wardrobe at the bathroom mirror. The goshawk appears only on the crest, launch screen and app icons.
