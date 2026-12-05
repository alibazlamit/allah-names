const INTERVALS = [0, 1, 2, 4, 7, 14, 30];
const MAX_BOX = INTERVALS.length - 1;
const NEW_PER_DAY = 5;
const MAX_REVIEWS = 20;

function addDays(dayStr, n) {
  const [y, m, d] = dayStr.split('-').map(Number);
  const date = new Date(y, m - 1, d + n);
  const pad = v => String(v).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function dueIds(state, today) {
  return Object.keys(state)
    .filter(id => state[id].due <= today)
    .sort((a, b) => (state[a].due < state[b].due ? -1 : state[a].due > state[b].due ? 1 : a - b))
    .map(Number);
}

function newIds(state, allIds, quota) {
  return allIds.filter(id => !state[id]).slice(0, Math.max(0, quota));
}

function newQuotaLeft(introduced, today) {
  const used = introduced && introduced.day === today ? introduced.count : 0;
  return Math.max(0, NEW_PER_DAY - used);
}

function buildSession(state, allIds, today, introduced) {
  const due = dueIds(state, today).slice(0, MAX_REVIEWS);
  const fresh = newIds(state, allIds, newQuotaLeft(introduced, today));
  return { due, fresh, queue: [...due, ...fresh] };
}

function answer(state, id, correct, today) {
  const prev = state[id];
  const box = correct ? Math.min(MAX_BOX, (prev ? prev.box : 0) + 1) : 1;
  return { ...state, [id]: { box, due: addDays(today, INTERVALS[box]) } };
}

function recordIntroduced(introduced, today, n) {
  const used = introduced && introduced.day === today ? introduced.count : 0;
  return { day: today, count: used + n };
}

function levelOf(entry) {
  if (!entry) return 0;
  if (entry.box >= MAX_BOX) return 3;
  if (entry.box >= 3) return 2;
  return 1;
}

function summary(state, allIds) {
  const levels = [0, 0, 0, 0];
  allIds.forEach(id => { levels[levelOf(state[id])]++; });
  return { fresh: levels[0], learning: levels[1], known: levels[2], mastered: levels[3] };
}

function buildOptions(correctId, allIds, random = Math.random) {
  const pool = allIds.filter(id => id !== correctId);
  const picks = [];
  while (picks.length < 3 && pool.length) {
    picks.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  }
  const options = [correctId, ...picks];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

module.exports = {
  INTERVALS, NEW_PER_DAY, MAX_REVIEWS, addDays, dueIds, newIds, newQuotaLeft,
  buildSession, answer, recordIntroduced, levelOf, summary, buildOptions,
};
