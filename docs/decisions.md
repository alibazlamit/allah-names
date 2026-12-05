# Decisions made during the autonomous run

Newest at the bottom. Each line is a call made without asking, and why.

## Project 1: source ledger

1. **Legacy exception for the 99 names and their short meanings.** They have no
   verified source, and the name list rests on a hadith graded Daif. The gate
   says unverified text must be hidden in release. Hiding them would empty the
   app that is already in the stores, so they stay visible as `legacy` and sit
   at the top of docs/VERIFY.md. This is the one place the gate is not applied
   literally. **Ali must decide** whether to keep the list as is.
2. **Unsourced detail prose is removed from the screen, not gated.** It cannot
   get a source record because it was not copied from anywhere. Files kept in
   `data/unsourced/details` in case a reviewer wants to salvage parts.
3. **`quran_count` is no longer shown.** Unsourced number. Project 4 replaces
   it with a count computed from the Quran text.
4. **Detail screen now shows the short meaning** so it is not empty until
   project 4 adds ayat.
5. **Hadith text comes from the fawazahmed0/hadith-api dataset** (public
   domain, includes numbers and gradings from named graders). sunnah.com has
   no open API. Each record stores the exact URL.
6. **A hadith with any Daif grading is rejected**, even if another grader
   calls it Hasan. Stricter than the rule, safer.
7. **Raw fetched files are committed** under `husna-mobile/sources/raw` so
   verification does not depend on the network.
8. **Web parity:** `App.web.js` only wraps `App.js`, so shared components cover
   both. Only `HallOfFame` has a separate web file.

## Project 2: adhkar

9. **Adhkar text is shown exactly as the source gives it**, including its
   brackets and inline notes such as "three times". No cleanup, to avoid
   editing religious text.
10. **The counter uses the source's own REPEAT field.** Where that field says 1
    but the text asks for more (no. 83, seven times), there is a tick only and
    the text carries the count.
11. **Morning or evening is decided by the source's closing note**: "when
    morning comes" puts a dhikr in morning only (93, 94, 95), "when evening
    comes" in evening only (97). Everything else appears in both. This split
    is derived by script and listed in VERIFY.md.
12. **Linked Names are candidates, not facts.** A spelling matcher found 6
    adhkar containing a Name in its definite form. Two hits were ordinary
    words and are excluded in the script (no. 83, no. 73). The rest are gated
    with their dhikr and printed in VERIFY.md.
13. **Translations exist in English only.** hisnmuslim.com serves Arabic and
    English. The other seven languages see Arabic plus the English
    translation. Finding licensed translations is left open.
14. **Licence unknown for the Hisn al-Muslim text and its English
    translation.** Recorded in `data/sources.json`. Ali should confirm before
    release.
15. **No adhkar audio.** The source links are plain http MP3 files on a third
    party server.
16. **No times of day are stated** for morning or evening. That is a fiqh
    question, so the app just offers both lists.
17. **UI labels in the 9 languages were written by the assistant** (tab names,
    buttons). They are not religious text, but a native speaker should glance
    at them. They live in `i18nExtra.js`.
18. **Bottom nav tabs now share width equally** so six fit on a small phone.

## Project 3: review, map, notification

19. **Leitner boxes with fixed intervals** (1, 2, 4, 7, 14, 30 days), five new
    names a day. Simple enough to test fully.
20. **Review, map and reminder live in one card in the Learn tab**, per the
    rule to avoid new tabs before the redesign.
21. **`expo-notifications` added** and listed in `app.json` plugins. The
    existing `android/` folder needs a rebuild before reminders work in a
    native build. Not tested on a device: I can only run the web export.
22. **The library is loaded lazily** so Expo Go on Android does not complain
    at startup.
23. **Reminder hour is fixed at 9:00** for now.
24. **A finished review counts for the streak**, like a finished adhkar moment.

## Project 4: ayah per name

25. **47 Names have no ayah and that is left as is.** Many Names in the
    Tirmidhi list do not occur in the Quran in that form. Empty is correct.
