# Project 6: UI redesign

**Goal:** one navigation where every feature has a clear home, on phone and web.

## The problem

By the end of project 5 the Learn tab carried seven things above the name
list, there were six tabs, and the web version stretched across the whole
monitor.

## New structure: five tabs

| Tab | What lives there | Why |
|-----|------------------|-----|
| **Today** | Name of the Day, the four adhkar moments, daily review, 30-day plan | Everything you do daily, on the screen the app opens to |
| **Adhkar** | The four lists | Opened several times a day, so one tap away |
| **Names** | Progress map, the 99 names, nasheed | Reference and browsing |
| **Practice** | Daily review, ayah quiz, Quiz, Memorize challenge | All games in one hub |
| **Community** | Hall of Fame, Family, Dedication | Everything about other people |

- Tapping an adhkar moment on Today jumps straight into that list.
- Memorize and Quiz stay mounted inside Practice, so a game in progress
  survives switching tabs, as before. A small "Practice" pill returns to
  the hub.
- The Adhkar tab and row disappear when no adhkar may be shown, leaving
  four tabs.
- Web: the app sits in a centred column 560 px wide, and bottom sheets match.
- `HallOfFame.js` and `HallOfFame.web.js` were not changed.

## Approaches considered

1. Keep six tabs and tidy the Learn tab. Rejected: no room for labels on
   small phones and no obvious daily starting point.
2. A drawer menu. Rejected: hides the daily actions behind a tap.
3. Five tabs with a Today home. **Chosen.**
