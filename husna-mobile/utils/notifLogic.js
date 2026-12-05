const { getNameOfTheDay } = require('./nameOfTheDay');

const KINDS = ['name', 'morning', 'evening', 'plan', 'streak'];
const DEFAULTS = {
  name: { on: false, hour: 9, minute: 0 },
  morning: { on: false, hour: 7, minute: 0 },
  evening: { on: false, hour: 17, minute: 0 },
  plan: { on: false, hour: 12, minute: 0 },
  streak: { on: false, hour: 20, minute: 0 },
};
const TARGETS = {
  name: { view: 'today' },
  morning: { view: 'adhkar', moment: 'morning' },
  evening: { view: 'adhkar', moment: 'evening' },
  plan: { view: 'today' },
  streak: { view: 'today' },
};
const NAME_DAYS = 14;
const STREAK_DAYS = 7;

const validTime = e => Number.isInteger(e.hour) && e.hour >= 0 && e.hour < 24 && Number.isInteger(e.minute) && e.minute >= 0 && e.minute < 60;

function normalise(saved, legacyOn) {
  const out = {};
  for (const kind of KINDS) {
    const s = saved && typeof saved[kind] === 'object' && saved[kind] ? saved[kind] : {};
    const time = validTime(s) ? { hour: s.hour, minute: s.minute } : { hour: DEFAULTS[kind].hour, minute: DEFAULTS[kind].minute };
    out[kind] = { on: s.on === true, ...time };
  }
  if (!saved && legacyOn) out.name.on = true;
  return out;
}

function setKind(settings, kind, patch) {
  return { ...settings, [kind]: { ...settings[kind], ...patch } };
}

function shiftTime(entry, minutes) {
  const total = (((entry.hour * 60 + entry.minute + minutes) % 1440) + 1440) % 1440;
  return { ...entry, hour: Math.floor(total / 60), minute: total % 60 };
}

const anyOn = settings => KINDS.some(k => settings[k].on);
const formatTime = e => `${String(e.hour).padStart(2, '0')}:${String(e.minute).padStart(2, '0')}`;

function datedSlots(now, entry, days, skipToday) {
  const out = [];
  for (let i = 0; out.length < days && i <= days; i++) {
    if (i === 0 && skipToday) continue;
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, entry.hour, entry.minute, 0);
    if (at.getTime() > now.getTime()) out.push(at);
  }
  return out;
}

function planNotifications(settings, now, { doneToday = false, kinds = KINDS } = {}) {
  const out = [];
  for (const kind of kinds) {
    const e = settings[kind];
    if (!e || !e.on) continue;
    if (kind === 'name') {
      for (const at of datedSlots(now, e, NAME_DAYS, false)) out.push({ kind, at, nameId: getNameOfTheDay(at).nameId });
    } else if (kind === 'streak') {
      for (const at of datedSlots(now, e, STREAK_DAYS, doneToday)) out.push({ kind, at });
    } else {
      out.push({ kind, daily: { hour: e.hour, minute: e.minute } });
    }
  }
  return out;
}

module.exports = { KINDS, DEFAULTS, TARGETS, normalise, setKind, shiftTime, anyOn, formatTime, planNotifications };
