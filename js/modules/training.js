// Training hub: quizzes and flashcards with Leitner spaced repetition.
import { h, md, shuffle, sourceLine } from '../lib/dom.js';
import { grade, isDue, cardState, mastery, settings } from '../lib/store.js';
import { QUIZ_DECKS } from '../data/quiz.js';
import { FLASH_DECKS } from '../data/flash.js';
import { checklistCards } from '../data/checklists.js';
import { emergencyCards } from '../data/emergency.js';
import { TOPICS } from '../data/topics.js';
import { LESSONS } from '../data/lessons.js';
import { numberCards } from '../data/aircraft.js';
import { THEORY_DECKS } from '../data/theory.js';
import { SITUATIONS } from '../data/situations.js';

// Every trainable item in one list: {id, deck, kind: 'mc'|'flash', ...}.
export function allItems() {
  const ac = settings().aircraft;
  const items = [];
  for (const d of [...QUIZ_DECKS, SITUATIONS, ...THEORY_DECKS]) for (const q of d.questions) items.push({ ...q, deck: d.id, kind: 'mc' });
  for (const d of FLASH_DECKS) for (const c of d.cards) items.push({ ...c, deck: d.id, kind: 'flash' });
  for (const c of checklistCards(ac)) items.push({ ...c, deck: 'checklist-' + ac, kind: 'flash' });
  for (const c of emergencyCards(ac)) items.push({ ...c, deck: 'pamet-' + ac, kind: 'flash' });
  for (const c of numberCards(ac)) items.push({ ...c, deck: 'cisla-' + ac, kind: 'flash' });
  for (const l of LESSONS) for (const q of l.quiz) items.push({ ...q, src: q.src || l.src, deck: 'lekce', kind: 'mc' });
  return items;
}

function decks() {
  const ac = settings().aircraft;
  return [
    { id: 'lekce', title: 'Za kniplem (lekce)', icon: '🛩', desc: 'Otázky z praktických lekcí', kind: 'kviz' },
    ...QUIZ_DECKS.map((d) => ({ id: d.id, title: d.title, icon: d.icon, desc: d.desc, kind: 'kviz' })),
    { id: SITUATIONS.id, title: SITUATIONS.title, icon: SITUATIONS.icon, desc: SITUATIONS.desc, kind: 'kviz' },
    ...THEORY_DECKS.map((d) => ({ id: d.id, title: `${d.code} ${d.title}`, icon: d.icon, desc: d.desc, kind: 'kviz' })),
    ...FLASH_DECKS.map((d) => ({ id: d.id, title: d.title, icon: d.icon, desc: d.desc, kind: 'karticky' })),
    { id: 'checklist-' + ac, title: 'Checklisty zpaměti', icon: '☑', desc: 'Výzva → odpověď', kind: 'karticky' },
    { id: 'pamet-' + ac, title: 'Paměťové úkony', icon: '⚠', desc: 'Nouzové memory items', kind: 'karticky' },
    { id: 'cisla-' + ac, title: 'Čísla zpaměti', icon: '🔢', desc: 'Rychlosti a limity tvého letadla', kind: 'karticky' },
  ];
}

export function newCount() {
  return allItems().filter((i) => !cardState(i.id).seen).length;
}

export function dueCount() {
  const now = Date.now();
  return allItems().filter((i) => cardState(i.id).seen && isDue(i.id, now)).length;
}

function pickSession(items, max = 15, maxNew = 8) {
  const now = Date.now();
  const due = shuffle(items.filter((i) => cardState(i.id).seen && isDue(i.id, now)))
    .sort((a, b) => cardState(a.id).box - cardState(b.id).box);
  const fresh = shuffle(items.filter((i) => !cardState(i.id).seen));
  return [...due.slice(0, max), ...fresh.slice(0, Math.max(0, Math.min(maxNew, max - due.length)))];
}

