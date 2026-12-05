const { getNameOfTheDay } = require('./nameOfTheDay');

function upcomingReminders(now, days, hour) {
  const out = [];
  for (let i = 0; i < days + 1 && out.length < days; i++) {
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, hour, 0, 0);
    if (at.getTime() <= now.getTime()) continue;
    out.push({ at, nameId: getNameOfTheDay(at).nameId });
  }
  return out;
}

module.exports = { upcomingReminders };
