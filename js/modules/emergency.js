import { h, md, sourceLine } from '../lib/dom.js';
import { settings, doneAt } from '../lib/store.js';
import { emergenciesFor } from '../data/emergency.js';
import { AIRCRAFT } from '../data/aircraft.js';
import { SCENES } from '../data/drills.js';

export async function renderList(view) {
  const ac = settings().aircraft;
  const list = emergenciesFor(ac);
  const cats = [...new Set(list.map((e) => e.cat))];
  view.append(
    h('div', { class: 'callout' }, h('b', {}, 'Aviate – Navigate – Communicate. '), 'Nejdřív udržet letadlo v letu a správnou rychlost, pak kam letím, až potom rádio. Červeně jsou úkony, které musíš umět zpaměti; zbytek se dělá podle checklistu.'),
    h('div', { class: 'grid', style: { marginTop: '.8rem' } },
      h('a', { class: 'card danger', href: '#/drill/nahodny' }, h('div', { class: 'big' }, '⏱'), h('h3', {}, 'Náhodný drill'), h('p', {}, 'Překvapení jako v letadle – na čas')),
      h('a', { class: 'card', href: '#/nouzove-pristani' }, h('div', { class: 'big' }, '🌾'), h('h3', {}, 'Nouzové přistání'), h('p', {}, 'Simulace klouzání a výběru plochy')),
    ),
    cats.map((c) => [
      h('div', { class: 'section-title' }, c),
      h('div', { class: 'stack' }, list.filter((e) => e.cat === c).map((e) => h('a', { class: `card ${e.sev === 'red' ? 'danger' : ''}`, href: `#/nouze/${e.id}` },
        h('div', { class: 'row' }, h('span', {}, e.sev === 'red' ? '🟥' : '🟧'), h('b', {}, e.title), h('span', { class: 'spacer' }), h('small', {}, e.ref), doneAt('drill:' + e.id) ? h('span', { class: 'pill ok' }, '✓') : null)))),
    ]),
    h('p', { class: 'muted' }, `Postupy pro ${AIRCRAFT[ac].name} podle letové příručky; obecné postupy podle SERA a FAA příruček.`),
  );
}

export async function renderOne(view, [id]) {
  const ac = settings().aircraft;
  const e = [...emergenciesFor('B23'), ...emergenciesFor('PS28')].find((x) => x.id === id);
  if (!e) { view.append(h('p', {}, 'Postup nenalezen.')); return; }
  view.append(
    h('h2', { style: { marginTop: 0 } }, e.title), h('small', {}, e.ref),
    e.mem ? [h('div', { class: 'section-title' }, 'Zpaměti'), h('ol', { class: 'steps' }, e.mem.map((s) => h('li', { class: 'mem', html: md(s) })))] : null,
    e.steps ? [h('div', { class: 'section-title' }, 'Celý postup'), h('ol', { class: 'steps' }, e.steps.map((s) => h('li', { html: md(s) })))] : null,
    e.notes ? [h('div', { class: 'section-title' }, 'Proč a pozor'), h('ul', {}, e.notes.map((n) => h('li', { style: { marginBottom: '.4rem' }, html: md(n) })))] : null,
    (e.mem || e.steps) ? h('div', { class: 'btn-row' }, h('a', { class: 'btn primary', href: `#/drill/${e.id}` }, '⏱ Procvičit na čas')) : null,
    SCENES[e.id] ? null : null,
    sourceLine(e.src),
    h('p', { class: 'muted', style: { fontSize: '.8rem' } }, `Zobrazeno pro: ${AIRCRAFT[ac].name}.`),
  );
}
