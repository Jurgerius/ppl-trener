// "Za kniplem" practical lessons: list and lesson page with widgets and an end quiz.
import { h, md, shuffle, sourceLine } from '../lib/dom.js';
import { LESSONS, LESSON_GROUPS } from '../data/lessons.js';
import { grade, markDone, doneAt, mastery } from '../lib/store.js';
import { speak, canSpeak } from '../lib/speech.js';
import { widget } from './widgets.js';

export async function renderList(view) {
  const done = LESSONS.filter((l) => doneAt('lesson:' + l.id)).length;
  view.append(
    h('div', { class: 'card emph' }, h('h3', { style: { marginTop: 0 } }, 'Za kniplem: praktické lekce'),
      h('p', {}, 'Co přesně dělat rukama, nohama a hlavou – s čísly z AFM B23, tipy instruktorů, typickými chybami, interaktivními ukázkami a kvízem na konci každé lekce.'),
      h('div', { class: 'row', style: { marginTop: '.4rem' } }, h('div', { class: 'bar', style: { flex: 1 } }, h('i', { style: { width: (done / LESSONS.length) * 100 + '%' } })), h('small', {}, `${done}/${LESSONS.length} prošlo`))),
    LESSON_GROUPS.map((g) => [h('div', { class: 'section-title' }, g.title),
      h('div', { class: 'stack' }, LESSONS.filter((l) => l.group === g.id).map((l) => {
        const m = Math.round(mastery(l.quiz.map((q) => q.id)) * 100);
        return h('a', { class: 'card', href: `#/lekce/${l.id}` },
          h('div', { class: 'row' }, h('div', { class: 'big' }, l.icon), h('div', { style: { flex: 1 } }, h('h3', { style: { margin: 0 } }, l.title),
            h('small', {}, `${l.mins} min · ${l.quiz.length} otázek · zvládnuto ${m} %`)), doneAt('lesson:' + l.id) ? h('span', { class: 'pill ok' }, '✔') : null));
      }))]),
    h('div', { class: 'btn-row' }, h('a', { class: 'btn primary', href: '#/kviz/lekce' }, 'Kvíz ze všech lekcí'), h('a', { class: 'btn', href: '#/zkouska' }, 'Zkušební test')));
}

function block(b) {
  if (b.widget) return widget(b.widget);
  if (b.link) return h('a', { class: 'card emph', href: b.link[0], style: { display: 'block', margin: '.6rem 0' } }, b.link[1]);
  const out = [];
  if (b.h) out.push(h('h3', {}, b.h));
  if (b.p) out.push(h('p', { html: md(b.p) }));
  if (b.list) out.push(h('ul', {}, b.list.map((x) => h('li', { html: md(x) }))));
  if (b.num) out.push(h('table', { class: 't' }, h('tbody', {}, b.num.map(([k, v]) => h('tr', {}, h('th', {}, k), h('td', { html: md(v) }))))));
  if (b.say) out.push(h('div', { class: 'say' }, '🎙 ', b.say, canSpeak() ? h('button', { class: 'btn', style: { marginLeft: '.5rem', padding: '.2rem .6rem' }, onclick: () => speak(b.say, 'cs', { radio: true }) }, '▶') : null));
  if (b.tip) out.push(h('div', { class: 'callout tip' }, h('b', {}, '💡 Tip: '), h('span', { html: md(b.tip) })));
  if (b.err) out.push(h('div', { class: 'callout danger errs' }, h('b', {}, 'Typické chyby'), h('ul', {}, b.err.map((x) => h('li', { html: md(x) })))));
  return out;
}

export async function renderOne(view, [id]) {
  const idx = LESSONS.findIndex((l) => l.id === id);
  const l = LESSONS[idx];
  if (!l) { view.append(h('p', {}, 'Lekce nenalezena.')); return; }
  const quizBox = h('div');
  view.append(h('div', { class: 'lesson' },
    h('h2', { style: { marginTop: 0 } }, `${l.icon} ${l.title}`),
    l.blocks.map(block),
    sourceLine(l.src),
    h('div', { class: 'section-title' }, 'Kontrolní otázky'), quizBox,
    h('div', { class: 'btn-row' },
      idx > 0 ? h('a', { class: 'btn', href: `#/lekce/${LESSONS[idx - 1].id}` }, '← ' + LESSONS[idx - 1].title) : null,
      idx < LESSONS.length - 1 ? h('a', { class: 'btn primary', href: `#/lekce/${LESSONS[idx + 1].id}` }, LESSONS[idx + 1].title + ' →') : h('a', { class: 'btn primary', href: '#/lekce' }, 'Všechny lekce'))));
  runQuiz(quizBox, l);
}

function runQuiz(box, l) {
  const qs = l.quiz;
  let i = 0, right = 0;
  const next = () => {
    box.innerHTML = '';
    if (i >= qs.length) {
      markDone('lesson:' + l.id);
      box.append(h('div', { class: 'card fade-in' }, h('h3', {}, `${right} z ${qs.length} správně`),
        h('p', {}, right === qs.length ? 'Výborně. Otázky se ti vrátí v Dnešním tréninku, aby to drželo.' : 'Chybné otázky se ti brzy vrátí v Dnešním tréninku.'),
        h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: () => { i = 0; right = 0; next(); } }, 'Znovu'))));
      return;
    }
    const q = qs[i];
    const order = shuffle(q.opts.map((o, k) => ({ o, k })));
    let answered = false;
    const opts = h('div', { class: 'opts' });
    const after = h('div');
    for (const { o, k } of order) {
      const b = h('button', { class: 'opt', html: md(o), onclick: () => {
        if (answered) return; answered = true;
        const ok = k === q.a;
        if (ok) right++;
        grade(q.id, ok);
        [...opts.children].forEach((el, n) => { if (order[n].k === q.a) el.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        after.append(h('div', { class: `explain ${ok ? 'ok' : 'bad'}` }, h('b', {}, ok ? 'Správně. ' : 'Ne tak docela. '), h('span', { html: md(q.ex) }), sourceLine(q.src)),
          h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { i++; next(); } }, i + 1 < qs.length ? 'Další otázka →' : 'Vyhodnotit')));
      } });
      opts.append(b);
    }
    box.append(h('div', { class: 'card' }, h('small', { class: 'muted' }, `${i + 1}/${qs.length}`), h('div', { class: 'q', html: md(q.q) }), opts, after));
  };
  next();
}
