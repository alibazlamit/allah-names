# Project 5: Family groups, share, 30-day plan, widget

**Goal:** reasons to come back that involve other people or a set period.

## Built

### Share
- Share button on the name detail screen. Sends text: Arabic name,
  transliteration, meaning, the ayah with translation and reference when one
  is allowed to show, and the app link.
- Phone uses the system share sheet. Web uses the browser share sheet, or
  copies to the clipboard.

### 30-day plan
- "Learn all 99 names in 30 days", three or four names a day
  (`utils/planLogic.js`). The user starts it on any day. There is no Hijri
  calendar in the app, so it does not claim to know when Ramadan is.
- Card in the Learn tab: today's names, a "done" button, a progress bar.
  A missed day is simply not counted. No message about it.

### Family groups
- Backend (`husna-api/groups.js`, new tables `family_groups` and
  `family_members`): create a group, join with a six-character code, report
  progress, leave. Up to 12 members. Requests are signed like the leaderboard.
  Members see names, streak and mastered count, never device ids.
- App (`components/FamilyGroupCard.js`): create or join, member list, invite
  by sharing the code.
- **The card stays hidden until the API is deployed.** The app asks
  `/api/groups/health` and shows nothing if it gets no answer.
- API tests run against a temporary database: `cd husna-api && npm test`.

## Designed, not built: home screen widget

- Shows today's name: Arabic, transliteration, meaning.
- Android: `react-native-android-widget` with a config plugin. iOS: a
  WidgetKit extension, which needs `@bacons/apple-targets` or a bare
  workflow.
- Both need a development build, so they cannot run in Expo Go. Per the goal
  file, the build is skipped.
- Reuse `utils/nameOfTheDay.js` so widget and app always agree. The widget
  reads the name list bundled with the app, so it needs no network.
- Refresh once a day shortly after local midnight.
- Smallest first step when Ali wants it: Android only, one size, tap opens
  the app on the Learn tab.

## Approaches considered

1. Image share cards. Not chosen now: needs two native libraries
   (`react-native-view-shot`, `expo-sharing`) that I cannot test without a
   device. Text share works everywhere today.
2. A Hijri calendar to start the plan automatically in Ramadan. Rejected:
   the start of Ramadan depends on moon sighting, so a computed date can be
   wrong.
3. Accounts and login for groups. Rejected: a code is enough for a family
   and keeps children's data minimal.