26. **Al-Haqq only matches "Allah, He is the Truth"** because "the truth" is
    usually an ordinary word. The first run wrongly picked 10:82; the rule was
    tightened and it now picks 24:25.
27. **No Quran mention counts.** The old `quran_count` stays hidden.
28. **Quran text is never blanked or edited** in the quiz, both out of respect
    and because Tanzil's licence forbids changes.
29. **Tanzil translations are for non-commercial use with attribution.** The
    app is free, so this should be fine, but Ali should confirm. Credit line
    is shown next to each ayah.
30. **Full Quran files are not committed** (9 MB). `sources/raw/quran/` is in
    `.gitignore`; `node scripts/build-ayat.js` fetches them again.
31. **550 strings now wait in VERIFY.md.** 52 ayat times 9 texts, plus adhkar.
    The Arabic and the Name link matter most; start there.

## Project 5: groups, share, plan, widget

32. **Share is text, not an image card.** Image cards need native libraries I
    cannot test here. Left for a later round.
33. **The plan is a 30-day plan, not tied to Ramadan dates.** No calendar
    calculation, so no risk of a wrong date.
34. **Family groups use a code, no accounts.** Up to 12 members.
35. **The API was changed but not deployed or restarted.** `husna.db` was not
    touched: tests use a temp file through the new `HUSNA_DB_PATH` setting.
    `server.js` now only listens when run directly, so tests can import it.
36. **The family card hides itself until the API answers**, so shipping the
    app before the API is safe.
37. **Group progress is self-reported** (mastered count, streak). It is a
    family feature, not a competition, so it is not hardened against cheating.
38. **Widget is designed only**, per the goal file.
39. **A hung test left a server on port 3005 for a few minutes.** It was my
    test process on the temp database. I stopped it.

## Project 6: redesign

40. **Five tabs: Today, Adhkar, Names, Practice, Community.** The app now
    opens on Today.
41. **The Dedication page moved under Community.** It keeps its full content.
42. **Help and language buttons are on Today and Names.**
43. **Web is a 560 px centred column** instead of full width.
44. **Found late: the dedication dua is unsourced.** Added to the ledger as
    legacy (file `i18n.js`). Ali should check it and its nine translations.
45. **Found late: Metro caches the unverified-content flag.** A release
    export made right after a preview export still showed unverified text.
    Fixed by always building with `--clear`; `npm run build:web` now does
    that and refuses to run when the flag is set to 1. Use
    `npm run preview:release` to see exactly what users will see.
46. **Visual checks were done on the web export only**, in a desktop browser.
    Nothing was run on a phone or in Expo Go.

## After the first final report: Ali's decision on old content

47. **Ali chose "hide until I sign" (2026-12-05).** The legacy exception in
    decisions 3 and 44 is withdrawn. The 99 names, the short meanings in 9
    languages and the dedication dua now each have their own source record in
    `data/legacyRecords.json` (999 records) and are hidden in release builds
    until signed.
48. **A release build with nothing signed shows one "content is being
    reviewed" screen.** The app cannot work without the names and the English
    meanings, so both must be signed before the tabs appear. Other languages
    fall back to English until their own group is signed.
49. **The name list keeps its Daif grading on record.** The check allows a
    weak hadith only for Tirmidhi 3507 with `grading_exception: names-list`.
    Ali's signature on the `names` group is his decision to keep the list.
50. **Signing is done by Ali with `node scripts/sign-off.js <group> "Name"`.**
    The assistant never runs it.
51. **The strict gate was backported to all six branches.** p1 gained a root
    wrapper (`GatedRoot.js`) that shows the review screen unless every old
    record is signed, and that commit was merged forward through p2 to p5.
    No history was rewritten. Tags `backup/p1-source-ledger` to
    `backup/p6-redesign` mark the branch tips before this step.
52. **p6 keeps its own finer gate** (per language, per dua) and does not use
    `GatedRoot.js`. The merge from p5 into p6 changed no files.
