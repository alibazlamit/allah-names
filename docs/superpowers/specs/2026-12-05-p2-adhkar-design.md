# Project 2: Adhkar section

**Goal:** give a parent and child four short reasons a day to open Husna:
morning, evening, before prayer, after prayer.

## What was built

- `data/adhkar.json`: 41 adhkar built by `scripts/build-adhkar.js` from the
  hisnmuslim.com API (Hisn al-Muslim). Arabic, repeat count, English
  translation and transliteration are copied as fetched. Raw files are in
  `sources/raw/hisn`. Re-running the script keeps any `verified_by` whose text
  did not change.
- Chapters used: 27 (morning and evening), 8 and 9 (wudu), 15 (adhan),
  25 (after prayer).
- `components/AdhkarMode.js`: home with four moment cards, then a list with
  big Arabic text, translation, optional transliteration, source line and one
  large tick or counter button per dhikr.
- `utils/adhkarLogic.js`: pure logic for visibility, counting, completion,
  day rollover. Progress is stored per day in `@adhkar_progress`.
- Finishing a moment marks today done for the existing streak.
- The Adhkar tab only appears when at least one dhikr may be shown, so a
  release with nothing verified simply has no tab.

## Approaches considered

1. A card inside the Learn tab. Rejected: adhkar are opened several times a
   day and deserve one tap from anywhere.
2. Its own tab. **Chosen**, as the sixth tab until project 6 redesigns
   navigation.
3. A separate app. Rejected: the Names inside each dhikr link back to Husna.
