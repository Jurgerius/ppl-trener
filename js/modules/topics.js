import { h, md, sourceLine } from '../lib/dom.js';
import { TOPICS } from '../data/topics.js';
import { markDone } from '../lib/store.js';

export async function render(view, [id]) {
  const t = TOPICS.find((x) => x.id === id);
  if (!t) { view.append(h('p', {}, 'Téma nenalezeno.')); return; }
  view.append(h('h2', { style: { marginTop: 0 } }, `${t.icon} ${t.title}`),
    h('div', {}, t.blocks.map((b) => [h('h3', {}, b.h), b.p ? h('p', { html: md(b.p) }) : null, b.list ? h('ul', {}, b.list.map((x) => h('li', { style: { marginBottom: '.35rem' }, html: md(x) }))) : null])),
    sourceLine(t.src),
    h('div', { class: 'btn-row' }, h('a', { class: 'btn primary', href: id.startsWith('th-') ? `#/kviz/${id}` : '#/kviz/dnes' }, 'Procvičit'), h('a', { class: 'btn', href: '#/trenink' }, 'Zpět')));
  markDone('topic:' + id);
}
