function localDayString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function yesterdayOf(dayStr) {
  const [y, m, d] = dayStr.split('-').map(Number);
  return localDayString(new Date(y, m - 1, d - 1));
}

function computeNext(count, lastDay, todayStr) {
  if (lastDay === todayStr) return { count, lastDay };
  if (lastDay === yesterdayOf(todayStr)) return { count: count + 1, lastDay: todayStr };
  return { count: 1, lastDay: todayStr };
}

module.exports = { localDayString, computeNext };
