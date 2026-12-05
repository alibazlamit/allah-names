# Husna autonomous goal

## GOAL
Finish all six Husna projects below, end to end, without stopping to ask
me questions. Make Husna an app people open several times a day, while
never showing religious content that is not sourced and verified.

## PROJECTS (in this order, each on its own branch stacked on the last)
1. Source ledger and audit of existing content
2. Adhkar section: morning, evening, before prayer, after prayer
3. Spaced review, 99-name progress map, daily notification
4. Ayah per name and the ayah quiz
5. Family groups, share cards, Ramadan plan, widget
6. UI redesign: one navigation and layout where every feature above has a
   clear home, on phone and web (added by Ali during the run)

## HOW TO WORK
- Do not ask me questions. Make the sensible call, write it in
  docs/decisions.md with one line of reasoning, and continue.
- For each project: short design in docs/superpowers/specs, then a plan,
  then code, then tests, then a local commit. Then start the next one.
- Stop only for a real blocker (missing credentials, a source that
  contradicts itself). Skip that item, log it, and keep going.
- Keep docs/progress.md current: the project and step you are on.
- If you lose track, re-read docs/progress.md and docs/decisions.md and
  continue from the first unfinished step. Do not restart finished work.

## RELIGIOUS CONTENT GATE (overrides everything else, including the goal)
- Follow the "Religious Content Rule" in CLAUDE.md exactly.
- Fetch every Quran, hadith and adhkar string from its primary source in
  this session and copy it. Never write, translate or paraphrase from
  memory. Record the URL or edition in the source record.
- Never set verified_by. Leave it empty on everything you add or touch.
- Strings with empty verified_by show only in dev builds, behind one
  flag. Release builds hide them, and the screen must still look right.
- If a source cannot be fetched, or a translation's licence does not
  allow reuse, leave the field empty, log it, and move on.
- Add a check command that fails when any displayed string has no
  source record. Run it before every commit.
- Keep docs/VERIFY.md up to date: every string awaiting my review, its
  reference, and the link it was copied from.

## MY DEFAULTS (follow unless the code makes them impossible)
- Adhkar are for a parent and child together, ages 7 to 12: short
  lists, big text, a simple tick per item.
- Repeat counters only where the cited hadith gives the count.
- The existing streak also counts a completed adhkar moment.
- No guilt messaging anywhere. A missed day resets quietly.
- Until project 6, new features go inside existing tabs where possible, so
  the redesign has less to undo.
- Widget is last among the features. If it needs leaving Expo Go, write the design and
  skip the build.

## LIMITS
- Commit locally only. Never push, never run eas build or submit, never
  deploy or restart the API, never touch husna-api/data/husna.db.
- Web mirrors mobile in the same commit.
- Pure logic gets node:test tests. Run the tests and the web export
  before each commit, and do not commit on a failure.

## DONE MEANS
- Six branches, each with passing tests and a working web export.
- The source check passes on every branch.
- A final report: what was built per project, every decision you made,
  everything skipped and why, and docs/VERIFY.md ready for me.
