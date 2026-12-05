const PLAN_DAYS = 30;
const TOTAL = 99;

function dayNumber(start, today) {
  const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  return Math.round((toDate(today) - toDate(start)) / 86400000) + 1;
}

function namesForDay(day) {
  const from = Math.floor(((day - 1) * TOTAL) / PLAN_DAYS) + 1;
  const to = Math.floor((day * TOTAL) / PLAN_DAYS);
  const ids = [];
  for (let id = from; id <= to; id++) ids.push(id);
  return ids;
}

function planStatus(plan, today) {
  if (!plan || !plan.start) return { state: 'not_started' };
  const day = dayNumber(plan.start, today);
  const done = plan.done || [];
  if (day < 1) return { state: 'not_started' };
  if (day > PLAN_DAYS) return { state: 'finished', daysDone: done.length };
  return { state: 'active', day, ids: namesForDay(day), doneToday: done.includes(day), daysDone: done.length };
}

function startPlan(today) {
  return { start: today, done: [] };
}

function markDayDone(plan, today) {
  const status = planStatus(plan, today);
  if (status.state !== 'active' || status.doneToday) return plan;
  return { ...plan, done: [...plan.done, status.day] };
}

module.exports = { PLAN_DAYS, dayNumber, namesForDay, planStatus, startPlan, markDayDone };
