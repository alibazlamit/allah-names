# Final report: Husna goal run (2026-12-05)

## Where things stand

- The app works again in every build. The 99 names, their meanings and the
  dedication dua are visible, as before this run (Ali's decision 57).
- All new adhkar and Quran text is signed and visible in release builds
  (see "Sign-off").
- Every adhkar and Quran string is checked, character for character, against
  the downloaded source file (`npm run check:exact`).
- Released on 2026-12-05 at Ali's instruction: all branches pushed, `main`
  holds p6, version 1.2.0. Web is live through Vercel. Android goes to the
  Play internal track through the GitHub workflow, iOS to TestFlight through
  EAS. The API deploy workflow fails: the SSH secrets are not set.
  `husna-api/data/husna.db` was not touched.
- Reminders: five kinds, each with its own switch and time (decision 80).

## Branch verification (re-run on 2026-12-05)

| Branch | Commit | App tests | Source check | Exact check | Release web export | API tests |
|--------|--------|-----------|--------------|-------------|--------------------|-----------|
| feature/p1-source-ledger | b47998e | 23 pass | OK | OK (nothing to compare yet) | OK | n/a |
| feature/p2-adhkar | 60213e3 | 31 pass | OK | OK, 164 values | OK | n/a |
| feature/p3-review | 96574b1 | 43 pass | OK | OK, 164 values | OK | n/a |
| feature/p4-ayah | 8034134 | 48 pass | OK | OK, 632 values | OK | n/a |
| feature/p5-social | a00e826 | 53 pass | OK | OK, 632 values | OK | 4 pass |
| feature/p6-redesign | tip of the branch | 64 pass | OK | OK, 632 values | OK | 4 pass |

Visual checks were done on the web export in a desktop browser, and on a
phone (see "Phone test"). Tags `backup/*` mark the branch tips from before the gate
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

## Sign-off

Ali delegated sign-off to the assistant (decision 63). All 550 adhkar and
ayat records are signed "Exact-match check and assistant review on
2026-12-05, at Ali's instruction. Not reviewed by a scholar." A release
build now shows the Adhkar tab and the ayah sections.

What was checked: the text equals the downloaded source exactly (632 values);
all 52 ayah pairings were read; the six adhkar that link to Names contain
those Names.

What was not checked, and is worth showing a scholar or imam:
- that hisnmuslim.com and tanzil.net are sources to rely on;
- the choice of adhkar chapters for children (morning and evening, wudu,
  adhan, after prayer);
- the name list itself (see below).

## Phone test

Done on 2026-12-05 on Ali's Huawei VOG-L29 (Android 10) with a local debug
build of `feature/p6-redesign`. Every tab opened and worked: Today, adhkar
list and tick, Names and progress map, name detail with ayah, Practice hub,
daily review, ayah quiz, Quiz, Memorize challenge, Community. Turning the
reminder on scheduled 14 alarms at 9:00; it was switched off again after.
No errors in the logs.

A local release build (not EAS) was then installed and tested the same day:
it runs without the dev server and shows adhkar, ayah sections and the ayah
quiz, with no crashes.

Not covered: a reminder actually firing, family groups,
oath submission, iOS, languages other than Bosnian. Two cosmetic notes are
in decision 69.

## Translations

- Labels: every new label exists in all 9 languages, enforced by a test.
  They were written by the assistant and are not religious text.
- Ayat: all 52 have the 8 published translations from Tanzil.
- Adhkar: 36 items (5 left out as weak, decisions 75 and 78). Per language, of 36:
  Bengali 36, Turkish 35, French 35, Indonesian 32, Bosnian 29, Persian 29, Urdu 23.
  Three kinds of text, each machine-checked against its saved source:
  passages copied from the published IslamHouse books (decisions 73, 77),
  Quran passages from Tanzil, and Google Translate output read through by
  the assistant and labelled "Machine translation" in the app (decision 79:
  50 accepted, 33 rejected). Remaining gaps show the English text.

## What Ali needs to do

1. **API deploy:** add the GitHub secrets `API_SSH_HOST`, `API_SSH_USER` and
   `API_SSH_KEY`, then re-run "Deploy API to Server". Family groups stay
   hidden until then.
2. **Stores:** promote the Play internal build to production, and submit
   iOS version 1.2 for review in App Store Connect.
3. Optional: show the "Sign-off" section to an imam or scholar.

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

All 72 are in `docs/decisions.md`. Decisions 47 to 56 (gating and rejecting
the old content) were withdrawn by decision 57.
