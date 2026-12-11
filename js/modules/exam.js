// Mock theory exam: random questions per subject, no feedback until the end, pass mark 75 % (EASA).
import { h, md, shuffle, sourceLine } from '../lib/dom.js';
import { THEORY_DECKS } from '../data/theory.js';
import { QUIZ_DECKS } from '../data/quiz.js';
import { LESSONS } from '../data/lessons.js';
import { SITUATIONS } from '../data/situations.js';
import { grade, markDone, doneAt } from '../lib/store.js';

const EXTRA = { 'th-pravo': ['pravidla'], 'th-komunikace': ['radio-kviz'], 'th-clovek': ['clovek'], 'th-provoz': ['nouze-kviz'] };
export const PASS = 0.75;

export function examPool(id) {
  const quiz = (ids) => QUIZ_DECKS.filter((d) => ids.includes(d.id)).flatMap((d) => d.questions);
  if (id === 'vse') return THEORY_DECKS.flatMap((d) => d.questions);
  if (id === 'praxe') return [...LESSONS.flatMap((l) => l.quiz.map((q) => ({ ...q, src: q.src || l.src }))), ...quiz(['postupy', 'nouze-kviz']), ...SITUATIONS.questions];
  const d = THEORY_DECKS.find((x) => x.id === id);
  return d ? [...d.questions, ...quiz(EXTRA[id] || [])] : [];
}

function subjects() {
  return [
    { id: 'vse', icon: '🎓', title: 'Mix všech 9 předmětů', n: 30 },
    { id: 'praxe', icon: '🛩', title: 'Praxe: lekce, postupy a nouze', n: 25 },
    ...THEORY_DECKS.map((d) => ({ id: d.id, icon: d.icon, title: `${d.code} ${d.title}`, n: 16 })),
  ];
}

export async function renderList(view) {
  view.append(h('div', { class: 'callout' }, 'Zkušební test jako u teoretické zkoušky: otázky bez nápovědy, vyhodnocení až na konci. Hranice úspěchu ', h('b', {}, '75 %'), ' (jako u EASA zkoušek). Chyby se ti pak vrátí v Dnešním tréninku.'),
    h('div', { class: 'stack', style: { marginTop: '.8rem' } }, subjects().map((s) => {
      const pool = examPool(s.id).length;
      const last = doneAt('exam:' + s.id);
      return h('a', { class: 'card', href: `#/zkouska/${s.id}` }, h('div', { class: 'row' }, h('div', { class: 'big' }, s.icon),
        h('div', { style: { flex: 1 } }, h('h3', { style: { margin: 0 } }, s.title), h('small', {}, `${Math.min(s.n, pool)} otázek z ${pool}${last ? ' · naposledy ' + new Date(last).toLocaleDateString('cs-CZ') : ''}`))));
    })),
    h('div', { class: 'section-title' }, 'Taháky k předmětům'),
    h('div', { class: 'grid' }, THEORY_DECKS.map((d) => h('a', { class: 'card', href: `#/tema/${d.id}` }, h('div', { class: 'big' }, d.icon), h('h3', {}, d.title), h('p', {}, 'Shrnutí na 2 minuty')))));
}

export async function renderOne(view, [id]) {
  const s = subjects().find((x) => x.id === id);
  if (!s) { view.append(h('p', {}, 'Neznámý test.')); return; }
  const list = shuffle(examPool(id)).slice(0, s.n).map((q) => ({ ...q, order: shuffle(q.opts.map((o, k) => ({ o, k }))) }));
  const answers = new Array(list.length).fill(null);
  const t0 = Date.now();
  let i = 0;
  const box = h('div');
  view.append(h('h3', { style: { marginTop: 0 } }, s.icon + ' ' + s.title), box);
  const timer = setInterval(() => { const el = view.querySelector('.ex-time'); if (el) el.textContent = fmt(Date.now() - t0); }, 1000);
  const fmt = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
  const show = () => {
    box.innerHTML = '';
    const q = list[i];
    const opts = h('div', { class: 'opts' }, q.order.map(({ o, k }) => h('button', { class: 'opt' + (answers[i] === k ? ' picked' : ''), html: md(o), onclick: () => { answers[i] = k; if (i < list.length - 1) { i++; show(); } else show(); } })));
    const dots = h('div', { class: 'ex-dots' }, list.map((_, k) => h('button', { class: 'ex-dot' + (k === i ? ' cur' : '') + (answers[k] != null ? ' done' : ''), onclick: () => { i = k; show(); }, 'aria-label': 'Otázka ' + (k + 1) }, String(k + 1))));
    const left = answers.filter((a) => a == null).length;
    box.append(h('div', { class: 'row' }, h('small', {}, `Otázka ${i + 1}/${list.length}`), h('div', { class: 'spacer', style: { flex: 1 } }), h('small', { class: 'ex-time' }, fmt(Date.now() - t0))),
      h('div', { class: 'card' }, h('div', { class: 'q', html: md(q.q) }), opts),
      dots,
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', disabled: i === 0 ? true : null, onclick: () => { i--; show(); } }, '← Zpět'),
        h('button', { class: 'btn', disabled: i === list.length - 1 ? true : null, onclick: () => { i++; show(); } }, 'Dál →'),
        h('button', { class: 'btn primary', onclick: () => { if (left && !confirm(`Nezodpovězeno: ${left}. Vyhodnotit?`)) return; finish(); } }, 'Vyhodnotit')));
  };
  const finish = () => {
    clearInterval(timer);
    let right = 0;
    list.forEach((q, k) => { const ok = answers[k] === q.a; if (ok) right++; grade(q.id, ok); });
    markDone('exam:' + id);
    const pct = Math.round((right / list.length) * 100);
    const pass = right / list.length >= PASS;
    box.innerHTML = '';
    box.append(h('div', { class: 'card ' + (pass ? 'emph' : 'danger') }, h('div', { class: 'big' }, pass ? '✅' : '📚'),
      h('h3', {}, `${right} z ${list.length} (${pct} %) – ${pass ? 'prošel bys' : 'zatím ne'}`), h('p', {}, `Čas ${fmt(Date.now() - t0)}. Hranice 75 %.`),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { view.innerHTML = ''; renderOne(view, [id]); } }, 'Nový test'), h('a', { class: 'btn', href: '#/zkouska' }, 'Jiný předmět'))),
    h('div', { class: 'section-title' }, 'Rozbor'),
    h('div', { class: 'stack' }, list.map((q, k) => {
      const ok = answers[k] === q.a;
      return h('details', { class: 'acc', open: ok ? null : true }, h('summary', {}, (ok ? '✔ ' : '✗ ') + q.q.replace(/\*\*/g, '')),
        answers[k] != null && !ok ? h('div', { class: 'explain bad', html: 'Tvoje odpověď: ' + md(q.opts[answers[k]]) }) : null,
        h('div', { class: 'explain ok', html: 'Správně: ' + md(q.opts[q.a]) }), h('p', { class: 'muted', html: md(q.ex || '') }), sourceLine(q.src));
    })));
    window.scrollTo(0, 0);
  };
  show();
  return () => clearInterval(timer);
}