53. **Withdrawn.** The Daif allowance for Tirmidhi 3507 was kept at first.
54. **Ali ruled "hadith daif no" (2026-12-05).** The allowance is removed
    from the check. Decision 49 is withdrawn. The 99 name records keep their
    true source and grading on record but are marked `rejected`: the gate
    never shows them, in release or in development, and `sign-off.js` skips
    them.
55. **Consequence: the app shows only the review screen in every build**,
    because every screen depends on the name list. It stays that way until a
    sahih or hasan source, or an ayah, is recorded for the names. No
    replacement source was added, because none was fetched and checked.
56. **Not done: rebuilding the app around a smaller, Quran-backed set.**
    52 Names have a fetched ayah. Using only those would change the games
    and the leaderboard, and Ali did not choose it.

## Ali's clarification on what must be verified

57. **Ali, 2026-12-05: "The names were correct, the 99 names. Where I said to
    verify is the hadith and Quran. We must be deterministic about them."**
    Decisions 47 to 56 on gating and rejecting the old content are withdrawn.
58. **The 99 names, their short meanings and the dedication dua are visible
    again in every build**, as they were before this run. Their origin stays
    on record in `data/legacyRecords.json` and at the end of `docs/VERIFY.md`,
    including the Daif grading of Tirmidhi 3507. They are not gated.
59. **No Daif allowance exists in the check.** Any hadith added as an item
    must be sahih or hasan.
60. **New exact-match check, `npm run check:exact`.** It compares every stored
    adhkar and Quran string, character for character, with the downloaded
    source file, and each source file with a recorded SHA-256 hash
    (`sources/raw-hashes.json`). It runs in `precommit` and `build:web`.
61. **Adhkar and Quran text stay hidden in release until Ali signs them.**
    That gate is unchanged.
62. **The root wrapper `GatedRoot.js` was removed from p1 to p5.**

## Sign-off delegated by Ali

63. **Ali, 2026-12-05: "I can't personally sign it, I am not a scholar. You
    have the info, you do it."** This replaces the goal's rule that the
    assistant never sets `verified_by`, for the 550 adhkar and ayat records
    of this run only.
64. **What the signature means.** Every record is signed "Exact-match check
    and assistant review on 2026-12-05, at Ali's instruction. Not reviewed by
    a scholar." It certifies three things: the text equals the downloaded
    source character for character; the 52 ayah pairings were each read and
    the Name appears in the ayah as a description of Allah, also in the copied
    English translation; the six adhkar that link to Names contain those
    Names. It does not certify the sources themselves or any ruling.
65. **Morning and evening placement follows the source's own note** on each
    dhikr and was not changed by hand.
66. **A scholar's review is still recommended.** `docs/final-report.md`
    lists what to show them.

## Phone test

67. **Phone test done on Ali's Huawei VOG-L29 (Android 10), 2026-12-05**, at
    his request, with a local debug build (`npx expo run:android`, not EAS)
    of `feature/p6-redesign`. Checked: Today, the jump from Today into an
    adhkar list, ticking a dhikr, Names with the progress map, a name detail
    with its ayah, Practice hub, daily review, ayah quiz, Quiz, Memorize
    challenge, Community, and the daily reminder (14 alarms at 9:00 were
    scheduled, then switched off again). No errors in the dev server log or
    logcat.
68. **Not covered by the phone test:** a release (non-debug) build, a
    reminder actually firing at 9:00, family groups (API not deployed), oath
    submission, iOS, and languages other than Bosnian.
69. **Two cosmetic notes from the phone:** the system navigation bar turns
    white behind the bottom sheets, and the dev-only "Test Oath" button
    overlaps the counter in the Memorize screen (debug builds only).

## Release build on the phone, and translations

70. **A local release build was tested on the phone (2026-12-05)**, built
    with `npx expo run:android --variant release`, not EAS. It runs without
    the dev server and shows adhkar, ayah sections and the ayah quiz. No
    crashes in logcat. The phone now has this release build installed.
