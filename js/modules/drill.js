// Timed emergency drill: pick the next correct action under time pressure.
import { h, md, shuffle, sourceLine } from '../lib/dom.js';
import { settings, grade, markDone } from '../lib/store.js';
import { emergenciesFor } from '../data/emergency.js';
import { SCENES } from '../data/drills.js';

const LABELS = { rpm: ['RPM', ''], ias: ['IAS', 'kt'], alt: ['ALT', 'ft'], oilp: ['OIL P', 'bar'], oilt: ['OIL T', '°C'], volt: ['VOLT', 'V'], ct: ['CT', '°C'] };

export async function render(view, [id]) {
  const ac = settings().aircraft;
  const all = emergenciesFor(ac).filter((e) => (e.mem || e.steps) && SCENES[e.id]);
  const e = id === 'nahodny' ? all[Math.floor(Math.random() * all.length)] : [...emergenciesFor('B23'), ...emergenciesFor('PS28')].find((x) => x.id === id);
  if (!e) { view.append(h('p', {}, 'Drill nenalezen.')); return; }
  const steps = e.mem || e.steps;
  const scene = SCENES[e.id] || { text: e.title, i: {}, bad: [] };
  const pool = emergenciesFor(ac).flatMap((x) => (x.mem || x.steps || []).map((s) => ({ s, from: x.id }))).filter((x) => x.from !== e.id);
  const perStep = e.sev === 'red' ? 9 : 14;
  let k = 0, errors = 0, timer = null, left = 0;
  const started = Date.now();

  const inst = h('div', { class: 'inst-row' }, Object.entries(scene.i).map(([key, v]) => h('div', { class: `inst ${scene.bad.includes(key) ? 'bad' : ''}` }, h('span', { class: 'k' }, LABELS[key]?.[0] || key), h('span', { class: 'v' }, `${v}${LABELS[key]?.[1] ? ' ' + LABELS[key][1] : ''}`))));
  const timerEl = h('span', { class: 'timer' }, '');
  const body = h('div');
  const intro = h('div', { class: 'card danger fade-in' },
    h('div', { class: 'row' }, h('b', {}, e.id === id ? e.title : 'Náhodná situace'), h('span', { class: 'spacer' }), timerEl),
    h('p', { html: md(scene.text) }), Object.keys(scene.i).length ? inst : null);
  view.append(intro, body);

  const tick = () => {
    left -= 0.1;
    timerEl.textContent = left.toFixed(1) + ' s';
    timerEl.classList.toggle('low', left < 3);
    if (left <= 0) { clearInterval(timer); answer(null); }
  };
  const ask = () => {
    body.innerHTML = '';
    if (k >= steps.length) return finish();
    const right = steps[k];
    const laterSame = steps.slice(k + 1).slice(0, 1).map((s) => ({ s, order: true }));
    const others = shuffle(pool).filter((p) => p.s !== right && !steps.includes(p.s)).slice(0, 3 - laterSame.length).map((p) => ({ s: p.s }));
    const opts = shuffle([{ s: right, ok: true }, ...laterSame, ...others]);
    body.append(h('div', { class: 'q', style: { margin: '.8rem 0 .3rem' } }, k === 0 ? 'Co uděláš jako první?' : `Krok ${k + 1}: co dál?`),
      h('ol', { class: 'steps', style: { color: 'var(--ok)' } }, steps.slice(0, k).map((s) => h('li', { html: md(s) }))),
      h('div', { class: 'opts' }, opts.map((o) => h('button', { class: 'opt', html: md(o.s), onclick: () => answer(o) }))));
    left = perStep;
    clearInterval(timer);
    timer = setInterval(tick, 100);
  };
  const answer = (o) => {
    clearInterval(timer);
    const ok = o?.ok;
    if (!ok) {
      errors++;
      body.append(h('div', { class: 'explain bad fade-in' }, o ? (o.order ? 'Tohle přijde, ale později – pořadí je důležité.' : 'Tohle k této situaci nepatří.') : 'Čas vypršel – v letadle by situace pokračovala dál.', h('br'), h('b', {}, 'Správně: '), h('span', { html: md(steps[k]) })));
      k++;
      body.append(h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: ask }, 'Dál →')));
      return;
    }
    k++;
    ask();
  };
  const finish = () => {
    const secs = Math.round((Date.now() - started) / 1000);
    const ok = errors === 0;
    grade('drill:' + e.id, ok);
    if (ok) markDone('drill:' + e.id);
    body.append(h('div', { class: 'card fade-in' }, h('h3', {}, ok ? `Bez chyby za ${secs} s ✈` : `${errors} chyb, ${secs} s`),
      h('p', { class: 'muted' }, `Postup: ${e.title} (${e.ref})`),
      h('ol', { class: 'steps' }, steps.map((s) => h('li', { html: md(s) }))),
      e.notes ? h('div', { class: 'explain' }, h('span', { html: md(e.notes[0]) })) : null,
      sourceLine(e.src),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { view.innerHTML = ''; render(view, [id]); } }, id === 'nahodny' ? 'Další náhodný' : 'Znovu'), h('a', { class: 'btn', href: `#/nouze/${e.id}` }, 'Celý postup'))));
  };
  body.append(h('div', { class: 'btn-row' }, h('button', { class: 'btn danger block', onclick: ask }, 'Začít ⏱')));
  return () => clearInterval(timer);
}