export async function renderHub(view) {
  const items = allItems();
  const due = dueCount();
  view.append(
    h('a', { class: 'card emph', href: '#/kviz/dnes' },
      h('div', { class: 'row' }, h('div', { class: 'big' }, '★'), h('div', {},
        h('h3', {}, 'Dnešní trénink'),
        h('p', {}, due ? `${due} k opakování + nové položky ze všech oblastí` : 'Mix nových položek ze všech oblastí')))),
    h('div', { class: 'section-title' }, 'Interaktivní'),
    h('div', { class: 'grid' },
      tile('#/lekce', '🛩', 'Za kniplem', 'Praktické lekce: okruh, přistání, manévry, tipy'),
      tile('#/zkouska', '🎓', 'Zkušební test', 'Teorie PPL: 9 předmětů, hranice 75 %'),
      tile('#/ukoly', '✍', 'Co uděláš, když…', 'Popiš postup vlastními slovy; volitelně posoudí Claude'),
      tile('#/doplnovacka', '🧩', 'Doplňovačka', 'Fráze, nouzové postupy a rychlosti s chybějícím slovem'),
      tile('#/zidle', '🪑', 'Chair flying', 'Let nanečisto na židli, vedený hlasem'),
      tile('#/mise', '🎬', 'Mise', 'Celý let jako příběh: rozhodnutí, rádio, checklisty'),
      tile('#/okruh', '⟲', 'Okruh LKLN', 'Animace: co dělat a říkat v každé fázi'),
      tile('#/nouzove-pristani', '🌾', 'Nouzové přistání', 'Simulace klouzání a výběru plochy'),
      tile('#/metar', '☁', 'METAR / TAF', 'Dekódování a go/no-go'),
      tile('#/radio', '📻', 'Rádiové scénáře', 'Dialog s věží'),
    ),
    h('div', { class: 'section-title' }, 'Balíčky'),
    h('div', { class: 'grid' }, decks().map((d) => {
      const ids = items.filter((i) => i.deck === d.id).map((i) => i.id);
      const m = Math.round(mastery(ids) * 100);
      return h('a', { class: 'card', href: `#/${d.kind}/${d.id}` },
        h('div', { class: 'big' }, d.icon), h('h3', {}, d.title), h('p', {}, d.desc),
        h('div', { class: 'row', style: { marginTop: '.4rem' } }, h('div', { class: 'bar', style: { flex: 1 } }, h('i', { style: { width: m + '%' } })), h('small', {}, `${ids.length} · ${m} %`)));
    })),
    h('div', { class: 'section-title' }, 'Témata k pročtení'),
    h('div', { class: 'stack' }, TOPICS.map((t) => h('a', { class: 'card', href: `#/tema/${t.id}` }, h('h3', {}, `${t.icon} ${t.title}`), h('p', {}, t.desc)))),
  );
}

function tile(href, icon, t, d) { return h('a', { class: 'card', href }, h('div', { class: 'big' }, icon), h('h3', {}, t), h('p', {}, d)); }

function deckItems(id) {
  const items = allItems();
  if (id === 'dnes') return pickSession(items);
  return pickSession(items.filter((i) => i.deck === id), 20, 20);
}

export async function renderQuiz(view, [id]) { runSession(view, id); }
export async function renderFlash(view, [id]) { runSession(view, id); }

