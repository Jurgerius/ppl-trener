// Doplňovačka: fill the missing word or number in a radio call, an emergency memory item or a speed.
// Items are generated from the app's own verified data (radio scenarios, emergency cards, AFM speeds).
import { h, shuffle, toast } from '../lib/dom.js';
import { settings, grade } from '../lib/store.js';
import { SCENARIOS } from '../data/radio.js';
import { emergenciesFor } from '../data/emergency.js';
import { AIRCRAFT } from '../data/aircraft.js';
import { fold } from '../lib/keypoints.js';

const ROUND = 10;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Replace the first whole-word occurrence of `word` (case- and diacritics-insensitive) with a blank.
function blankOut(text, word) {
  const re = new RegExp(`(^|[^\\p{L}\\d])(${esc(word)})(?![\\p{L}\\d])`, 'iu');
  const m = text.match(re);
  if (!m) return null;
  const at = m.index + m[1].length;
  return { before: text.slice(0, at), answer: text.slice(at, at + m[2].length), after: text.slice(at + m[2].length) };
}

export function clozeItems(ac) {
  const out = [];
  for (const sc of SCENARIOS) {
    sc.steps.forEach((st, i) => {
      if (!st.me) return;
      const keys = (st.me.must || []).filter((k) => typeof k === 'string' && !/^ok[a-z]{3}$/i.test(k) && !/radio|věž|tower|information/i.test(k));
      const k = keys.find((x) => blankOut(st.me.say, x));
      if (!k) return;
      out.push({ id: `cz:r:${sc.id}:${i}`, kind: 'Rádio', ctx: `${sc.title} – ${st.me.task}`, lang: sc.lang, ...blankOut(st.me.say, k) });
    });
  }
  for (const e of emergenciesFor(ac)) {
    (e.mem || []).forEach((m, i) => {
      const num = m.match(/\d+(?:[,.]\d+)?/);
      if (!num) return;
      out.push({ id: `cz:e:${e.id}:${i}`, kind: 'Nouze', ctx: `${e.title} (${e.ref}) – zpaměti`, ...blankOut(m, num[0]) });
    });
  }
  const a = AIRCRAFT[ac];
  for (const [label, v] of a?.speeds || []) {
    if (typeof v !== 'number') continue;
    out.push({ id: `cz:s:${ac}:${fold(label).replace(/ /g, '-')}`, kind: 'Rychlosti', ctx: `${a.short || a.name}`, before: `${label}: `, answer: String(v), after: ' KIAS' });
  }
  return out.filter((x) => x.answer);
}

export const clozeOk = (input, answer) => fold(input).replace(/\s+/g, ' ') === fold(answer).replace(/\s+/g, ' ');

export async function render(view) {
  const all = clozeItems(settings().aircraft);
  let kind = 'vse';
  const box = h('div');
  const kinds = [['vse', 'Vše'], ...[...new Set(all.map((x) => x.kind))].map((k) => [k, k])];
  const seg = h('div', { class: 'seg' }, kinds.map(([v, l]) => h('button', { class: v === kind ? 'on' : '', onclick: (e) => {
    kind = v; [...seg.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget)); start();
  } }, l)));
  view.append(h('p', {}, 'Doplň chybějící slovo nebo číslo. Rádiové fráze podle VFR Příručky, nouzové postupy a rychlosti podle AFM/POH.'), seg, box);

  function start() {
    const pool = kind === 'vse' ? all : all.filter((x) => x.kind === kind);
    const items = shuffle(pool).slice(0, ROUND);
    let i = 0, ok = 0;
    const next = () => {
      box.innerHTML = '';
      if (i >= items.length) {
        box.append(h('div', { class: 'card fade-in' }, h('h3', {}, `${ok} / ${items.length} správně`),
          h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: start }, 'Další kolo'))));
        return;
      }
      const it = items[i];
      const inp = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'characters', spellcheck: false, style: { width: `${Math.max(4, it.answer.length + 2)}ch`, display: 'inline-block', margin: '0 .2rem' } });
      const res = h('div');
      let answered = false;
      const check = () => {
        if (answered) { i++; next(); return; }
        if (!inp.value.trim()) { toast('Doplň odpověď.'); return; }
        answered = true;
        const right = clozeOk(inp.value, it.answer);
        if (right) ok++;
        grade(it.id, right);
        inp.disabled = true;
        inp.classList.add(right ? 'right' : 'wrong');
        res.append(h('div', { class: `explain ${right ? 'ok' : 'bad'} fade-in` }, right ? '✓ Správně' : [h('span', {}, 'Správně: '), h('b', { class: 'mono' }, it.answer)]));
        btn.textContent = 'Další →';
      };
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
      const btn = h('button', { class: 'btn primary', onclick: check }, 'Zkontrolovat');
      box.append(h('div', { class: 'card fade-in' },
        h('div', { class: 'row' }, h('span', { class: 'pill acc' }, it.kind), h('span', { class: 'spacer' }), h('span', { class: 'muted' }, `${i + 1} / ${items.length}`)),
        h('p', { class: 'muted', style: { fontSize: '.85rem' } }, it.ctx),
        h('p', { class: 'mono', style: { lineHeight: 2 } }, it.before, inp, it.after),
        res, h('div', { class: 'btn-row' }, btn)));
      inp.focus();
    };
    next();
  }
  start();
}
