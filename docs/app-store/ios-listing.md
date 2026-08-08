# App Store listing kit (Husna, iOS)

Paste-ready content for App Store Connect. Character limits noted per field.

## App Information

- **Name** (30 chars max): `Husna: Learn 99 Names of Allah`
  (created in ASC on 2026-08-08; "Husna: 99 Names of Allah" was taken. Apple ID: 6799417808)
- **Subtitle** (30 chars max): `Learn & memorize Asma ul-Husna`
- **Primary category:** Education
- **Secondary category:** Reference
- **Age rating questionnaire:** answer "No" to everything → results in 4+
- **Price:** Free

## Promotional text (170 chars max, editable without review)

Learn the 99 Names of Allah with audio, meanings in 9 languages, and a
memorization game. Free forever, no ads, no sign-up.

## Description

Husna helps you learn and memorize the 99 Names of Allah (Asma ul-Husna),
completely free, with no ads and no account needed.

LEARN
- All 99 names with Arabic text, transliteration, and meaning
- Audio playback for every name
- Meanings in 9 languages: English, Arabic, French, Turkish, Urdu,
  Indonesian, Malay, German, Spanish

MEMORIZE
- A game mode that tests your recall of all 99 names
- Flip tiles, a timer, and an optional hint system
- Type a name in Arabic or transliteration and watch it match

HALL OF FAME
- Complete all 99 names without hints and take the oath
- Join a worldwide leaderboard by country and fastest times

This app was built as an ongoing charity (sadaqah jariyah). It is free,
has no ads, and never will.

## Keywords (100 chars max, comma-separated, no spaces after commas)

`99 names,asma ul husna,allah,islam,muslim,dhikr,quran,arabic,memorize,islamic`

## URLs

- **Support URL:** https://allah-names.alibazlamit.com
- **Marketing URL:** https://allah-names.alibazlamit.com
- **Privacy Policy URL:** REQUIRED — must exist before submission.
  If none is live yet, add a simple page to the web app.

## App Privacy questionnaire

Data the app actually collects (only on voluntary leaderboard submit):

| Data type | Collected? | Linked to identity? | Tracking? |
|---|---|---|---|
| Name (display name for leaderboard) | Yes | No | No |
| User ID (random UUID) | Yes | No | No |
| Coarse location | No (country is hand-picked, not detected) | - | - |
| Everything else | No | - | - |

Purpose for both: App Functionality. No third-party analytics, no ads SDKs.

## Screenshots (required)

- 6.7" (1290x2796) — required. Take on iPhone via TestFlight build
  (no Mac/simulator available), Portrait.
- Suggested shots: Learn list, Memorize grid mid-game, name matched
  moment, Hall of Fame leaderboard, language picker.

## Review notes (App Review information)

The leaderboard requires completing the memorize game with zero hints;
reviewers can browse the leaderboard without completing it. No login exists
anywhere in the app.

## After the app record exists

1. Copy the numeric Apple ID from App Store Connect → App Information.
2. Set `APP_STORE_ID` in `husna-mobile/utils/ratingPrompt.js`.
