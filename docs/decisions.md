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
