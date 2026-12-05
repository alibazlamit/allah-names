# Final report: Husna goal run (2026-12-05)

This replaces the earlier chat report. It reflects Ali's decision to hide the
old content until he signs it.

## Status against DONE MEANS

| Requirement | Status |
|-------------|--------|
| Six branches, each with passing tests and a working web export | Met. Re-run on all six on 2026-12-05, table below. |
| Source check passes on every branch | Met. |
| Final report | This file. |
| `docs/VERIFY.md` ready | Met. 1450 strings are waiting for Ali. 99 name records are rejected and cannot be signed. |
| Release hides everything with an empty `verified_by` | Met on all six branches. Each release export was built with a cleared cache and shows only the review screen. |

## Branch verification

| Branch | Commit | App tests | Source check | Web export | API tests |
|--------|--------|-----------|--------------|------------|-----------|
| feature/p1-source-ledger | 43ac17f | 17 pass | OK | OK | n/a |
| feature/p2-adhkar | e6e9a31 | 25 pass | OK | OK | n/a |
| feature/p3-review | 19e9f48 | 37 pass | OK | OK | n/a |
| feature/p4-ayah | b5a20db | 42 pass | OK | OK | n/a |
| feature/p5-social | 7efcd6e | 47 pass | OK | OK | 4 pass |
| feature/p6-redesign | tip of the branch | 53 pass | OK | OK | 4 pass |

Nothing was pushed, built with EAS or deployed. `husna-api/data/husna.db` was
not touched. Visual checks were done on the web export in a desktop browser
only. Nothing ran on a phone.

## What was built

1. **Source ledger.** Every data file is registered. `npm run check:sources`
   fails on any displayed religious string without a source record. The
   unsourced prose on the name detail screen was removed.
2. **Adhkar.** 41 adhkar copied from Hisn al-Muslim in four moments, with a
   tick or a counter where the source gives a count.
3. **Review.** Spaced review, 99-tile progress map, daily reminder at 9:00.
4. **Ayah.** 52 of 99 Names have an ayah with 8 published translations, plus
   an ayah quiz.
5. **Social.** Family groups (API and card), share text, 30-day plan. The
   widget is a design only.
6. **Redesign.** Five tabs: Today, Adhkar, Names, Practice, Community. Web is
   a phone-width column.
7. **Strict gate for old content (after Ali's decision).** The 99 names, the
   meanings in 9 languages and the dedication dua each have a source record
   in `data/legacyRecords.json` (999 records) and are hidden in release until
   signed.

## What a release build shows today

Only the screen "This content is being reviewed. Please check back soon."
The same is true of a development build. Ali ruled that no Daif hadith may
be used, and the only source on record for the 99-name list is Tirmidhi
3507, graded Daif. The name records are therefore marked `rejected` and are
never shown. Every screen depends on the names, so **the app cannot be
opened or released until an accepted source is recorded for the name list.**

## Open points that need Ali

- **Sign-off.** Check `docs/VERIFY.md`, then run
  `node scripts/sign-off.js <group> "Name"` in `husna-mobile`.
- **The 99-name list needs an accepted source.** The check no longer allows
  the Daif hadith. Two ways forward: Ali names a sahih or hasan source or a
  published scholarly list to fetch and copy from, or the app is reduced to
  the Names that have a fetched ayah (52 today).
- **The meanings were not re-fetched.** Their source is taken from the in-app
  credit to Allahin99ismi.com and was not compared with the site.
- **The dedication dua has no source on record.**
- **Licences are unconfirmed** for the Hisn al-Muslim text and the Tanzil
  translations.
- **Branches p1 to p5 hide the whole app until every old record is signed.**
  p6 is finer: once the names have an accepted source it needs only `names`
  and `gloss-en` to open, and gates each
  language and the dua separately. Tags `backup/*` mark the tips before the
  backport and can be deleted once you are happy.
- **Family groups stay hidden** until the API changes are deployed.
- **Device testing.** Reminders need a native rebuild.

## How the check covers the old files

The ledger marks the old files as `gated`. The check rebuilds the records
from those files and fails if they differ from `data/legacyRecords.json`, so
every string in them has its own record. The app reads them only through
`utils/legacyGate.js` and `utils/glosses.js`.

## Skipped, and why

- 47 Names have no ayah: the strict matcher found none, so they are empty.
- Adhkar translations other than English: the source offers none.
- Adhkar audio, Quran mention counts, surah names: no fetched source.
- Image share cards, Hijri-based Ramadan start, notification deep link, web
  notifications, reminder hour choice: left out to keep the scope small.
- Widget build: needs leaving Expo Go, so design only.
- UI labels in 9 languages were written by the assistant and need a
  native-speaker check. They are not religious text.

## Decisions

All 56 are in `docs/decisions.md`. Decisions 3 and 44 (legacy exception) are
withdrawn by decision 47.
