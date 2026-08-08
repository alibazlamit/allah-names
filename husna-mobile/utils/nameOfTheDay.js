const EPOCH = { year: 2026, month: 0, day: 1 };
const DAY_MS = 86400000;

function localMidnight(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

// Math.round (not floor) absorbs the one-hour offset a DST transition
// introduces between two local midnights.
function getNameOfTheDay(date = new Date()) {
  const epochMidnight = new Date(EPOCH.year, EPOCH.month, EPOCH.day).getTime();
  const days = Math.round((localMidnight(date) - epochMidnight) / DAY_MS);
  const dayIndex = ((days % 99) + 99) % 99;
  return { nameId: dayIndex + 1, cycleDay: dayIndex + 1 };
}

module.exports = { getNameOfTheDay };