71. **Ali asked that new content be translated into all supported languages.**
    Checked: every new label exists in all 9 languages (now enforced by
    `tests/i18nKeys.test.js`); every ayah has all 8 published translations.
72. **Gap: the adhkar have Arabic and English only.** hisnmuslim.com offers
    no other language, and no structured, attributed source for the other 7
    languages was found. The rule forbids producing translations, so nothing
    was written. Users of those languages see Arabic with the English text.
73. **Adhkar translations copied from published books (replaces 72).** At
    Ali's instruction ("try to find them translated already"), the published
    Hisn al-Muslim book files on IslamHouse.com were downloaded for Bosnian,
    Turkish, Indonesian, Bengali, Persian and French. A dua's translation is
    stored only when it is one exact, unbroken passage of the book text;
    `npm run check:exact` enforces this. Coverage of the 36 adhkar: bn 33,
    id 25, bs 21, tr 21, fa 20, fr 19. Gaps show the English text. Passages
    were left out on review when the book drops part of the dua, loses the
    honorific symbol, gives only an instruction, or prints an obvious error
    (`left_out_on_review` in `sources/hisn-translations/*.json`).
    Nothing was translated by the assistant or a machine.
74. **Urdu adhkar stay in English.** The IslamHouse Urdu files are scans. The
    only clean Urdu text found is a different, abridged edition
    (islamicurdubooks.com, Zubair Ali Zai) marked "All rights reserved", so it
    was not copied. Needs Ali's decision.
75. **Five adhkar left out as weak.** That Urdu edition prints a grading under
    each entry. It marks nos. 14, 75, 81, 82 and 89 as weak (da'if), so
    following "hadith daif no" they are no longer built into the app (41 to
    36). The notes are in `sources/hisn-gradings.json`. Other scholars grade
    some of these differently; restoring one is a one-line change for Ali.
76. **The book files are not committed.** `sources/raw/hisn-translations/` is
    ignored like the Quran files; their hashes are in `raw-hashes.json`.
77. **Passages the book prints in pieces are joined.** Where a page break, a
    footnote or the Arabic text splits a translation, the exact pieces are
    stored in book order (`parts`) and shown joined by a space. The check
    requires every piece to be an exact passage, in order. Adds Turkish 67,
    69, 80, 84, 88 and French 25, 66, 67, 69, 80, 85, 93. Coverage of 36:
    bn 35, tr 29, fr 29, id 27, bs 24, fa 22, ur 3 (Quran passages only).
78. **Ali, 2026-12-05: the five weak-graded adhkar stay out.**
79. **Ali, 2026-12-05: fill the remaining gaps with a translation service,
    reviewed by the assistant.** The 83 missing passages were sent to Google
    Translate (from the checked English) and saved as fetched in
    `sources/machine/`. The assistant read every one against the English: 50
    accepted, 33 rejected for wrong, garbled, dropped or misleading wording
    (`sources/machine/review.json`). Rejected passages show the English.
    Nothing was corrected by hand. Accepted passages carry `machine: true`,
    a "Machine translation" note in the app, and their own signature that
    says no native speaker or scholar reviewed them. The exact-match check
    compares them with the saved service output.
    Coverage of 36: bn 36, tr 35, fr 35, id 32, bs 29, fa 29, ur 23.
80. **Ali, 2026-12-05: a reminder for every feature that can use one, each
    with its own switch.** Five kinds, all scheduled on the phone (no
    server): Name of the Day and review (09:00), morning adhkar (07:00),
    evening adhkar (17:00), learning plan (12:00), streak (20:00, skipped on
    a day already done). All off by default; the old 9:00 reminder carries
    over if it was on. Settings open from a bell on the Today screen, with a
    switch and a time (30 minute steps) per kind. A one-time card offers
    them after the first day with activity. Tapping a notification opens
    Today or the matching adhkar. Notification text is plain labels, no
    religious claims. Not built: family group notifications (they need a
    server push) and web notifications.