function runSession(view, id) {
  const list = deckItems(id);
  let i = 0, right = 0;
  const wrongs = [];
  const box = h('div');
  view.append(box);
  if (!list.length) {
    box.append(h('div', { class: 'card' }, h('h3', {}, 'Hotovo na dnešek ✔'), h('p', {}, 'Všechno v tomto balíčku je zopakované. Přijď zítra, nebo zkus jiný balíček.'),
      h('div', { class: 'btn-row' }, h('a', { class: 'btn', href: '#/trenink' }, 'Zpět na trénink'))));
    return;
  }
  const next = () => {
    box.innerHTML = '';
    if (i >= list.length) return finish();
    const item = list[i];
    const prog = h('div', { class: 'row' }, h('div', { class: 'bar', style: { flex: 1 } }, h('i', { style: { width: (i / list.length) * 100 + '%' } })), h('small', {}, `${i + 1}/${list.length}`));
    box.append(prog, item.kind === 'mc' ? mcCard(item, onAnswer) : flashCard(item, onAnswer));
  };
  const onAnswer = (ok) => {
    grade(list[i].id, ok);
    if (ok) right++; else wrongs.push(list[i]);
    i++;
  };
  const finish = () => {
    const pct = Math.round((right / list.length) * 100);
    box.append(h('div', { class: 'card fade-in' },
      h('div', { class: 'big' }, pct >= 80 ? '🛫' : pct >= 50 ? '🛩️' : '🧰'),
      h('h3', {}, `${right} z ${list.length} správně (${pct} %)`),
      h('p', {}, pct >= 80 ? 'Výborně. Co umíš, se ti vrátí za pár dní, aby to drželo.' : 'Chyby nevadí: přesně ty se ti vrátí brzy znovu. Tak funguje opakování s rozestupy.'),
      wrongs.length ? h('div', {}, h('div', { class: 'section-title' }, 'Na co se zaměřit'), h('ul', {}, wrongs.map((w) => h('li', { html: md(w.q || w.f) })))) : null,
      h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { view.innerHTML = ''; runSession(view, id); } }, 'Další kolo'), h('a', { class: 'btn', href: '#/trenink' }, 'Trénink'))));
  };
  next.call();
  // expose for cards
  box.addEventListener('ppl:next', next);
}

function mcCard(item, onAnswer) {
  const card = h('div', { class: 'card fade-in', style: { marginTop: '.7rem' } });
  const order = shuffle(item.opts.map((o, idx) => ({ o, idx })));
  let answered = false;
  const opts = h('div', { class: 'opts' });
  const after = h('div');
  for (const { o, idx } of order) {
    const b = h('button', { class: 'opt', html: md(o), onclick: () => {
      if (answered) return;
      answered = true;
      const ok = idx === item.a;
      [...opts.children].forEach((el, k) => { if (order[k].idx === item.a) el.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      onAnswer(ok);
      after.append(
        h('div', { class: `explain ${ok ? 'ok' : 'bad'}` }, h('b', {}, ok ? 'Správně. ' : 'Ne tak docela. '), h('span', { html: md(item.ex || '') }), sourceLine(item.src)),
        h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => card.parentElement.dispatchEvent(new Event('ppl:next')) }, 'Další →')));
    } });
    opts.append(b);
  }
  card.append(h('div', { class: 'q', html: md(item.q) }), opts, after);
  return card;
}

function flashCard(item, onAnswer) {
  const card = h('div', { class: 'card fade-in', style: { marginTop: '.7rem' } });
  const back = h('div', { class: 'back hidden', html: md(item.b) });
  const face = h('div', { class: 'flash', onclick: () => reveal() }, h('div', { html: md(item.f) }), back);
  const ctrl = h('div', { class: 'btn-row' }, h('button', { class: 'btn primary block', onclick: () => reveal() }, 'Ukázat odpověď'));
  const reveal = () => {
    if (!back.classList.contains('hidden')) return;
    back.classList.remove('hidden');
    if (item.ex) back.append(h('div', { class: 'muted', style: { fontSize: '.88rem', marginTop: '.5rem' }, html: md(item.ex) }));
    ctrl.innerHTML = '';
    const go = (ok) => { onAnswer(ok); card.parentElement.dispatchEvent(new Event('ppl:next')); };
    ctrl.append(h('button', { class: 'btn', style: { borderColor: 'var(--bad)' }, onclick: () => go(false) }, '✗ Nevěděl jsem'), h('button', { class: 'btn', style: { borderColor: 'var(--ok)' }, onclick: () => go(true) }, '✓ Věděl jsem'));
  };
  card.append(h('div', { class: 'muted', style: { fontSize: '.8rem' } }, 'Řekni odpověď nahlas, pak otoč.'), face, ctrl, sourceLine(item.src));
  return card;
}
