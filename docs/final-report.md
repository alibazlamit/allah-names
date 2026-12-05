# Final report: Husna goal run (2026-12-05)

## Where things stand

- The app works again in every build. The 99 names, their meanings and the
  dedication dua are visible, as before this run (Ali's decision 57).
- All new hadith-based adhkar and Quran text is hidden in release builds
  until Ali signs it. A development build shows it for review.
- Every adhkar and Quran string is checked, character for character, against
  the downloaded source file (`npm run check:exact`).
- Nothing was pushed, built with EAS or deployed. `husna-api/data/husna.db`
  was not touched.

## Branch verification (re-run on 2026-12-05)

| Branch | Commit | App tests | Source check | Exact check | Release web export | API tests |
|--------|--------|-----------|--------------|-------------|--------------------|-----------|
| feature/p1-source-ledger | b47998e | 23 pass | OK | OK (nothing to compare yet) | OK | n/a |
| feature/p2-adhkar | ae95721 | 31 pass | OK | OK, 164 values | OK | n/a |
| feature/p3-review | 4586b70 | 43 pass | OK | OK, 164 values | OK | n/a |
| feature/p4-ayah | e30ce3a | 48 pass | OK | OK, 632 values | OK | n/a |
| feature/p5-social | e6247c8 | 53 pass | OK | OK, 632 values | OK | 4 pass |
| feature/p6-redesign | tip of the branch | 59 pass | OK | OK, 632 values | OK | 4 pass |

Visual checks were done on the web export in a desktop browser only. Nothing
ran on a phone. Tags `backup/*` mark the branch tips from before the gate
changes and can be deleted.

## What was built

1. **Source ledger.** Every data file is registered. `npm run check:sources`
   fails on any adhkar or Quran string without a source record, and on any
   hadith that is not sahih or hasan. The unsourced prose on the name detail
   screen was removed.
2. **Adhkar.** 41 adhkar copied from Hisn al-Muslim in four moments, with a
   tick or a counter where the source gives a count.
3. **Review.** Spaced review, 99-tile progress map, daily reminder at 9:00.
4. **Ayah.** 52 of 99 Names have an ayah with 8 published translations, plus
   an ayah quiz.
5. **Social.** Family groups (API and card), share text, 30-day plan. The
   widget is a design only.
6. **Redesign.** Five tabs: Today, Adhkar, Names, Practice, Community. Web is
   a phone-width column.
7. **Exact-match check.** `npm run check:exact` compares 632 stored values
   with 19 downloaded source files, and each file with a recorded SHA-256
   hash. It runs in `precommit` and `build:web`.

## What Ali needs to do

1. **Verify the adhkar and ayat.** `docs/VERIFY.md` lists 550 strings with the
   link each was copied from. The exact-match check already proves the app
   text equals the downloaded file. What a person must still judge:
   - that hisnmuslim.com and tanzil.net are the sources you want to rely on;
   - the morning or evening placement of each dhikr (set by a script);
   - the "Names in this dhikr" links (found by a script);
   - that each ayah picked for a Name really is about that Name.
2. **Sign** in `husna-mobile` when satisfied:
   `node scripts/sign-off.js adhkar "Ali"` and
   `node scripts/sign-off.js ayat "Ali"`.
   Until then a release build has no Adhkar tab and no ayah sections, and
   still looks complete.
3. **Test on a phone** (`npm run preview:unverified` shows everything,
   `npm run preview:release` shows what users get). Reminders need a native
   rebuild.
4. **Deploy the API changes** when ready. Family groups stay hidden until then.

## On record, not gated

- The name list follows Jami` at-Tirmidhi 3507, which the fetched edition
  grades Daif. Al-Ahad is not in the fetched hadith text.
- The short meanings are credited in the app to Allahin99ismi.com and were
  not compared with that site.
- The dedication dua has no source on record.
- Licences are unconfirmed for the Hisn al-Muslim text and the Tanzil
  translations (Tanzil asks for attribution and non-commercial use).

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

All 62 are in `docs/decisions.md`. Decisions 47 to 56 (gating and rejecting
the old content) were withdrawn by decision 57.
