// Persistent progress in localStorage. Spaced repetition uses a Leitner system:
// box 0..5, intervals in days. A wrong answer drops the card to box 0.
const KEY = 'ppl-trener-v1';
export const INTERVALS = [0, 1, 3, 7, 16, 35];
const DAY = 86400000;

const DEFAULTS = { lang: 'cs', aircraft: 'B23', tts: true, theme: 'dark' };

// Fill in anything missing, so data saved by an older version (or a backup) still works.
function normalize(s) {
  const o = s && typeof s === 'object' && !Array.isArray(s) ? s : {};
  for (const k of ['cards', 'done']) if (!o[k] || typeof o[k] !== 'object') o[k] = {};
  if (!Array.isArray(o.log)) o.log = [];
  o.settings = { ...DEFAULTS, ...(o.settings || {}) };
  if (!['B23', 'PS28'].includes(o.settings.aircraft)) o.settings.aircraft = 'B23';
  return o;
}

function load() {
  try { return normalize(JSON.parse(localStorage.getItem(KEY))); } catch { return normalize({}); }
}
let state = load();

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or disabled: progress is not kept */ }
}

export const settings = () => state.settings;
export function setSetting(k, v) { state.settings[k] = v; save(); }

export function cardState(id) { return state.cards[id] || { box: 0, due: 0, seen: 0, ok: 0 }; }

export function grade(id, correct, now = Date.now()) {
  const c = cardState(id);
  c.seen++;
  if (correct) { c.ok++; c.box = Math.min(c.box + 1, INTERVALS.length - 1); }
  else c.box = 0;
  c.due = now + INTERVALS[c.box] * DAY - (c.box ? DAY / 4 : 0);
  state.cards[id] = c;
  logActivity(correct, now);
  save();
  return c;
}

export function isDue(id, now = Date.now()) {
  const c = state.cards[id];
  return !c || c.due <= now;
}

export function mastery(ids) {
  if (!ids.length) return 0;
  let sum = 0;
  for (const id of ids) sum += cardState(id).box / (INTERVALS.length - 1);
  return sum / ids.length;
}

function logActivity(correct, now) {
  const d = new Date(now).toISOString().slice(0, 10);
  let e = state.log.find((x) => x.d === d);
  if (!e) { e = { d, n: 0, ok: 0 }; state.log.push(e); if (state.log.length > 400) state.log.shift(); }
  e.n++; if (correct) e.ok++;
}

export function streak(now = Date.now()) {
  const days = new Set(state.log.map((x) => x.d));
  let s = 0;
  for (let t = now; ; t -= DAY) {
    const d = new Date(t).toISOString().slice(0, 10);
    if (days.has(d)) s++;
    else if (t !== now) break;
    else continue;
  }
  return s;
}

export function todayCount(now = Date.now()) {
  const d = new Date(now).toISOString().slice(0, 10);
  return state.log.find((x) => x.d === d)?.n || 0;
}

export function markDone(key) { state.done[key] = Date.now(); save(); }
export function doneAt(key) { return state.done[key] || 0; }

export function exportJSON() { return JSON.stringify(state); }
export function importJSON(text) { const s = JSON.parse(text); if (typeof s !== 'object' || !s || Array.isArray(s)) throw new Error('bad'); state = normalize(s); save(); }
export function resetAll() { state = { cards: {}, log: [], settings: state.settings, done: {} }; save(); }
