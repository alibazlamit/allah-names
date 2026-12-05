# Project 1: Source ledger and audit

**Goal:** no religious string reaches a screen without a source record, and none
reaches a release build without a named verifier.

## How it works

- `husna-mobile/data/sources.json` defines each source (title, type, licence).
- `husna-mobile/data/ledger.json` lists every JSON file under `data/` with a kind:
  - `items`: every object holding `text` or `arabic` carries a `source` record
    (`source_id`, `reference`, `grading`, `copied_from`, `verified_by`).
  - `legacy`: shipped before the rule. Still shown. Listed for review.
  - `meta`: no religious text.
- `utils/contentGate.js` decides visibility. Unsourced never shows. Sourced but
  unverified shows only when `SHOW_UNVERIFIED` is on (dev by default).
- `EXPO_PUBLIC_SHOW_UNVERIFIED=0 npx expo start` previews what a release hides.
- `npm run check:sources` fails on: an unlisted data file, an item without a
  source, an unknown source, a hadith not graded sahih or hasan, or any code
  importing `data/unsourced`.
- `npm run verify:list` regenerates `docs/VERIFY.md`.
- Raw fetched copies live in `husna-mobile/sources/raw` so every string can be
  re-checked offline.

## Audit result

- The five prose fields per name (meaning, Quran list, why it matters, hadith,
  reflection) had no source in any of 9 languages. Moved to
  `data/unsourced/details` and removed from the detail screen.
- `quran_count` had no source. No longer displayed. Project 4 recomputes it
  from the Quran text.
- The 99-name list: 97 of 99 names match the fetched text of Tirmidhi 3507.
  That hadith's enumeration is graded Daif by three graders.
- The short meanings are credited in-app to Allahin99ismi.com. Not re-checked.

## Approaches considered

1. Source record on every string in every file. Rejected for legacy files: it
   would change the shape of files four screens already read.
2. One ledger entry per legacy file plus per-item records for all new content.
   **Chosen.** New content is fully gated; old content is listed honestly.
3. Hide everything unverified, including the 99 names and their meanings.
   Rejected: it would empty the released app. See docs/decisions.md.
