# Project 3: Spaced review, progress map, daily notification

**Goal:** a two-minute daily task that makes the 99 names stick, and a nudge to
come back. No new religious content.

## What was built

- **Spaced review** (`utils/reviewLogic.js`): each name sits in a box. A right
  answer moves it up and pushes the next review out (1, 2, 4, 7, 14, 30
  days). A wrong answer brings it back tomorrow. Five new names a day, at
  most 20 reviews per session.
- **Review session** (`components/ReviewSession.js`): new names are shown
  first, then every name is asked as "what does this name mean?" with four
  choices.
- **Progress map** (`components/ReviewCard.js`): 99 numbered tiles shaded by
  level (new, learning, known, mastered). Tapping a tile opens that name.
- **Daily reminder** (`utils/reminder.js`): bell button on the review card.
  Permission is asked only when the bell is tapped. Schedules the next 14
  days at 9:00, each carrying that day's name. Rescheduled on app open.
- Finishing a review counts for the streak.
- Lives in the Learn tab, under the Name of the Day card.

## Approaches considered

1. SM-2 style ease factors. Rejected: harder to explain and test, no gain at
   99 items.
2. Leitner boxes. **Chosen.**
3. One repeating notification. Rejected: it could not name the day's name.
   Fourteen dated notifications can.

## Not built

- Opening the name detail automatically from a notification tap.
- Web notifications (no backend for push). The bell is hidden on web.
- Choosing the reminder hour.
